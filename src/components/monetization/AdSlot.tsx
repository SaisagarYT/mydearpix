interface AdSlotProps {
  slotId: string;
  format?: "horizontal" | "rectangle";
  className?: string;
}

/**
 * CLS-safe ad container enforcing pre-allocated min-height and >=32px spacing
 * away from interactive canvas buttons to prevent accidental clicks & Confirmed Click penalties.
 */
export function AdSlot({
  slotId,
  format = "horizontal",
  className = "",
}: AdSlotProps) {
  const minHeightClass =
    format === "rectangle" ? "min-h-[250px]" : "min-h-[100px]";
  const hasPublisher = Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);

  if (!hasPublisher) {
    // Render nothing until AdSense publisher ID is configured; keeps pre-approval layout clean
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-10 border border-hairline bg-surface p-3 rounded-[4px] ${className}`}
    >
      <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
        Advertisement
      </div>
      <div
        data-ad-slot={slotId}
        className={`flex w-full items-center justify-center bg-paper ${minHeightClass}`}
      />
    </aside>
  );
}
