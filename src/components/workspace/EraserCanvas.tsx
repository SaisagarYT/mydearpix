"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Eraser } from "lucide-react";

interface EraserCanvasProps {
  sourceUrl: string;
  width: number;
  height: number;
  brushRadius: number;
  busy: boolean;
  onErase: (maskCanvas: HTMLCanvasElement) => void;
}

export function EraserCanvas({
  sourceUrl,
  width,
  height,
  brushRadius,
  busy,
  onErase,
}: EraserCanvasProps) {
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasStrokes, setHasStrokes] = useState(false);

  // Draw base image whenever sourceUrl changes
  useEffect(() => {
    const imgCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!imgCanvas || !maskCanvas) return;

    imgCanvas.width = width;
    imgCanvas.height = height;
    maskCanvas.width = width;
    maskCanvas.height = height;

    const maskCtx = maskCanvas.getContext("2d");
    maskCtx?.clearRect(0, 0, width, height);
    setHasStrokes(false);

    const img = new Image();
    img.onload = () => {
      const ctx = imgCanvas.getContext("2d");
      ctx?.clearRect(0, 0, width, height);
      ctx?.drawImage(img, 0, 0, width, height);
    };
    img.src = sourceUrl;
  }, [sourceUrl, width, height]);

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = maskCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function paintSegment(
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) {
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Scale brush radius relative to natural image size
    const rect = canvas.getBoundingClientRect();
    const scaledRadius = Math.max(
      4,
      brushRadius * (canvas.width / Math.max(1, rect.width))
    );

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(217, 68, 32, 0.72)";
    ctx.lineWidth = scaledRadius * 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    setHasStrokes(true);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPointRef.current = pt;
    paintSegment(pt, pt);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current || busy) return;
    const pt = getCanvasCoords(e);
    const prev = lastPointRef.current ?? pt;
    paintSegment(prev, pt);
    lastPointRef.current = pt;
  }

  function handlePointerUp() {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  }

  function clearMask() {
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  }

  return (
    <div className="space-y-4">
      <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-[4px] border border-hairline bg-surface">
        <canvas
          ref={imageCanvasRef}
          className="block max-h-[520px] max-w-full w-auto object-contain"
        />
        <canvas
          ref={maskCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
        />
        <span className="pointer-events-none absolute top-3 left-3 rounded-[2px] border border-hairline bg-surface/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
          Paint over object to erase
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={clearMask}
          disabled={!hasStrokes || busy}
          className="inline-flex items-center gap-2 rounded-[4px] border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Clear Brush
        </button>

        <button
          type="button"
          onClick={() => maskCanvasRef.current && onErase(maskCanvasRef.current)}
          disabled={!hasStrokes || busy}
          className="inline-flex items-center gap-2 rounded-[4px] bg-signal px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-signal-hover disabled:opacity-40"
        >
          <Eraser className="h-4 w-4" strokeWidth={1.75} />
          {busy ? "Erasing Object..." : "Erase Painted Area"}
        </button>
      </div>
    </div>
  );
}
