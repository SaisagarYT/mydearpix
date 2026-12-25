"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Upload,
  Download,
  Sparkles,
  Eraser,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Undo2,
  Printer,
  RotateCcw,
  Droplets,
  Palette,
  Eye,
  Square,
  ArrowUpRight,
} from "lucide-react";
import {
  probeDeviceProfile,
  type DeviceProfile,
} from "@/lib/device-profile";
import {
  loadImageSafe,
  compositeCutoutToCanvas,
  buildPassportPrintSheet,
  compressToTargetKb,
  formatBytes,
  type BackdropMode,
} from "@/lib/image-utils";
import {
  SAMPLE_ASSETS,
  type ToolMode,
  type ToolPresetConfig,
} from "@/data/tools-registry";
import { ModelProgressBar } from "./ModelProgressBar";
import { BeforeAfterSlider } from "./BeforeAfterSlider";
import { EraserCanvas } from "./EraserCanvas";

interface PhotoWorkspaceProps {
  preset?: Partial<ToolPresetConfig>;
}

interface ProgressState {
  visible: boolean;
  label: string;
  percent: number;
  loadedBytes: number;
  totalBytes: number;
  fromCache: boolean;
}

const INITIAL_PROGRESS: ProgressState = {
  visible: false,
  label: "",
  percent: 0,
  loadedBytes: 0,
  totalBytes: 0,
  fromCache: false,
};

export function PhotoWorkspace({ preset }: PhotoWorkspaceProps) {
  const defaultMode: ToolMode = preset?.defaultMode ?? "bg-remove";
  const defaultModel: "modnet" | "isnet" = preset?.defaultModel ?? "isnet";
  const defaultBackdrop: BackdropMode = preset?.defaultBackdrop ?? {
    type: "transparent",
  };
  const sampleIds = preset?.sampleIds ?? [
    "portrait",
    "sneaker",
    "beach",
    "camera",
  ];

  const [device, setDevice] = useState<DeviceProfile | null>(null);
  const [mode, setMode] = useState<ToolMode>(defaultMode);
  const [bgModel, setBgModel] = useState<"modnet" | "isnet">(defaultModel);
  const [backdrop, setBackdrop] = useState<BackdropMode>(defaultBackdrop);
  const [featherPx, setFeatherPx] = useState<number>(0);
  const [customColor, setCustomColor] = useState<string>("#F6F4EF");

  // Stage view & inspection controls (Pinterest studio tray pattern)
  const [zoomMode, setZoomMode] = useState<"fit" | "100">("fit");
  const [peekOriginal, setPeekOriginal] = useState(false);

  // Source & working image state
  const [fileName, setFileName] = useState<string>("photo.png");
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [workingSize, setWorkingSize] = useState<{ w: number; h: number } | null>(
    null
  );
  const [originalSize, setOriginalSize] = useState<{ w: number; h: number } | null>(
    null
  );
  const [wasMemoryScaled, setWasMemoryScaled] = useState(false);
  const [estimatedBytes, setEstimatedBytes] = useState<number | null>(null);

  // Active bitmap, immutable base bitmap (prevents compounding upscales), & latest alpha mask
  const bitmapRef = useRef<ImageBitmap | null>(null);
  const baseBitmapRef = useRef<ImageBitmap | null>(null);
  const maskRef = useRef<{
    data: Uint8ClampedArray;
    width: number;
    height: number;
  } | null>(null);
  const eraserHistoryRef = useRef<string[]>([]);
  const [undoCount, setUndoCount] = useState(0);

  // Eraser / Upscale / Compress controls
  const [brushRadius, setBrushRadius] = useState<number>(22);
  const [baseSize, setBaseSize] = useState<{ w: number; h: number } | null>(null);
  const [selectedScale, setSelectedScale] = useState<0.5 | 1 | 2 | 4>(2);
  const [activeScale, setActiveScale] = useState<0.5 | 1 | 2 | 4>(1);
  const upscaleCancelledRef = useRef(false);
  const [targetKb, setTargetKb] = useState<number>(preset?.targetMaxKb ?? 100);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);

  // Export format & status
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg" | "webp">(
    defaultBackdrop.type === "transparent" ? "png" : "jpeg"
  );
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<ProgressState>(INITIAL_PROGRESS);
  const [activeBackendLabel, setActiveBackendLabel] = useState<string | null>(
    null
  );

  // Workers (lazy-instantiated only when needed)
  const bgWorkerRef = useRef<Worker | null>(null);
  const eraserWorkerRef = useRef<Worker | null>(null);
  const upscaleWorkerRef = useRef<Worker | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    probeDeviceProfile().then(setDevice);
    return () => {
      bgWorkerRef.current?.terminate();
      eraserWorkerRef.current?.terminate();
      upscaleWorkerRef.current?.terminate();
      bitmapRef.current?.close();
      baseBitmapRef.current?.close();
    };
  }, []);

  // Spacebar hold-to-peek original shortcut when editing
  useEffect(() => {
    if (!originalUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === "Space" &&
        !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(
          (e.target as HTMLElement)?.tagName || ""
        )
      ) {
        e.preventDefault();
        setPeekOriginal(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setPeekOriginal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [originalUrl]);

  // Live file size estimate for selected export format (async only inside effect)
  useEffect(() => {
    if (mode === "compress" && compressedBlob) return;
    const activeSrc = resultUrl || originalUrl;
    if (!activeSrc) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(activeSrc);
        const blob = await res.blob();
        if (exportFormat === "png") {
          if (!cancelled) setEstimatedBytes(blob.size);
          return;
        }
        const bmp = await createImageBitmap(blob);
        const c = document.createElement("canvas");
        c.width = bmp.width;
        c.height = bmp.height;
        const ctx = c.getContext("2d");
        if (ctx) {
          if (exportFormat === "jpeg") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, c.width, c.height);
          }
          ctx.drawImage(bmp, 0, 0);
          const mime = exportFormat === "jpeg" ? "image/jpeg" : "image/webp";
          c.toBlob(
            (encoded) => {
              if (!cancelled && encoded) setEstimatedBytes(encoded.size);
            },
            mime,
            0.92
          );
        }
        bmp.close();
      } catch {
        if (!cancelled) setEstimatedBytes(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resultUrl, originalUrl, exportFormat, mode, compressedBlob]);

  const displayedBytes =
    mode === "compress" && compressedBlob
      ? compressedBlob.size
      : originalUrl
        ? estimatedBytes
        : null;

  const recompositeFromMask = useCallback(
    (nextBackdrop: BackdropMode, nextFeather: number): Promise<void> => {
      const bitmap = bitmapRef.current;
      const mask = maskRef.current;
      if (!bitmap || !mask) return Promise.resolve();

      const canvas = document.createElement("canvas");
      compositeCutoutToCanvas(
        canvas,
        bitmap,
        mask.data,
        mask.width,
        mask.height,
        nextBackdrop,
        nextFeather
      );
      return new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setResultUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return url;
            });
          }
          resolve();
        }, "image/png");
      });
    },
    []
  );

  const runBackgroundRemoval = useCallback(
    async (
      bitmap: ImageBitmap,
      chosenModel: "modnet" | "isnet",
      profile: DeviceProfile | null,
      nextBackdrop: BackdropMode,
      nextFeather: number
    ) => {
      setBusy(true);
      setErrorMsg(null);
      setProgress({
        visible: true,
        label: `Preparing ${chosenModel === "modnet" ? "Portrait (MODNet)" : "General (ISNet)"} AI...`,
        percent: 0,
        loadedBytes: 0,
        totalBytes: 0,
        fromCache: false,
      });

      try {
        if (!bgWorkerRef.current) {
          bgWorkerRef.current = new Worker(
            new URL("../../workers/bg-remove.worker.ts", import.meta.url),
            { type: "module" }
          );
        }

        const worker = bgWorkerRef.current;
        const off = document.createElement("canvas");
        off.width = bitmap.width;
        off.height = bitmap.height;
        const ctx = off.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable.");
        ctx.drawImage(bitmap, 0, 0);
        const imgData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);

        const requestId = `${Date.now()}-${Math.random()}`;
        const rgbaCopy = new Uint8ClampedArray(imgData.data).buffer;

        await new Promise<void>((resolve, reject) => {
          const handleMessage = (e: MessageEvent) => {
            const d = e.data;
            if (d.requestId !== requestId) return;

            if (d.type === "progress") {
              setProgress({
                visible: true,
                label: `Loading AI weights (${d.file.split("/").pop()})`,
                percent: d.percent ?? 0,
                loadedBytes: d.loaded ?? 0,
                totalBytes: d.total ?? 0,
                fromCache: false,
              });
            } else if (d.type === "complete") {
              worker.removeEventListener("message", handleMessage);
              maskRef.current = {
                data: new Uint8ClampedArray(d.maskBuffer),
                width: d.width,
                height: d.height,
              };
              setActiveBackendLabel(
                d.backend === "webgpu" ? "LOCAL WEBGPU" : "LOCAL WASM SIMD"
              );
              recompositeFromMask(nextBackdrop, nextFeather).then(() => {
                setProgress(INITIAL_PROGRESS);
                resolve();
              });
            } else if (d.type === "error") {
              worker.removeEventListener("message", handleMessage);
              reject(new Error(d.error || "Background removal failed."));
            }
          };

          worker.addEventListener("message", handleMessage);
          worker.postMessage(
            {
              type: "run",
              requestId,
              modelKey: chosenModel,
              preferWebGPU: Boolean(profile?.hasWebGPU),
              supportsF16: Boolean(profile?.supportsF16),
              imageWidth: bitmap.width,
              imageHeight: bitmap.height,
              rgbaBuffer: rgbaCopy,
            },
            [rgbaCopy]
          );
        });
      } catch (err) {
        setProgress(INITIAL_PROGRESS);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not process image in this browser."
        );
      } finally {
        setBusy(false);
      }
    },
    [recompositeFromMask]
  );

  const runCompression = useCallback(
    async (bitmap: ImageBitmap, kb: number) => {
      setBusy(true);
      setErrorMsg(null);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0);

        const { blob } = await compressToTargetKb(canvas, kb, "image/jpeg");
        const url = URL.createObjectURL(blob);
        setCompressedBlob(blob);
        setCompressedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setResultUrl((prev) => {
          if (prev && prev !== url) URL.revokeObjectURL(prev);
          return url;
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Compression failed.");
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const cancelUpscale = useCallback(() => {
    upscaleCancelledRef.current = true;
    if (upscaleWorkerRef.current) {
      upscaleWorkerRef.current.terminate();
      upscaleWorkerRef.current = null;
    }
    setBusy(false);
    setProgress(INITIAL_PROGRESS);
  }, []);

  const applyScale = useCallback(
    async (scale: 0.5 | 1 | 2 | 4, profile: DeviceProfile | null) => {
      const base = baseBitmapRef.current ?? bitmapRef.current;
      if (!base) return;

      const targetW = Math.max(1, Math.round(base.width * scale));
      const targetH = Math.max(1, Math.round(base.height * scale));
      const maxDim = profile?.maxExportDimension ?? 4096;

      if (scale > 1 && Math.max(targetW, targetH) > maxDim) {
        setErrorMsg(
          `Output (${targetW}×${targetH}) exceeds this device's safe ${maxDim}px limit. Choose a smaller scale.`
        );
        return;
      }

      setErrorMsg(null);
      upscaleCancelledRef.current = false;

      // Instant reset back to 1× original base image
      if (scale === 1) {
        const canvas = document.createElement("canvas");
        canvas.width = base.width;
        canvas.height = base.height;
        canvas.getContext("2d")!.drawImage(base, 0, 0);

        const nextBitmap = await createImageBitmap(canvas);
        if (bitmapRef.current && bitmapRef.current !== base) {
          bitmapRef.current.close();
        }
        bitmapRef.current = nextBitmap;
        maskRef.current = null;

        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/png")
        );
        const url = URL.createObjectURL(blob);
        setResultUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setWorkingSize({ w: base.width, h: base.height });
        setActiveScale(1);
        setSelectedScale(1);
        setProgress(INITIAL_PROGRESS);
        return;
      }

      // Instant high-quality 0.5× downscale (always from base image)
      if (scale === 0.5) {
        setBusy(true);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d")!;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(base, 0, 0, targetW, targetH);

          const nextBitmap = await createImageBitmap(canvas);
          if (bitmapRef.current && bitmapRef.current !== base) {
            bitmapRef.current.close();
          }
          bitmapRef.current = nextBitmap;
          maskRef.current = null;

          const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), "image/png")
          );
          const url = URL.createObjectURL(blob);
          setResultUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return url;
          });
          setWorkingSize({ w: targetW, h: targetH });
          setActiveScale(0.5);
          setSelectedScale(0.5);
          setActiveBackendLabel("ON-DEVICE CANVAS");
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : "Downscale failed.");
        } finally {
          setBusy(false);
        }
        return;
      }

      // 2× / 4× tiled upscale (always computed from baseBitmapRef so repeated clicks never compound!)
      setBusy(true);
      setProgress({
        visible: true,
        label: `Upscaling to ${scale}× (${targetW}×${targetH})...`,
        percent: 5,
        loadedBytes: 0,
        totalBytes: 0,
        fromCache: false,
      });

      try {
        if (!upscaleWorkerRef.current) {
          upscaleWorkerRef.current = new Worker(
            new URL("../../workers/upscale.worker.ts", import.meta.url),
            { type: "module" }
          );
        }

        const canvas = document.createElement("canvas");
        canvas.width = base.width;
        canvas.height = base.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(base, 0, 0);
        const imgData = ctx.getImageData(0, 0, base.width, base.height);
        const buf = new Uint8ClampedArray(imgData.data).buffer;

        const worker = upscaleWorkerRef.current;
        const requestId = `${Date.now()}-${Math.random()}`;

        const result = await new Promise<{
          width: number;
          height: number;
          rgbaBuffer: ArrayBuffer;
        }>((resolve, reject) => {
          const onMsg = (e: MessageEvent) => {
            const d = e.data;
            if (d.requestId !== requestId) return;
            if (d.type === "progress") {
              setProgress((p) => ({ ...p, percent: d.percent }));
            } else if (d.type === "complete") {
              worker.removeEventListener("message", onMsg);
              resolve({
                width: d.width,
                height: d.height,
                rgbaBuffer: d.rgbaBuffer,
              });
            } else if (d.type === "error") {
              worker.removeEventListener("message", onMsg);
              reject(new Error(d.error));
            }
          };
          worker.addEventListener("message", onMsg);
          worker.postMessage(
            {
              type: "run",
              requestId,
              scale,
              tileSize: profile?.recommendedTileSize ?? 128,
              sharpness: 0.45,
              imageWidth: base.width,
              imageHeight: base.height,
              rgbaBuffer: buf,
            },
            [buf]
          );
        });

        if (upscaleCancelledRef.current) return;

        const outCanvas = document.createElement("canvas");
        outCanvas.width = result.width;
        outCanvas.height = result.height;
        outCanvas
          .getContext("2d")!
          .putImageData(
            new ImageData(
              new Uint8ClampedArray(result.rgbaBuffer),
              result.width,
              result.height
            ),
            0,
            0
          );

        const upscaledBitmap = await createImageBitmap(outCanvas);
        if (bitmapRef.current && bitmapRef.current !== base) {
          bitmapRef.current.close();
        }
        bitmapRef.current = upscaledBitmap;
        maskRef.current = null;

        const blob = await new Promise<Blob>((resolve) =>
          outCanvas.toBlob((b) => resolve(b!), "image/png")
        );
        const url = URL.createObjectURL(blob);
        setResultUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setWorkingSize({ w: result.width, h: result.height });
        setActiveScale(scale);
        setSelectedScale(scale);
        setActiveBackendLabel("TILED LOCAL WORKER");
        setProgress(INITIAL_PROGRESS);
      } catch (err) {
        if (!upscaleCancelledRef.current) {
          setProgress(INITIAL_PROGRESS);
          setErrorMsg(err instanceof Error ? err.message : "Upscale failed.");
        }
      } finally {
        if (!upscaleCancelledRef.current) {
          setBusy(false);
        }
      }
    },
    []
  );

  const handleLoadSource = useCallback(
    async (
      source: Blob | string,
      name = "photo.jpg",
      overrideModel?: "modnet" | "isnet",
      overrideMode?: ToolMode
    ) => {
      setErrorMsg(null);
      setCompressedBlob(null);
      setZoomMode("fit");
      setPeekOriginal(false);
      maskRef.current = null;
      eraserHistoryRef.current = [];
      setUndoCount(0);

      const activeProfile = device ?? (await probeDeviceProfile());
      setDevice(activeProfile);

      try {
        const loaded = await loadImageSafe(
          source,
          activeProfile.maxExportDimension
        );
        bitmapRef.current?.close();
        baseBitmapRef.current?.close();

        const baseCopyCanvas = document.createElement("canvas");
        baseCopyCanvas.width = loaded.workingWidth;
        baseCopyCanvas.height = loaded.workingHeight;
        baseCopyCanvas.getContext("2d")?.drawImage(loaded.bitmap, 0, 0);
        const baseCopy = await createImageBitmap(baseCopyCanvas);

        bitmapRef.current = loaded.bitmap;
        baseBitmapRef.current = baseCopy;

        setFileName(name);
        setOriginalSize({
          w: loaded.originalWidth,
          h: loaded.originalHeight,
        });
        setBaseSize({
          w: loaded.workingWidth,
          h: loaded.workingHeight,
        });
        setWorkingSize({
          w: loaded.workingWidth,
          h: loaded.workingHeight,
        });
        setActiveScale(1);
        setSelectedScale(2);
        setWasMemoryScaled(loaded.wasScaledForMemory);

        const canvas = baseCopyCanvas;
        const origBlob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), "image/png")
        );
        const origObjUrl = URL.createObjectURL(origBlob);
        setOriginalUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return origObjUrl;
        });
        setResultUrl(null);

        const chosenModel = overrideModel ?? bgModel;
        if (overrideModel) setBgModel(overrideModel);

        const chosenMode = overrideMode ?? mode;
        if (overrideMode) setMode(overrideMode);

        if (chosenMode === "bg-remove") {
          await runBackgroundRemoval(
            loaded.bitmap,
            chosenModel,
            activeProfile,
            backdrop,
            featherPx
          );
        } else if (chosenMode === "compress") {
          await runCompression(loaded.bitmap, targetKb);
        }
        // Upscaler waits for explicit user scale selection & Apply click.
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load selected image."
        );
      }
    },
    [
      backdrop,
      bgModel,
      device,
      featherPx,
      mode,
      runBackgroundRemoval,
      runCompression,
      targetKb,
    ]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            handleLoadSource(blob, `pasted-${Date.now()}.png`);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleLoadSource]);

  async function handleEraseMask(maskCanvas: HTMLCanvasElement) {
    const bitmap = bitmapRef.current;
    if (!bitmap) return;

    setBusy(true);
    setErrorMsg(null);
    setProgress({
      visible: true,
      label: "Initializing LaMa Object Eraser...",
      percent: 0,
      loadedBytes: 0,
      totalBytes: 0,
      fromCache: false,
    });

    try {
      const w = bitmap.width;
      const h = bitmap.height;

      if (originalUrl) {
        eraserHistoryRef.current.push(originalUrl);
        setUndoCount(eraserHistoryRef.current.length);
      }

      const fullCanvas = document.createElement("canvas");
      fullCanvas.width = w;
      fullCanvas.height = h;
      const fullCtx = fullCanvas.getContext("2d")!;
      fullCtx.drawImage(bitmap, 0, 0);

      const maskCtx = maskCanvas.getContext("2d")!;
      const maskImgData = maskCtx.getImageData(0, 0, w, h).data;

      let minX = w,
        minY = h,
        maxX = 0,
        maxY = 0;
      let anyPainted = false;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (maskImgData[(y * w + x) * 4 + 3] > 20) {
            anyPainted = true;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (!anyPainted) throw new Error("Paint over an object first.");

      const boxW = maxX - minX + 1;
      const boxH = maxY - minY + 1;
      const side = Math.min(
        Math.max(w, h),
        Math.max(512, Math.max(boxW, boxH) * 2)
      );
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const cropX = Math.max(
        0,
        Math.min(w - Math.min(w, side), Math.round(cx - side / 2))
      );
      const cropY = Math.max(
        0,
        Math.min(h - Math.min(h, side), Math.round(cy - side / 2))
      );
      const cropW = Math.min(w - cropX, side);
      const cropH = Math.min(h - cropY, side);

      const crop512 = document.createElement("canvas");
      crop512.width = 512;
      crop512.height = 512;
      crop512
        .getContext("2d")!
        .drawImage(fullCanvas, cropX, cropY, cropW, cropH, 0, 0, 512, 512);

      const mask512 = document.createElement("canvas");
      mask512.width = 512;
      mask512.height = 512;
      mask512
        .getContext("2d")!
        .drawImage(maskCanvas, cropX, cropY, cropW, cropH, 0, 0, 512, 512);

      const cropRgba = crop512.getContext("2d")!.getImageData(0, 0, 512, 512).data;
      const maskRgba = mask512.getContext("2d")!.getImageData(0, 0, 512, 512).data;
      const binMask = new Uint8ClampedArray(512 * 512);
      for (let i = 0; i < 512 * 512; i++) {
        binMask[i] = maskRgba[i * 4 + 3] > 20 ? 255 : 0;
      }

      if (!eraserWorkerRef.current) {
        eraserWorkerRef.current = new Worker(
          new URL("../../workers/eraser.worker.ts", import.meta.url),
          { type: "module" }
        );
      }

      const worker = eraserWorkerRef.current;
      const requestId = `${Date.now()}-${Math.random()}`;
      const cropBuf = new Uint8ClampedArray(cropRgba).buffer;
      const maskBuf = binMask.buffer;

      const outRgbaBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const handleMsg = (e: MessageEvent) => {
          const d = e.data;
          if (d.requestId !== requestId) return;
          if (d.type === "progress") {
            setProgress({
              visible: true,
              label: `Loading Magic Eraser weights (${d.file})`,
              percent: d.percent,
              loadedBytes: d.loaded,
              totalBytes: d.total,
              fromCache: d.fromCache,
            });
          } else if (d.type === "complete") {
            worker.removeEventListener("message", handleMsg);
            setActiveBackendLabel(
              d.backend === "webgpu" ? "LOCAL WEBGPU" : "LOCAL WASM SIMD"
            );
            resolve(d.outRgbaBuffer);
          } else if (d.type === "error") {
            worker.removeEventListener("message", handleMsg);
            reject(new Error(d.error));
          }
        };
        worker.addEventListener("message", handleMsg);
        worker.postMessage(
          {
            type: "run",
            requestId,
            preferWebGPU: Boolean(device?.hasWebGPU),
            supportsF16: Boolean(device?.supportsF16),
            cropRgbaBuffer: cropBuf,
            cropMaskBuffer: maskBuf,
          },
          [cropBuf, maskBuf]
        );
      });

      const patchCanvas = document.createElement("canvas");
      patchCanvas.width = 512;
      patchCanvas.height = 512;
      patchCanvas
        .getContext("2d")!
        .putImageData(
          new ImageData(new Uint8ClampedArray(outRgbaBuffer), 512, 512),
          0,
          0
        );

      const softMask = document.createElement("canvas");
      softMask.width = cropW;
      softMask.height = cropH;
      const softCtx = softMask.getContext("2d")!;
      softCtx.filter = "blur(3px)";
      softCtx.drawImage(maskCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

      const maskedPatch = document.createElement("canvas");
      maskedPatch.width = cropW;
      maskedPatch.height = cropH;
      const mpCtx = maskedPatch.getContext("2d")!;
      mpCtx.drawImage(softMask, 0, 0);
      mpCtx.globalCompositeOperation = "source-in";
      mpCtx.drawImage(patchCanvas, 0, 0, 512, 512, 0, 0, cropW, cropH);

      fullCtx.drawImage(maskedPatch, cropX, cropY);

      const newBitmap = await createImageBitmap(fullCanvas);
      const newBaseBitmap = await createImageBitmap(fullCanvas);
      bitmapRef.current?.close();
      baseBitmapRef.current?.close();
      bitmapRef.current = newBitmap;
      baseBitmapRef.current = newBaseBitmap;
      setBaseSize({ w: fullCanvas.width, h: fullCanvas.height });
      setActiveScale(1);
      setSelectedScale(2);
      maskRef.current = null;

      const updatedBlob = await new Promise<Blob>((resolve) =>
        fullCanvas.toBlob((b) => resolve(b!), "image/png")
      );
      const updatedUrl = URL.createObjectURL(updatedBlob);
      setOriginalUrl(updatedUrl);
      setResultUrl(updatedUrl);
      setProgress(INITIAL_PROGRESS);
    } catch (err) {
      setProgress(INITIAL_PROGRESS);
      setErrorMsg(
        err instanceof Error ? err.message : "Magic Eraser could not complete."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleUndoErase() {
    const prevUrl = eraserHistoryRef.current.pop();
    setUndoCount(eraserHistoryRef.current.length);
    if (!prevUrl) return;
    await handleLoadSource(prevUrl, fileName);
  }

  async function handleDownload(printSheet = false) {
    const activeSrc = resultUrl || originalUrl;
    if (!activeSrc) return;

    const img = new window.Image();
    img.src = activeSrc;
    await new Promise((r) => {
      img.onload = r;
    });

    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = img.naturalWidth;
    baseCanvas.height = img.naturalHeight;
    const ctx = baseCanvas.getContext("2d")!;

    if (exportFormat === "jpeg" && !printSheet) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, baseCanvas.width, baseCanvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const targetCanvas = printSheet
      ? buildPassportPrintSheet(baseCanvas, 6)
      : baseCanvas;

    const mime =
      printSheet || exportFormat === "jpeg"
        ? "image/jpeg"
        : exportFormat === "webp"
          ? "image/webp"
          : "image/png";

    const ext = printSheet ? "jpg" : exportFormat === "jpeg" ? "jpg" : exportFormat;
    const cleanBase = fileName.replace(/\.[^.]+$/, "");

    let outBlob: Blob;
    if (mode === "compress" && compressedBlob && !printSheet) {
      outBlob = compressedBlob;
    } else if (preset?.targetMaxKb && !printSheet && mime === "image/jpeg") {
      outBlob = (await compressToTargetKb(targetCanvas, preset.targetMaxKb, "image/jpeg"))
        .blob;
    } else {
      outBlob = await new Promise<Blob>((resolve) =>
        targetCanvas.toBlob((b) => resolve(b!), mime, 0.94)
      );
    }

    const dlUrl = URL.createObjectURL(outBlob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = `${cleanBase}-${printSheet ? "4x6-print-sheet" : "clearcut"}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
  }

  function resetWorkspace() {
    cancelUpscale();
    bitmapRef.current?.close();
    baseBitmapRef.current?.close();
    bitmapRef.current = null;
    baseBitmapRef.current = null;
    maskRef.current = null;
    eraserHistoryRef.current = [];
    setUndoCount(0);
    setZoomMode("fit");
    setPeekOriginal(false);
    setBaseSize(null);
    setActiveScale(1);
    setSelectedScale(2);
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setOriginalUrl(null);
    setResultUrl(null);
    setCompressedUrl(null);
    setCompressedBlob(null);
    setOriginalSize(null);
    setWorkingSize(null);
    setEstimatedBytes(null);
    setErrorMsg(null);
    setProgress(INITIAL_PROGRESS);
  }

  const upscaleBaseW = baseSize?.w ?? workingSize?.w ?? 0;
  const upscaleBaseH = baseSize?.h ?? workingSize?.h ?? 0;
  const upscaleTargetW = Math.max(1, Math.round(upscaleBaseW * selectedScale));
  const upscaleTargetH = Math.max(1, Math.round(upscaleBaseH * selectedScale));
  const upscaleMaxDim = device?.maxExportDimension ?? 4096;
  const upscaleExceedsCeiling =
    selectedScale > 1 && Math.max(upscaleTargetW, upscaleTargetH) > upscaleMaxDim;

  const samplesToShow = sampleIds
    .map((id) => SAMPLE_ASSETS[id])
    .filter(Boolean);

  return (
    <div
      className={`rounded-[14px] border border-hairline p-4 sm:p-5 ${
        originalUrl ? "bg-[#F1EFE9]" : "bg-surface"
      }`}
    >
      {/* Studio Top Bar: Shown only when a photo is loaded so users can chain edits without duplicating the navbar on landing */}
      {originalUrl && (
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div
          role="tablist"
          aria-label="Editing tools"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "bg-remove", label: "Remove BG", icon: Sparkles },
              { id: "eraser", label: "Magic Eraser", icon: Eraser },
              { id: "upscale", label: "Upscaler", icon: Maximize2 },
              { id: "compress", label: "Compress KB", icon: Minimize2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                disabled={busy}
                onClick={() => {
                  setMode(tab.id);
                  setZoomMode("fit");
                  setPeekOriginal(false);
                  if (bitmapRef.current) {
                    if (tab.id === "bg-remove") {
                      if (maskRef.current) {
                        recompositeFromMask(backdrop, featherPx);
                      } else {
                        runBackgroundRemoval(
                          bitmapRef.current,
                          bgModel,
                          device,
                          backdrop,
                          featherPx
                        );
                      }
                    } else if (tab.id === "compress") {
                      runCompression(bitmapRef.current, targetKb);
                    }
                    // Upscaler never auto-runs on tab click.
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-hairline bg-surface text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
            <span className="hidden sm:inline">
              {activeBackendLabel === "LOCAL WEBGPU"
                ? "WebGPU on-device"
                : activeBackendLabel === "LOCAL WASM SIMD"
                  ? "WASM on-device"
                  : activeBackendLabel === "TILED LOCAL WORKER"
                    ? "Tiled on-device"
                    : device?.hasWebGPU
                      ? "WebGPU ready"
                      : "On-device ready"}
            </span>
            {workingSize && (
              <span className="font-mono text-[11px] text-ink-muted">
                {workingSize.w}×{workingSize.h}
              </span>
            )}
          </div>

          <button
              type="button"
              disabled={busy}
              onClick={() => handleDownload(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-1.5 text-xs font-semibold text-surface transition-colors hover:bg-signal-hover disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={2} />
              Save image
            </button>
        </div>
      </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleLoadSource(file, file.name);
          e.target.value = "";
        }}
      />

      {/* Empty State: Calm Dropzone + Sample Cards */}
      {!originalUrl && (
        <div className="space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleLoadSource(file, file.name);
            }}
            className={`bg-checkerboard flex min-h-[260px] flex-col items-center justify-center rounded-[8px] border border-dashed p-6 text-center transition-colors ${
              isDragging ? "border-signal bg-paper" : "border-ink/25"
            }`}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2.5 rounded-full bg-signal px-7 py-3 text-sm font-semibold text-surface transition-colors hover:bg-signal-hover"
            >
              <Upload className="h-4 w-4" strokeWidth={2} />
              Upload Photo
            </button>

            <p className="mt-3 text-sm font-medium text-ink">
              Drop an image here, or paste with{" "}
              <kbd className="rounded-[4px] border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink">
                Ctrl+V
              </kbd>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              PNG, JPG, or WebP · Full-HD exports with zero uploads
            </p>
          </div>

          <div className="border-t border-hairline pt-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">
                Try a sample photo
              </span>
              <span className="hidden text-[11px] text-ink-muted sm:inline">
                Opens instantly in your browser
              </span>
            </div>
            <div
              className={`grid gap-3 ${
                samplesToShow.length === 1
                  ? "grid-cols-1 max-w-xs"
                  : samplesToShow.length === 2
                    ? "grid-cols-2"
                    : samplesToShow.length === 3
                      ? "grid-cols-2 sm:grid-cols-3"
                      : "grid-cols-2 sm:grid-cols-4"
              }`}
            >
              {samplesToShow.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() =>
                    handleLoadSource(
                      sample.src,
                      `${sample.id}.jpg`,
                      sample.recommendedModel,
                      preset?.defaultMode ? undefined : sample.recommendedMode
                    )
                  }
                  className="group overflow-hidden rounded-[10px] border border-hairline bg-surface text-left transition-colors hover:border-ink/40"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper">
                    <Image
                      src={sample.src}
                      alt={sample.label}
                      width={320}
                      height={200}
                      className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                        sample.id === "portrait" || sample.id === "editorialPortrait"
                          ? "object-[50%_24%]"
                          : sample.id === "beach"
                            ? "object-bottom"
                            : "object-center"
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-ink transition-colors group-hover:text-signal">
                        {sample.label}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                        {preset?.defaultMode ? "Try sample" : sample.actionHint}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Editor: Open Matte Canvas + Narrow Right Floating Inspector (side-by-side from 640px+) */}
      {originalUrl && (
        <div className="mt-2 grid gap-5 sm:grid-cols-[1fr_240px] lg:grid-cols-[1fr_256px] sm:items-start">
          {/* Open Centered Canvas Stage */}
          <div className="min-w-0 space-y-3">
            <ModelProgressBar
              visible={progress.visible}
              label={progress.label}
              percent={progress.percent}
              loadedBytes={progress.loadedBytes}
              totalBytes={progress.totalBytes}
              fromCache={progress.fromCache}
            />

            {wasMemoryScaled && originalSize && workingSize && (
              <div className="rounded-[8px] border border-hairline bg-surface px-3.5 py-2 text-xs text-ink-muted">
                Scaled {originalSize.w}×{originalSize.h} to {workingSize.w}×
                {workingSize.h} to fit safely within browser memory.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-[8px] border border-signal bg-surface px-4 py-3 text-xs font-medium text-signal"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex min-h-[340px] flex-col items-center justify-center py-3 sm:min-h-[420px]">
              {mode === "eraser" && workingSize ? (
                <div className="w-full">
                  <EraserCanvas
                    sourceUrl={originalUrl}
                    width={workingSize.w}
                    height={workingSize.h}
                    brushRadius={brushRadius}
                    busy={busy}
                    onErase={handleEraseMask}
                  />
                </div>
              ) : resultUrl ? (
                <>
                  <BeforeAfterSlider
                    beforeSrc={originalUrl}
                    afterSrc={resultUrl}
                    beforeLabel="Original"
                    afterLabel={
                      mode === "compress" && compressedBlob
                        ? `${formatBytes(compressedBlob.size)}`
                        : mode === "upscale"
                          ? activeScale < 1
                            ? `${activeScale}× Downscaled`
                            : activeScale === 1
                              ? "1× Original"
                              : `${activeScale}× Enhanced`
                          : "Cutout"
                    }
                    checkerboard={
                      mode === "bg-remove" && backdrop.type === "transparent"
                    }
                    zoomMode={zoomMode}
                    peekOriginal={peekOriginal}
                    alt={fileName}
                  />

                  {/* Centered Floating Zoom Pill */}
                  <div className="mt-5 inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2 py-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setZoomMode("fit")}
                      className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                        zoomMode === "fit"
                          ? "bg-ink text-surface"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      Fit
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomMode("100")}
                      className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
                        zoomMode === "100"
                          ? "bg-ink text-surface"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      100%
                    </button>
                    <span aria-hidden="true" className="mx-0.5 h-3.5 w-[1px] bg-hairline" />
                    <button
                      type="button"
                      onPointerDown={() => setPeekOriginal(true)}
                      onPointerUp={() => setPeekOriginal(false)}
                      onPointerLeave={() => setPeekOriginal(false)}
                      onPointerCancel={() => setPeekOriginal(false)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium transition-colors ${
                        peekOriginal
                          ? "bg-ink text-surface"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Original
                    </button>
                  </div>
                </>
              ) : (
                <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-[8px] border border-hairline bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalUrl}
                    alt={fileName}
                    className="mx-auto block max-h-[280px] sm:max-h-[340px] lg:max-h-[380px] max-w-full w-auto object-contain"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Narrow Floating Inspector Cards */}
          <aside className="w-full space-y-2.5 sm:sticky sm:top-6">
            {mode === "bg-remove" && (
              <>
                <div className="rounded-[10px] border border-hairline bg-surface p-3.5">
                  <div className="text-xs font-semibold text-ink">Subject</div>
                  <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-[8px] bg-paper p-1">
                    {(
                      [
                        { key: "isnet", label: "Product" },
                        { key: "modnet", label: "Portrait" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setBgModel(m.key);
                          if (bitmapRef.current) {
                            runBackgroundRemoval(
                              bitmapRef.current,
                              m.key,
                              device,
                              backdrop,
                              featherPx
                            );
                          }
                        }}
                        className={`rounded-[6px] py-1.5 text-xs font-medium transition-colors ${
                          bgModel === m.key
                            ? "bg-ink text-surface"
                            : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-[10px] border border-hairline bg-surface p-3.5">
                  <div className="text-xs font-semibold text-ink">Background</div>
                  <div className="mt-3 grid grid-cols-5 gap-1.5">
                    <div className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        title="Transparent PNG"
                        aria-label="Transparent background"
                        onClick={() => {
                          const next: BackdropMode = { type: "transparent" };
                          setBackdrop(next);
                          setExportFormat("png");
                          recompositeFromMask(next, featherPx);
                        }}
                        className={`bg-checkerboard h-8 w-full rounded-[6px] border transition-all ${
                          backdrop.type === "transparent"
                            ? "border-ink ring-2 ring-ink ring-offset-1"
                            : "border-hairline hover:border-ink"
                        }`}
                      />
                      <span className="text-[10px] text-ink-muted">Alpha</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        title="Pure White (#FFFFFF)"
                        aria-label="Pure White background"
                        onClick={() => {
                          const next: BackdropMode = {
                            type: "solid",
                            color: "#FFFFFF",
                          };
                          setBackdrop(next);
                          recompositeFromMask(next, featherPx);
                        }}
                        className={`h-8 w-full rounded-[6px] border bg-white transition-all ${
                          backdrop.type === "solid" && backdrop.color === "#FFFFFF"
                            ? "border-ink ring-2 ring-ink ring-offset-1"
                            : "border-hairline hover:border-ink"
                        }`}
                      />
                      <span className="text-[10px] text-ink-muted">White</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        title="Passport Blue (#EBF3FF)"
                        aria-label="Passport Blue background"
                        onClick={() => {
                          const next: BackdropMode = {
                            type: "solid",
                            color: "#EBF3FF",
                          };
                          setBackdrop(next);
                          recompositeFromMask(next, featherPx);
                        }}
                        className={`h-8 w-full rounded-[6px] border bg-[#EBF3FF] transition-all ${
                          backdrop.type === "solid" && backdrop.color === "#EBF3FF"
                            ? "border-ink ring-2 ring-ink ring-offset-1"
                            : "border-hairline hover:border-ink"
                        }`}
                      />
                      <span className="text-[10px] text-ink-muted">Blue</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        title="DSLR Blur"
                        aria-label="DSLR Blur background"
                        onClick={() => {
                          const next: BackdropMode = {
                            type: "blur",
                            radiusPx: 14,
                          };
                          setBackdrop(next);
                          setExportFormat("jpeg");
                          recompositeFromMask(next, featherPx);
                        }}
                        className={`flex h-8 w-full items-center justify-center rounded-[6px] border bg-paper text-ink transition-all ${
                          backdrop.type === "blur"
                            ? "border-ink ring-2 ring-ink ring-offset-1"
                            : "border-hairline hover:border-ink"
                        }`}
                      >
                        <Droplets className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                      <span className="text-[10px] text-ink-muted">Blur</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <label
                        title="Pick custom color"
                        className={`relative flex h-8 w-full cursor-pointer items-center justify-center rounded-[6px] border bg-paper transition-all ${
                          backdrop.type === "solid" &&
                          backdrop.color !== "#FFFFFF" &&
                          backdrop.color !== "#EBF3FF"
                            ? "border-ink ring-2 ring-ink ring-offset-1"
                            : "border-hairline hover:border-ink"
                        }`}
                      >
                        <Palette className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} />
                        <span
                          aria-hidden="true"
                          className="absolute right-1 bottom-1 h-2 w-2 rounded-full border border-ink/30"
                          style={{ backgroundColor: customColor }}
                        />
                        <input
                          type="color"
                          aria-label="Custom background color"
                          value={customColor}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomColor(val);
                            const next: BackdropMode = {
                              type: "solid",
                              color: val,
                            };
                            setBackdrop(next);
                            recompositeFromMask(next, featherPx);
                          }}
                          className="sr-only"
                        />
                      </label>
                      <span className="text-[10px] text-ink-muted">Pick</span>
                    </div>
                  </div>

                  {backdrop.type === "blur" && (
                    <div className="mt-3.5 border-t border-hairline pt-3">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="blur-range" className="text-ink-muted">
                          Bokeh blur
                        </label>
                        <span className="font-mono text-[11px] text-ink">
                          {backdrop.radiusPx}px
                        </span>
                      </div>
                      <input
                        id="blur-range"
                        type="range"
                        min={2}
                        max={28}
                        value={backdrop.radiusPx}
                        onChange={(e) => {
                          const next: BackdropMode = {
                            type: "blur",
                            radiusPx: Number(e.target.value),
                          };
                          setBackdrop(next);
                          recompositeFromMask(next, featherPx);
                        }}
                        className="studio-range"
                        style={
                          {
                            "--control-value": backdrop.radiusPx,
                            "--attr-min": 2,
                            "--attr-max": 28,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  )}

                  <div className="mt-3.5 border-t border-hairline pt-3">
                    <div className="flex justify-between text-xs">
                      <label htmlFor="feather-range" className="text-ink-muted">
                        Edge softness
                      </label>
                      <span className="font-mono text-[11px] text-ink">
                        {featherPx}px
                      </span>
                    </div>
                    <input
                      id="feather-range"
                      type="range"
                      min={0}
                      max={6}
                      step={0.5}
                      value={featherPx}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFeatherPx(val);
                        recompositeFromMask(backdrop, val);
                      }}
                      className="studio-range"
                      style={
                        {
                          "--control-value": featherPx,
                          "--attr-min": 0,
                          "--attr-max": 6,
                        } as React.CSSProperties
                      }
                    />
                  </div>
                </div>
              </>
            )}

            {mode === "eraser" && (
              <div className="space-y-3 rounded-[10px] border border-hairline bg-surface p-3.5">
                <div className="text-xs font-semibold text-ink">Brush</div>
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="brush-range" className="text-ink-muted">
                      Size
                    </label>
                    <span className="font-mono text-[11px] text-ink">
                      {brushRadius}px
                    </span>
                  </div>
                  <input
                    id="brush-range"
                    type="range"
                    min={8}
                    max={64}
                    value={brushRadius}
                    onChange={(e) => setBrushRadius(Number(e.target.value))}
                    className="studio-range"
                    style={
                      {
                        "--control-value": brushRadius,
                        "--attr-min": 8,
                        "--attr-max": 64,
                      } as React.CSSProperties
                    }
                  />
                </div>

                <p className="text-[11px] leading-relaxed text-ink-muted">
                  Paint slightly outside edges, then click Erase Painted Area.
                </p>

                <button
                  type="button"
                  disabled={undoCount === 0 || busy}
                  onClick={handleUndoErase}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-hairline bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-ink disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Undo Last Erase
                </button>
              </div>
            )}

            {mode === "upscale" && (
                <div className="space-y-3.5 rounded-[10px] border border-hairline bg-surface p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">Scale</span>
                    <span className="rounded-full bg-paper px-2 py-0.5 font-mono text-[10px] font-medium text-ink">
                      Now {activeScale}×
                    </span>
                  </div>

                  {/* Non-compounding target selector (always relative to original base image) */}
                  <div className="grid grid-cols-4 gap-1 rounded-[8px] bg-paper p-1">
                    {([0.5, 1, 2, 4] as const).map((factor) => (
                      <button
                        key={factor}
                        type="button"
                        disabled={busy}
                        onClick={() => setSelectedScale(factor)}
                        className={`rounded-[6px] py-1.5 text-xs font-medium tabular-nums transition-colors ${
                          selectedScale === factor
                            ? "bg-ink text-surface"
                            : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {factor}×
                      </button>
                    ))}
                  </div>

                  {/* Clear Original / Current / Target dimension readout */}
                  <dl className="space-y-1.5 rounded-[8px] border border-hairline bg-paper/50 p-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <dt className="text-ink-muted">Original</dt>
                      <dd className="font-mono text-ink">
                        {upscaleBaseW}×{upscaleBaseH}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-muted">Current</dt>
                      <dd className="font-mono text-ink">
                        {workingSize ? `${workingSize.w}×${workingSize.h}` : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-hairline pt-1.5">
                      <dt className="font-medium text-ink">Target</dt>
                      <dd
                        className={`font-mono font-semibold ${
                          upscaleExceedsCeiling ? "text-signal" : "text-ink"
                        }`}
                      >
                        {upscaleTargetW}×{upscaleTargetH} ({selectedScale}×)
                      </dd>
                    </div>
                  </dl>

                  {upscaleExceedsCeiling && (
                    <p className="text-[11px] leading-relaxed text-signal">
                      Exceeds this device&apos;s safe {upscaleMaxDim}px limit. Pick a smaller scale.
                    </p>
                  )}

                  {busy && progress.visible ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] text-ink-muted">
                        <span>Scaling…</span>
                        <span className="font-mono font-semibold text-ink">
                          {progress.percent}%
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={cancelUpscale}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-ink bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-surface"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        Stop scaling
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={busy || upscaleExceedsCeiling || selectedScale === activeScale}
                        onClick={() => applyScale(selectedScale, device)}
                        className="inline-flex w-full items-center justify-center rounded-[6px] bg-signal px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-signal-hover disabled:opacity-40"
                      >
                        {selectedScale === activeScale
                          ? `Already at ${activeScale}×`
                          : selectedScale < activeScale
                            ? `Downscale to ${selectedScale}×`
                            : `Apply ${selectedScale}× scale`}
                      </button>

                      {activeScale !== 1 && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => applyScale(1, device)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-hairline bg-paper px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink disabled:opacity-40"
                        >
                          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                          Reset to original (1×)
                        </button>
                      )}
                    </div>
                  )}

                  <p className="text-[11px] leading-relaxed text-ink-muted">
                    Always scales from your original photo so repeated changes stay fast and accurate.
                  </p>
                </div>
            )}

            {mode === "compress" && (
              <div className="space-y-3 rounded-[10px] border border-hairline bg-surface p-3.5">
                <div className="text-xs font-semibold text-ink">Target Size</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[20, 50, 100, 200].map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => {
                        setTargetKb(kb);
                        if (bitmapRef.current)
                          runCompression(bitmapRef.current, kb);
                      }}
                      className={`rounded-[6px] border px-3 py-1.5 font-mono text-xs font-medium ${
                        targetKb === kb
                          ? "border-ink bg-ink text-surface"
                          : "border-hairline bg-paper text-ink hover:border-ink"
                      }`}
                    >
                      &lt;{kb} KB
                    </button>
                  ))}
                </div>
                {compressedBlob && (
                  <div className="flex items-center justify-between border-t border-hairline pt-2.5 text-xs">
                    <span className="text-ink-muted">Output size</span>
                    <span className="font-mono font-semibold text-signal">
                      {formatBytes(compressedBlob.size)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Slim Floating Export Card */}
            <div className="space-y-3 rounded-[10px] border border-hairline bg-surface p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Format</span>
                {displayedBytes !== null && (
                  <span className="font-mono text-[11px] text-ink-muted">
                    ~{formatBytes(displayedBytes)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-[8px] bg-paper p-1">
                {(
                  [
                    { id: "png", label: "PNG" },
                    { id: "jpeg", label: "JPG" },
                    { id: "webp", label: "WebP" },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setExportFormat(fmt.id)}
                    className={`rounded-[6px] py-1.5 text-xs font-medium transition-colors ${
                      exportFormat === fmt.id
                        ? "bg-ink text-surface"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>

              {(preset?.enablePrintSheet || bgModel === "modnet") && resultUrl && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDownload(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-paper px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-ink disabled:opacity-40"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                  4×6 Print Sheet (6 copies)
                </button>
              )}

              <button
                type="button"
                onClick={resetWorkspace}
                className="inline-flex w-full items-center justify-center gap-1.5 pt-0.5 text-xs text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                Choose another photo
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
