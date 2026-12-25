"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  EraserNavIcon,
  GuidesNavIcon,
  PassportNavIcon,
  RemoveBgNavIcon,
  UpscalerNavIcon,
} from "@/components/layout/NavIcons";

const NAV_LINKS = [
  { href: "/tools/background-remover", label: "Remove Background", icon: RemoveBgNavIcon },
  { href: "/tools/magic-object-eraser", label: "Magic Eraser", icon: EraserNavIcon },
  { href: "/tools/image-upscaler", label: "Upscaler", icon: UpscalerNavIcon },
  { href: "/tools/indian-passport-photo-maker", label: "Passport Photo", icon: PassportNavIcon },
  { href: "/guides", label: "Guides", icon: GuidesNavIcon },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-hairline bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          aria-label="MyDearPIX"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center no-underline transition-opacity hover:opacity-90"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Single-row desktop & tablet navigation (640px+) */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-4 text-[13px] font-medium text-ink-muted sm:flex md:gap-6 md:text-[14.5px]"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group inline-flex items-center gap-2 transition-colors hover:text-ink"
              >
                <Icon className="h-[18px] w-[18px] shrink-0 opacity-90 transition-transform duration-150 group-hover:scale-105 group-hover:opacity-100" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Clean mobile toggle (replaces second stacked navbar) */}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-hairline text-ink hover:border-ink sm:hidden"
        >
          {menuOpen ? (
            <X className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-hairline bg-surface px-4 py-3 sm:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-paper hover:text-ink"
                  >
                    <Icon className="h-[19px] w-[19px] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
