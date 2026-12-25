/**
 * Client-side canvas image helpers: safe resizing within device memory limits,
 * full-resolution alpha mask compositing, edge feathering, and export formatting.
 */

export interface LoadedBitmap {
  bitmap: ImageBitmap;
  originalWidth: number;
  originalHeight: number;
  workingWidth: number;
  workingHeight: number;
  wasScaledForMemory: boolean;
}

/**
 * Loads a File/Blob or same-origin URL into a memory-safe ImageBitmap capped
 * at maxDimension on its longest side so mobile tabs do not OOM.
 */
export async function loadImageSafe(
  source: Blob | string,
  maxDimension: number
): Promise<LoadedBitmap> {
  let blob: Blob;
  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`Could not load image (${res.status})`);
    blob = await res.blob();
  } else {
    blob = source;
  }

  const rawBitmap = await createImageBitmap(blob);
  const originalWidth = rawBitmap.width;
  const originalHeight = rawBitmap.height;
  const longest = Math.max(originalWidth, originalHeight);

  if (longest <= maxDimension) {
    return {
      bitmap: rawBitmap,
      originalWidth,
      originalHeight,
      workingWidth: originalWidth,
      workingHeight: originalHeight,
      wasScaledForMemory: false,
    };
  }

  const scale = maxDimension / longest;
  const workingWidth = Math.max(1, Math.round(originalWidth * scale));
  const workingHeight = Math.max(1, Math.round(originalHeight * scale));
  const resized = await createImageBitmap(rawBitmap, {
    resizeWidth: workingWidth,
    resizeHeight: workingHeight,
    resizeQuality: 'high',
  });
  rawBitmap.close();

  return {
    bitmap: resized,
    originalWidth,
    originalHeight,
    workingWidth,
    workingHeight,
    wasScaledForMemory: true,
  };
}

export type BackdropMode =
  | { type: 'transparent' }
  | { type: 'solid'; color: string }
  | { type: 'blur'; radiusPx: number };

/**
 * Composites an original ImageBitmap with a single-channel alpha mask
 * (Uint8ClampedArray of length maskWidth * maskHeight) onto a target canvas.
 */
export function compositeCutoutToCanvas(
  targetCanvas: HTMLCanvasElement,
  original: ImageBitmap,
  maskData: Uint8ClampedArray,
  maskWidth: number,
  maskHeight: number,
  backdrop: BackdropMode,
  featherPx = 0
): void {
  const width = original.width;
  const height = original.height;
  if (targetCanvas.width !== width) targetCanvas.width = width;
  if (targetCanvas.height !== height) targetCanvas.height = height;

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  // 1. Build full-resolution alpha mask canvas
  const maskSmall = document.createElement('canvas');
  maskSmall.width = maskWidth;
  maskSmall.height = maskHeight;
  const maskSmallCtx = maskSmall.getContext('2d');
  if (!maskSmallCtx) return;

  const rgbaMask = new Uint8ClampedArray(maskWidth * maskHeight * 4);
  for (let i = 0; i < maskData.length; i++) {
    const a = maskData[i];
    const p = i * 4;
    rgbaMask[p] = 255;
    rgbaMask[p + 1] = 255;
    rgbaMask[p + 2] = 255;
    rgbaMask[p + 3] = a;
  }
  maskSmallCtx.putImageData(
    new ImageData(rgbaMask, maskWidth, maskHeight),
    0,
    0
  );

  // 2. Isolate foreground subject at full working resolution
  const fgCanvas = document.createElement('canvas');
  fgCanvas.width = width;
  fgCanvas.height = height;
  const fgCtx = fgCanvas.getContext('2d');
  if (!fgCtx) return;

  fgCtx.save();
  if (featherPx > 0) {
    fgCtx.filter = `blur(${featherPx}px)`;
  }
  fgCtx.drawImage(maskSmall, 0, 0, width, height);
  fgCtx.restore();
  fgCtx.globalCompositeOperation = 'source-in';
  fgCtx.drawImage(original, 0, 0, width, height);

  // 3. Paint requested backdrop + composite isolated foreground
  ctx.clearRect(0, 0, width, height);

  if (backdrop.type === 'solid') {
    ctx.fillStyle = backdrop.color;
    ctx.fillRect(0, 0, width, height);
  } else if (backdrop.type === 'blur') {
    ctx.save();
    ctx.filter = `blur(${Math.max(1, backdrop.radiusPx)}px)`;
    ctx.drawImage(original, 0, 0, width, height);
    ctx.restore();
  }

  ctx.drawImage(fgCanvas, 0, 0, width, height);
}

/**
 * Generates a 300 DPI printable multi-copy sheet (4x6 inch = 1200x1800px)
 * from a portrait cutout canvas for Indian / US Passport formats.
 */
export function buildPassportPrintSheet(
  sourceCanvas: HTMLCanvasElement,
  copies = 6
): HTMLCanvasElement {
  const sheet = document.createElement('canvas');
  // 6x4 inch landscape sheet at 300 DPI
  sheet.width = 1800;
  sheet.height = 1200;
  const ctx = sheet.getContext('2d');
  if (!ctx) return sheet;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  const cols = copies <= 4 ? 2 : 3;
  const rows = 2;
  const padX = 60;
  const padY = 60;
  const gap = 36;
  const cellW = Math.floor((sheet.width - padX * 2 - gap * (cols - 1)) / cols);
  const cellH = Math.floor((sheet.height - padY * 2 - gap * (rows - 1)) / rows);

  const srcAspect = sourceCanvas.width / sourceCanvas.height;
  let drawW = cellW;
  let drawH = Math.round(drawW / srcAspect);
  if (drawH > cellH) {
    drawH = cellH;
    drawW = Math.round(drawH * srcAspect);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r * cols + c >= copies) break;
      const x = padX + c * (cellW + gap) + Math.floor((cellW - drawW) / 2);
      const y = padY + r * (cellH + gap) + Math.floor((cellH - drawH) / 2);
      ctx.drawImage(sourceCanvas, x, y, drawW, drawH);
      ctx.strokeStyle = '#D4D1C8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, drawW, drawH);
    }
  }

  return sheet;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Failed to encode image."));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Finds the highest JPEG/WebP quality setting whose encoded output fits
 * underneath targetKb using binary search.
 */
export async function compressToTargetKb(
  sourceCanvas: HTMLCanvasElement,
  targetKb: number,
  mimeType: "image/jpeg" | "image/webp" = "image/jpeg"
): Promise<{ blob: Blob; quality: number }> {
  const maxBytes = targetKb * 1024;
  let low = 0.08;
  let high = 0.96;
  let bestBlob = await canvasToBlob(sourceCanvas, mimeType, low);
  let bestQuality = low;

  // Quick check if highest quality already fits
  const highBlob = await canvasToBlob(sourceCanvas, mimeType, high);
  if (highBlob.size <= maxBytes) {
    return { blob: highBlob, quality: high };
  }

  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2;
    const candidate = await canvasToBlob(sourceCanvas, mimeType, mid);
    if (candidate.size <= maxBytes) {
      bestBlob = candidate;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  return { blob: bestBlob, quality: bestQuality };
}

