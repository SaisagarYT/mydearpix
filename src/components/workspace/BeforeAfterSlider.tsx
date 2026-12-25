"use client";

import { useCallback, useRef, useState } from "react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  checkerboard?: boolean;
  zoomMode?: "fit" | "100";
  peekOriginal?: boolean;
  alt: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = "Original",
  afterLabel = "ClearCut",
  checkerboard = true,
  zoomMode = "fit",
  peekOriginal = false,
  alt,
}: BeforeAfterSliderProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [position, setPosition] = useState(50);

  const applySplit = useCallback((pct: number) => {
    const clamped = Math.min(100, Math.max(0, pct));
    if (stageRef.current) {
      stageRef.current.style.setProperty("--split", `${clamped}%`);
      stageRef.current.style.setProperty("--split-right", `${100 - clamped}%`);
    }
    setPosition(Math.round(clamped));
  }, []);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      applySplit(pct);
    },
    [applySplit]
  );

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 10 : 3;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      applySplit(position - step);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      applySplit(position + step);
    } else if (e.key === "Home") {
      e.preventDefault();
      applySplit(0);
    } else if (e.key === "End") {
      e.preventDefault();
      applySplit(100);
    }
  }

  const sizeClass =
    zoomMode === "100"
      ? "max-w-none w-auto h-auto"
      : "max-h-[280px] sm:max-h-[340px] lg:max-h-[380px] max-w-full w-auto object-contain";

  return (
    <div
      className={
        zoomMode === "100"
          ? "max-h-[460px] max-w-full overflow-auto rounded-[8px]"
          : "max-w-full"
      }
    >
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={
          {
            "--split": "50%",
            "--split-right": "50%",
          } as React.CSSProperties
        }
        className={`relative mx-auto w-fit max-w-full touch-none select-none overflow-hidden rounded-[8px] border border-hairline cursor-ew-resize ${
          checkerboard ? "bg-checkerboard" : "bg-surface"
        }`}
      >
        {/* Processed (After) layer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterSrc}
          alt={`${alt} — processed result`}
          className={`block select-none ${sizeClass}`}
          draggable={false}
        />

        {/* Original (Before) layer clipped smoothly to --split (or full when peeking) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            clipPath: peekOriginal
              ? "inset(0 0% 0 0)"
              : "inset(0 var(--split-right) 0 0)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={beforeSrc}
            alt={`${alt} — original`}
            className="block h-full w-full object-contain select-none"
            draggable={false}
          />
        </div>

        {/* Directly draggable center divider & tactile Signal Vermilion grip */}
        {!peekOriginal && (
          <div
            role="slider"
            tabIndex={0}
            aria-label="Drag to compare original and processed image"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={position}
            aria-valuetext={`${position}% original, ${100 - position}% processed`}
            onKeyDown={handleKeyDown}
            className="group absolute inset-y-0 w-7 -translate-x-1/2 cursor-ew-resize focus-visible:outline-none"
            style={{ left: "var(--split)" }}
          >
            <div
              aria-hidden="true"
              className="mx-auto h-full w-[2px] bg-signal"
            />
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-surface bg-signal text-xs font-bold text-surface transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-ink group-focus-visible:ring-offset-2"
            >
              ↔
            </div>
          </div>
        )}

        {/* Corner telemetry labels */}
        <span className="pointer-events-none absolute top-3 left-3 rounded-[2px] border border-hairline bg-surface/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">
          {beforeLabel}
        </span>
        {!peekOriginal && (
          <span className="pointer-events-none absolute top-3 right-3 rounded-[2px] border border-hairline bg-ink/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-surface">
            {afterLabel}
          </span>
        )}
      </div>
    </div>
  );
}
