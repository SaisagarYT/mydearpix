/// <reference lib="webworker" />

import * as ort from "onnxruntime-web";
import { fetchAndCacheWeight, resolveWeightUrl } from "@/lib/model-cache";

// Single-threaded WASM SIMD keeps zero COOP/COEP headers (100% AdSense compatible)
// Serve large .wasm binaries from jsDelivr CDN so static output stays under Cloudflare Pages' 25 MiB file limit
ort.env.wasm.numThreads = 1;
ort.env.wasm.simd = true;
ort.env.wasm.wasmPaths =
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";

interface EraserRequest {
  type: "run";
  requestId: string;
  preferWebGPU: boolean;
  supportsF16: boolean;
  cropRgbaBuffer: ArrayBuffer; // 512x512 RGBA
  cropMaskBuffer: ArrayBuffer; // 512x512 1-channel (0 or 255)
}

let activeSession: ort.InferenceSession | null = null;
let activeModelFile: string | null = null;

/**
 * Converts a JS float32 number to IEEE-754 float16 bit pattern (uint16).
 */
function float32ToFloat16Bits(val: number): number {
  const f32 = new Float32Array(1);
  const u32 = new Uint32Array(f32.buffer);
  f32[0] = val;
  const x = u32[0];
  const sign = (x >> 16) & 0x8000;
  let mantissa = x & 0x007fffff;
  const exp = ((x >> 23) & 0xff) - 127 + 15;

  if (exp <= 0) {
    if (exp < -10) return sign;
    mantissa = (mantissa | 0x00800000) >> (1 - exp);
    return sign | (mantissa >> 13);
  }
  if (exp === 0xff - 127 + 15) {
    return mantissa === 0 ? sign | 0x7c00 : sign | 0x7e00;
  }
  if (exp > 30) return sign | 0x7c00;
  return sign | (exp << 10) | (mantissa >> 13);
}

/**
 * Converts IEEE-754 float16 bit pattern (uint16) back to JS float32 number.
 */
function float16BitsToFloat32(h: number): number {
  const sign = (h & 0x8000) >> 15;
  const exp = (h & 0x7c00) >> 10;
  const frac = h & 0x03ff;
  if (exp === 0) {
    return (sign ? -1 : 1) * Math.pow(2, -14) * (frac / 1024);
  }
  if (exp === 0x1f) {
    return frac ? NaN : (sign ? -1 : 1) * Infinity;
  }
  return (sign ? -1 : 1) * Math.pow(2, exp - 15) * (1 + frac / 1024);
}

async function getSession(
  preferWebGPU: boolean,
  supportsF16: boolean,
  requestId: string
): Promise<{ session: ort.InferenceSession; backend: "webgpu" | "wasm"; isFp16Model: boolean }> {
  const useFp16 = preferWebGPU && supportsF16;
  const filename = useFp16 ? "lama_512_fp16.onnx" : "lama_512_int8.onnx";

  if (activeSession && activeModelFile === filename) {
    return {
      session: activeSession,
      backend: preferWebGPU ? "webgpu" : "wasm",
      isFp16Model: activeModelFile === "lama_512_fp16.onnx",
    };
  }

  if (activeSession) {
    try {
      await activeSession.release();
    } catch {
      // Ignore release errors
    }
    activeSession = null;
    activeModelFile = null;
  }

  const hfUrl = `https://huggingface.co/g-ronimo/lama/resolve/main/${filename}`;
  const { primary, fallback } = resolveWeightUrl(
    `models/lama/${filename}`,
    hfUrl
  );

  const weightsBuffer = await fetchAndCacheWeight(
    "lama",
    primary,
    fallback,
    (p) => {
      self.postMessage({
        type: "progress",
        requestId,
        file: p.file,
        loaded: p.loaded,
        total: p.total,
        percent: p.percent,
        fromCache: p.fromCache,
      });
    }
  );

  if (preferWebGPU) {
    try {
      const session = await ort.InferenceSession.create(weightsBuffer, {
        executionProviders: ["webgpu", "wasm"],
      });
      activeSession = session;
      activeModelFile = filename;
      return { session, backend: "webgpu", isFp16Model: useFp16 };
    } catch {
      // Fallback to WASM below
    }
  }

  const wasmSession = await ort.InferenceSession.create(weightsBuffer, {
    executionProviders: ["wasm"],
  });
  activeSession = wasmSession;
  activeModelFile = filename;
  return { session: wasmSession, backend: "wasm", isFp16Model: useFp16 };
}

function makeInputTensor(
  f32: Float32Array,
  dims: number[],
  wantsFloat16: boolean
): ort.Tensor {
  if (!wantsFloat16) {
    return new ort.Tensor("float32", f32, dims);
  }
  const hasNativeF16 = typeof globalThis.Float16Array !== "undefined";
  if (hasNativeF16) {
    const f16 = new Float16Array(f32.length);
    for (let i = 0; i < f32.length; i++) f16[i] = f32[i];
    return new ort.Tensor(
      "float16" as unknown as "float32",
      f16 as unknown as Float32Array,
      dims
    );
  }
  const u16 = new Uint16Array(f32.length);
  for (let i = 0; i < f32.length; i++) u16[i] = float32ToFloat16Bits(f32[i]);
  return new ort.Tensor(
    "float16" as unknown as "float32",
    u16 as unknown as Float32Array,
    dims
  );
}

self.onmessage = async (event: MessageEvent<EraserRequest>) => {
  const msg = event.data;
  if (msg.type !== "run") return;

  const size = 512;
  const pixelCount = size * size;

  try {
    const init = await getSession(
      msg.preferWebGPU,
      msg.supportsF16,
      msg.requestId
    );
    let session = init.session;
    let backend = init.backend;
    const isFp16Model = init.isFp16Model;

    const rgba = new Uint8ClampedArray(msg.cropRgbaBuffer);
    const mask = new Uint8ClampedArray(msg.cropMaskBuffer);

    const inputNames = session.inputNames;
    const metaMap = session.inputMetadata as unknown as Record<
      string,
      { type?: string }
    >;
    const firstMetaType = metaMap?.[inputNames[0]]?.type;
    // g-ronimo/lama lama_512_fp16.onnx expects float32 I/O tensors even though internal weights are fp16
    const wantsFloat16 = firstMetaType === "float16";
    void isFp16Model;

    const feeds: Record<string, ort.Tensor> = {};

    if (inputNames.length === 1) {
      // g-ronimo/lama combines RGB (zeroed inside mask) + binary mask in [1, 4, 512, 512]
      const combined = new Float32Array(4 * pixelCount);
      for (let i = 0; i < pixelCount; i++) {
        const isMasked = mask[i] > 127;
        combined[i] = isMasked ? 0 : rgba[i * 4] / 255;
        combined[pixelCount + i] = isMasked ? 0 : rgba[i * 4 + 1] / 255;
        combined[2 * pixelCount + i] = isMasked ? 0 : rgba[i * 4 + 2] / 255;
        combined[3 * pixelCount + i] = isMasked ? 1.0 : 0.0;
      }
      feeds[inputNames[0]] = makeInputTensor(
        combined,
        [1, 4, size, size],
        wantsFloat16
      );
    } else {
      // Dual-input LaMa exports (image [1,3,512,512], mask [1,1,512,512])
      const imgFloat = new Float32Array(3 * pixelCount);
      const maskFloat = new Float32Array(pixelCount);
      for (let i = 0; i < pixelCount; i++) {
        imgFloat[i] = rgba[i * 4] / 255;
        imgFloat[pixelCount + i] = rgba[i * 4 + 1] / 255;
        imgFloat[2 * pixelCount + i] = rgba[i * 4 + 2] / 255;
        maskFloat[i] = mask[i] > 127 ? 1.0 : 0.0;
      }
      const imageInputName =
        inputNames.find(
          (n) =>
            n.toLowerCase().includes("img") || n.toLowerCase().includes("image")
        ) || inputNames[0];
      const maskInputName =
        inputNames.find((n) => n.toLowerCase().includes("mask")) ||
        inputNames[1];

      feeds[imageInputName] = makeInputTensor(
        imgFloat,
        [1, 3, size, size],
        wantsFloat16
      );
      feeds[maskInputName] = makeInputTensor(
        maskFloat,
        [1, 1, size, size],
        wantsFloat16
      );
    }

    let results: ort.InferenceSession.ReturnType;
    try {
      results = await session.run(feeds);
    } catch (runErr) {
      if (backend === "webgpu") {
        const wasmFallback = await getSession(false, false, msg.requestId);
        session = wasmFallback.session;
        backend = wasmFallback.backend;
        // Re-build float32 feeds if switching from fp16 to int8 WASM
        const f32Feeds: Record<string, ort.Tensor> = {};
        if (wasmFallback.session.inputNames.length === 1) {
          const combined = new Float32Array(4 * pixelCount);
          for (let i = 0; i < pixelCount; i++) {
            const isMasked = mask[i] > 127;
            combined[i] = isMasked ? 0 : rgba[i * 4] / 255;
            combined[pixelCount + i] = isMasked ? 0 : rgba[i * 4 + 1] / 255;
            combined[2 * pixelCount + i] = isMasked ? 0 : rgba[i * 4 + 2] / 255;
            combined[3 * pixelCount + i] = isMasked ? 1.0 : 0.0;
          }
          f32Feeds[wasmFallback.session.inputNames[0]] = new ort.Tensor(
            "float32",
            combined,
            [1, 4, size, size]
          );
          results = await wasmFallback.session.run(f32Feeds);
        } else {
          results = await wasmFallback.session.run(feeds);
        }
      } else {
        throw runErr;
      }
    }
    const outputName = session.outputNames[0];
    const outTensor = results[outputName];
    const rawOut = outTensor.data;
    const isBitPackedU16 = rawOut instanceof Uint16Array;

    const readOut = (index: number): number => {
      if (isBitPackedU16) return float16BitsToFloat32(rawOut[index]);
      return Number(rawOut[index]);
    };

    // Detect whether model outputs [0..1] or [0..255]
    let maxVal = 0;
    for (let i = 0; i < Math.min(2000, rawOut.length); i++) {
      const v = readOut(i);
      if (v > maxVal) maxVal = v;
    }
    const scaleFactor = maxVal <= 1.5 ? 255 : 1;

    const outRgba = new Uint8ClampedArray(pixelCount * 4);
    for (let i = 0; i < pixelCount; i++) {
      const r = readOut(i) * scaleFactor;
      const g = readOut(pixelCount + i) * scaleFactor;
      const b = readOut(2 * pixelCount + i) * scaleFactor;
      outRgba[i * 4] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      outRgba[i * 4 + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      outRgba[i * 4 + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
      outRgba[i * 4 + 3] = rgba[i * 4 + 3];
    }

    self.postMessage(
      {
        type: "complete",
        requestId: msg.requestId,
        backend,
        outRgbaBuffer: outRgba.buffer,
      },
      [outRgba.buffer]
    );
  } catch (err) {
    self.postMessage({
      type: "error",
      requestId: msg.requestId,
      error:
        err instanceof Error
          ? err.message
          : "Object inpainting failed on this device.",
    });
  }
};
