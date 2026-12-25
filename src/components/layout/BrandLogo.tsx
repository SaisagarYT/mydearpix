import Image from "next/image";

interface BrandLogoProps {
  size?: "sm" | "md";
}

/**
 * Bespoke MyDearPIX brand lockup (iLovePDF-inspired 3-part composition):
 * Bold geometric Space Grotesk lettering matching the angular facets of the
 * symmetrical Deer/Stag emblem.
 */
export function BrandLogo({ size = "md" }: BrandLogoProps) {
  const isSmall = size === "sm";

  return (
    <span
      aria-label="MyDearPIX"
      style={{ fontFamily: "var(--font-logo), var(--font-jakarta), sans-serif" }}
      className={`inline-flex items-center leading-none select-none ${
        isSmall ? "gap-[3px]" : "gap-1"
      }`}
    >
      <span
        className={`font-bold tracking-[-0.04em] text-ink ${
          isSmall ? "text-[20px]" : "text-[24px]"
        }`}
      >
        My
      </span>
      <Image
        src="/mydeer-mark.svg"
        alt=""
        width={isSmall ? 28 : 34}
        height={isSmall ? 28 : 34}
        priority={!isSmall}
        className={`shrink-0 translate-y-[-0.5px] ${
          isSmall ? "h-[27px] w-[27px]" : "h-[34px] w-[34px]"
        }`}
      />
      <span
        className={`font-bold tracking-[-0.01em] text-signal ${
          isSmall ? "text-[20px]" : "text-[24px]"
        }`}
      >
        PIX
      </span>
    </span>
  );
}
