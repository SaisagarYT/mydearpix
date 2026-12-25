/// <reference lib="webworker" />

import {
  env,
  pipeline,
  RawImage,
  type BackgroundRemovalPipeline,
} from "@huggingface/transformers";

// Browser-only execution, zero COOP/COEP required (AdSense compatible)
env.allowLocalModels = false;
env.useBrowserCache = true;
env.useWasmCache = true;

if (process.env.NEXT_PUBLIC_MODEL_CDN_URL) {
  env.remoteHost = process.env.NEXT_PUBLIC_MODEL_CDN_URL.replace(/\/+$/, "");
}

if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.simd = true;
  env.backends.onnx.wasm.wasmPaths =
    "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
}

const MODEL_REPOS = {
  modnet: "Xenova/modnet",
  isnet: "onnx-community/ISNet-ONNX",
  "birefnet-lite": "onnx-community/BiRefNet_lite-ONNX",
} as const;

type BgModelKey = keyof typeof MODEL_REPOS;

interface BgRemoveRequest {
  type: "run";
  requestId: string;
  modelKey: BgModelKey;
  preferWebGPU: boolean;
  supportsF16: boolean;
  imageWidth: number;
  imageHeight: number;
  rgbaBuffer: ArrayBuffer;
}

let activePipeline: BackgroundRemovalPipeline | null = null;
let activeKey: string | null = null;

async function getOrLoadPipeline(
  modelKey: BgModelKey,
  preferWebGPU: boolean,
  supportsF16: boolean,
  requestId: string
): Promise<{ pipe: BackgroundRemovalPipeline; backend: "webgpu" | "wasm" }> {
  const repoId = MODEL_REPOS[modelKey];
  const targetBackend: "webgpu" | "wasm" = preferWebGPU ? "webgpu" : "wasm";
  const cacheSignature = `${repoId}:${targetBackend}`;

  if (activePipeline && activeKey === cacheSignature) {
    return { pipe: activePipeline, backend: targetBackend };
  }

  // Release previous model session before loading a new one (prevents mobile OOM)
  if (activePipeline) {
    try {
      await activePipeline.dispose();
    } catch {
      // Ignore disposal errors
    }
    activePipeline = null;
    activeKey = null;
  }

  const onProgress = (info: {
    status?: string;
    file?: string;
    loaded?: number;
    total?: number;
    progress?: number;
  }) => {
    if (info.status === "progress" || info.status === "done") {
      self.postMessage({
        type: "progress",
        requestId,
        file: info.file || repoId,
        loaded: info.loaded ?? 0,
        total: info.total ?? 0,
        percent:
          typeof info.progress === "number"
            ? info.progress
            : info.status === "done"
              ? 100
              : 0,
      });
    }
  };

  if (preferWebGPU) {
    try {
      // MODNet (~26MB) needs fp32 on WebGPU to avoid white-on-white alpha clipping;
      // ISNet/BiRefNet are larger and benefit from fp16 when supported.
      const webgpuDtype =
        modelKey === "modnet" ? "fp32" : supportsF16 ? "fp16" : "fp32";
      const pipe = await pipeline("background-removal", repoId, {
        device: "webgpu",
        dtype: webgpuDtype,
        progress_callback: onProgress,
      });
      activePipeline = pipe;
      activeKey = cacheSignature;
      return { pipe, backend: "webgpu" };
    } catch {
      // Fall back cleanly to single-threaded WASM SIMD if WebGPU session creation fails
    }
  }

  const wasmPipe = await pipeline("background-removal", repoId, {
    device: "wasm",
    dtype: "q8",
    progress_callback: onProgress,
  });
  activePipeline = wasmPipe;
  activeKey = `${repoId}:wasm`;
  return { pipe: wasmPipe, backend: "wasm" };
}

self.onmessage = async (event: MessageEvent<BgRemoveRequest>) => {
  const msg = event.data;
  if (msg.type !== "run") return;

  try {
    let { pipe, backend } = await getOrLoadPipeline(
      msg.modelKey,
      msg.preferWebGPU,
      msg.supportsF16,
      msg.requestId
    );

    const inputRgba = new Uint8ClampedArray(msg.rgbaBuffer);
    const inputImage = new RawImage(
      inputRgba,
      msg.imageWidth,
      msg.imageHeight,
      4
    );

    let resultImage;
    try {
      resultImage = await pipe(inputImage);
    } catch {
      // Automatic runtime recovery to single-threaded WASM SIMD if WebGPU device is lost
      if (backend === "webgpu") {
        const fallbackRes = await getOrLoadPipeline(
          msg.modelKey,
          false,
          false,
          msg.requestId
        );
        pipe = fallbackRes.pipe;
        backend = fallbackRes.backend;
        resultImage = await pipe(inputImage);
      } else {
        throw new Error("Inference failed on WASM backend.");
      }
    }
    const { data, width, height, channels } = resultImage;
    const pixelCount = width * height;
    const alphaMask = new Uint8ClampedArray(pixelCount);

    if (channels === 4) {
      for (let i = 0; i < pixelCount; i++) {
        alphaMask[i] = data[i * 4 + 3];
      }
    } else {
      for (let i = 0; i < pixelCount; i++) {
        alphaMask[i] = data[i * channels];
      }
    }

    self.postMessage(
      {
        type: "complete",
        requestId: msg.requestId,
        backend,
        width,
        height,
        maskBuffer: alphaMask.buffer,
      },
      [alphaMask.buffer]
    );
  } catch (err) {
    self.postMessage({
      type: "error",
      requestId: msg.requestId,
      error:
        err instanceof Error
          ? err.message
          : "Background segmentation failed on this device.",
    });
  }
};
