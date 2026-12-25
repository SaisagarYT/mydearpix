"use client";

import { formatBytes } from "@/lib/image-utils";

interface ModelProgressBarProps {
  visible: boolean;
  label: string;
  percent: number;
  loadedBytes?: number;
  totalBytes?: number;
  fromCache?: boolean;
}

export function ModelProgressBar({
  visible,
  label,
  percent,
  loadedBytes = 0,
  totalBytes = 0,
  fromCache = false,
}: ModelProgressBarProps) {
  if (!visible) return null;

  const isIndeterminate = percent <= 0 && loadedBytes <= 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border border-hairline bg-surface p-4 rounded-[4px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-ink">{label}</span>
        <span className="font-mono text-[11px] text-ink-muted">
          {fromCache
            ? "LOADED FROM LOCAL CACHE"
            : totalBytes > 0
              ? `${formatBytes(loadedBytes)} / ${formatBytes(totalBytes)} (${Math.round(percent)}%)`
              : `${Math.round(percent)}%`}
        </span>
      </div>

      <div className="mt-2.5">
        <progress
          aria-label={label}
          className="studio-progress"
          max={100}
          value={isIndeterminate ? undefined : Math.min(100, Math.max(0, percent))}
        />
      </div>

      {!fromCache && (
        <p className="mt-2 text-[11px] text-ink-muted">
          First-run weights download once and cache inside your browser for instant offline reuse.
        </p>
      )}
    </div>
  );
}
