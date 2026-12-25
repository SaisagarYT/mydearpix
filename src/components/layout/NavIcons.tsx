/**
 * Monochrome geometric faceted icons for ClearCut navigation links.
 * Shares the same bold angular polygon DNA as the Fox brand emblem,
 * strictly in black and white (#141413 ink, #FFFFFF paper, neutral facet steps).
 */

interface NavIconProps {
  className?: string;
}

export function RemoveBgNavIcon({ className = "h-4 w-4" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Crisp faceted outer shield/frame */}
      <polygon points="3,3 21,3 21,21 3,21" fill="#141413" />
      {/* Cutout background split */}
      <polygon points="5,5 12,5 12,19 5,19" fill="#FFFFFF" />
      <polygon points="12,5 19,5 19,19 12,19" fill="#2B2A28" />
      {/* Geometric faceted head */}
      <polygon points="12,6.5 9.2,8.5 12,11.5" fill="#141413" />
      <polygon points="12,6.5 14.8,8.5 12,11.5" fill="#FFFFFF" />
      {/* Geometric faceted shoulders */}
      <polygon points="12,12 7.2,14.2 6.5,19 12,19" fill="#141413" />
      <polygon points="12,12 16.8,14.2 17.5,19 12,19" fill="#FFFFFF" />
      {/* Subtle diagonal cut edge accent */}
      <polygon points="12,5 12.6,5 12.6,19 12,19" fill="#141413" opacity="0.25" />
    </svg>
  );
}

export function EraserNavIcon({ className = "h-4 w-4" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Clean baseline sweep */}
      <polygon points="3,18.5 21,18.5 21,20.5 3,20.5" fill="#141413" />
      {/* Bold angled faceted eraser silhouette */}
      <polygon points="13.5,3 21,10.5 12.5,19 5,19 2.5,16.5" fill="#141413" />
      {/* Top sunlit white facet */}
      <polygon points="13.5,5.2 18.8,10.5 14.2,15.1 8.9,9.8" fill="#FFFFFF" />
      {/* Lower shaded bevel facet */}
      <polygon points="8.9,9.8 14.2,15.1 11.7,17.6 5.9,17.6 4.7,16.4" fill="#3A3835" />
      {/* Bright inner highlight edge */}
      <polygon points="5.9,17.6 11.7,17.6 10.6,15.2 6.2,15.2" fill="#E5E5E5" />
    </svg>
  );
}

export function UpscalerNavIcon({ className = "h-4 w-4" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Bold diamond/crystal frame */}
      <polygon points="12,2 22,12 12,22 2,12" fill="#141413" />
      {/* Outer faceted quadrants */}
      <polygon points="12,4.4 19.6,12 12,12" fill="#FFFFFF" />
      <polygon points="12,4.4 4.4,12 12,12" fill="#3A3835" />
      <polygon points="4.4,12 12,19.6 12,12" fill="#E5E5E5" />
      <polygon points="19.6,12 12,19.6 12,12" fill="#141413" />
      {/* Center crisp upward expand arrow */}
      <polygon points="12,7.2 15.8,11.6 13.4,11.6 13.4,16 10.6,16 10.6,11.6 8.2,11.6" fill="#141413" />
      <polygon points="12,7.2 15.8,11.6 12,11.6" fill="#FFFFFF" />
    </svg>
  );
}

export function PassportNavIcon({ className = "h-4 w-4" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Crisp vertical ID card crest */}
      <polygon points="4,2 20,2 20,22 4,22" fill="#141413" />
      {/* Inner split white portrait field */}
      <polygon points="6,4 18,4 18,16 6,16" fill="#FFFFFF" />
      {/* Subtle shaded right portrait facet */}
      <polygon points="12,4 18,4 18,16 12,16" fill="#E6E6E6" />
      {/* Angular head */}
      <polygon points="12,5.6 9.5,7.6 10.2,10.8 12,11.6" fill="#141413" />
      <polygon points="12,5.6 14.5,7.6 13.8,10.8 12,11.6" fill="#2E2D2B" />
      {/* Angular shoulders */}
      <polygon points="7.5,16 8.5,13 12,12 12,16" fill="#141413" />
      <polygon points="16.5,16 15.5,13 12,12 12,16" fill="#3A3835" />
      {/* Bottom stamp bar */}
      <polygon points="6,18 18,18 18,20 6,20" fill="#FFFFFF" />
      <polygon points="6,18 12,18 12,20 6,20" fill="#DCDCDC" />
    </svg>
  );
}

export function GuidesNavIcon({ className = "h-4 w-4" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Bold symmetrical open book crest */}
      <polygon points="2,5 12,7 22,5 22,19 12,21 2,19" fill="#141413" />
      {/* Left faceted page */}
      <polygon points="4,7.2 11.2,8.6 11.2,18.6 4,17.2" fill="#FFFFFF" />
      {/* Right faceted page */}
      <polygon points="20,7.2 12.8,8.6 12.8,18.6 20,17.2" fill="#E5E5E5" />
      {/* Crisp ink text lines */}
      <polygon points="5.6,10.2 9.8,11 9.8,12.2 5.6,11.4" fill="#141413" />
      <polygon points="5.6,13.2 9.8,14 9.8,15.2 5.6,14.4" fill="#3A3835" />
      <polygon points="14.2,11 18.4,10.2 18.4,11.4 14.2,12.2" fill="#141413" />
      <polygon points="14.2,14 18.4,13.2 18.4,14.4 14.2,15.2" fill="#3A3835" />
    </svg>
  );
}
