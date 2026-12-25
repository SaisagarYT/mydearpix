/// <reference lib="webworker" />

interface UpscaleRequest {
  type: "run";
  requestId: string;
  scale: 2 | 4;
  tileSize: number;
  sharpness: number;
  imageWidth: number;
  imageHeight: number;
  rgbaBuffer: ArrayBuffer;
}

/**
 * Bilinear/bicubic-grade sample helper with clamped edge borders.
 */
function sampleChannelClamped(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  c: number
): number {
  const cx = x < 0 ? 0 : x >= w ? w - 1 : x;
  const cy = y < 0 ? 0 : y >= h ? h - 1 : y;
  return src[(cy * w + cx) * 4 + c];
}

function cubicWeight(t: number): number {
  const a = -0.5;
  const x = Math.abs(t);
  if (x <= 1) return (a + 2) * x * x * x - (a + 3) * x * x + 1;
  if (x < 2) return a * x * x * x - 5 * a * x * x + 8 * a * x - 4 * a;
  return 0;
}

/**
 * Processes an input RGBA image in overlapping tiles so mobile browsers never
 * hit Out-Of-Memory tab crashes even at 4x output dimensions.
 */
function upscaleTiledBicubicSharpen(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  scale: 2 | 4,
  tileSize: number,
  sharpness: number,
  onProgress: (percent: number) => void
): { data: Uint8ClampedArray; width: number; height: number } {
  const dstW = srcW * scale;
  const dstH = srcH * scale;
  const dst = new Uint8ClampedArray(dstW * dstH * 4);

  const tilesX = Math.ceil(srcW / tileSize);
  const tilesY = Math.ceil(srcH / tileSize);
  const totalTiles = tilesX * tilesY;
  let completed = 0;

  for (let ty = 0; ty < tilesY; ty++) {
    const syStart = ty * tileSize;
    const syEnd = Math.min(srcH, syStart + tileSize);

    for (let tx = 0; tx < tilesX; tx++) {
      const sxStart = tx * tileSize;
      const sxEnd = Math.min(srcW, sxStart + tileSize);

      const dyStart = syStart * scale;
      const dyEnd = syEnd * scale;
      const dxStart = sxStart * scale;
      const dxEnd = sxEnd * scale;

      for (let dy = dyStart; dy < dyEnd; dy++) {
        const sy = (dy + 0.5) / scale - 0.5;
        const iy = Math.floor(sy);
        const fy = sy - iy;

        for (let dx = dxStart; dx < dxEnd; dx++) {
          const sx = (dx + 0.5) / scale - 0.5;
          const ix = Math.floor(sx);
          const fx = sx - ix;

          const outIdx = (dy * dstW + dx) * 4;

          for (let c = 0; c < 4; c++) {
            let acc = 0;
            let wSum = 0;
            for (let ky = -1; ky <= 2; ky++) {
              const wy = cubicWeight(ky - fy);
              for (let kx = -1; kx <= 2; kx++) {
                const wx = cubicWeight(kx - fx);
                const w = wx * wy;
                acc += sampleChannelClamped(src, srcW, srcH, ix + kx, iy + ky, c) * w;
                wSum += w;
              }
            }
            const val = wSum > 0 ? acc / wSum : 0;
            dst[outIdx + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
          }
        }
      }

      completed++;
      onProgress(Math.round((completed / totalTiles) * 85));
    }
  }

  // Adaptive unsharp mask pass for crisp edges on compressed photos
  if (sharpness > 0) {
    const amount = Math.min(1.4, sharpness);
    const copy = new Uint8ClampedArray(dst);
    for (let y = 1; y < dstH - 1; y++) {
      for (let x = 1; x < dstW - 1; x++) {
        const idx = (y * dstW + x) * 4;
        for (let c = 0; c < 3; c++) {
          const center = copy[idx + c];
          const avg =
            (copy[((y - 1) * dstW + x) * 4 + c] +
              copy[((y + 1) * dstW + x) * 4 + c] +
              copy[(y * dstW + (x - 1)) * 4 + c] +
              copy[(y * dstW + (x + 1)) * 4 + c]) *
            0.25;
          const sharpened = center + (center - avg) * amount;
          dst[idx + c] =
            sharpened < 0 ? 0 : sharpened > 255 ? 255 : Math.round(sharpened);
        }
      }
    }
  }

  onProgress(100);
  return { data: dst, width: dstW, height: dstH };
}

self.onmessage = (event: MessageEvent<UpscaleRequest>) => {
  const msg = event.data;
  if (msg.type !== "run") return;

  try {
    const src = new Uint8ClampedArray(msg.rgbaBuffer);
    const result = upscaleTiledBicubicSharpen(
      src,
      msg.imageWidth,
      msg.imageHeight,
      msg.scale,
      msg.tileSize,
      msg.sharpness,
      (percent) => {
        self.postMessage({
          type: "progress",
          requestId: msg.requestId,
          percent,
        });
      }
    );

    self.postMessage(
      {
        type: "complete",
        requestId: msg.requestId,
        width: result.width,
        height: result.height,
        rgbaBuffer: result.data.buffer,
      },
      [result.data.buffer]
    );
  } catch (err) {
    self.postMessage({
      type: "error",
      requestId: msg.requestId,
      error: err instanceof Error ? err.message : "Upscaling failed.",
    });
  }
};
