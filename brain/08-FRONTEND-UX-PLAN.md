# 08 — Page-by-Page Frontend UI/UX Plan

> **Purpose:** Guide systematic, comfort-first UI/UX refinement across every page of ClearCut without breaking our strict 4-color Print-Darkroom system (`#F6F4EF` paper, `#FFFFFF` surface, `#141413` ink, `#D94420` signal).

---

## Rollout Tracker

- [x] **Page 1 — Home & Shared Studio Workspace (`/`, `PhotoWorkspace.tsx`):**
  - Calm editorial hero + 3-fact minimal trust strip (`No Sign-Up / No Watermarks / Private Browser AI`).
  - Dropzone empty state with 4 visual sample cards (`Studio Portrait · Remove BG`, `Product Sneaker · Product Cutout`, `Beach Crowd · Erase Crowd`, `Analog Camera · 2× Sharpen`) that auto-route into their matching tool.
  - Active editing **Desktop 2-Column Split** (`1fr` uncluttered visual stage + `320px` sticky Right Control Rail) so backdrop swatches, sliders, export format pills (`PNG | JPG | WebP`), and `Download HD` stay visible without scrolling.
  - 3-Step Visual Workflow Strip (`01 / 02 / 03`) + Filterable Presets (`Featured 6`, `Backgrounds & Studio`, `Cleanup & Upscale`, `Passports & Forms`) with zero orphan grid rows.
- [x] **Page 2 — Tool Preset Pages (`/tools/[slug]`):**
  - Clean breadcrumb navigation (`Home / Presets / <Tool>`) + `BreadcrumbList` JSON-LD.
  - Compact preset badge banner (`35×45mm`, `2×2 in`, `<100KB`) and natural `"Step-by-Step Workflow"` heading + matching Field Guide callout.
  - Pinterest-inspired matte studio tray (`Fit / 100% / Hold Original`), labeled backdrop swatches (`Alpha / White / Blue / Blur / Pick`), live export byte estimate, and `Upscaler -> Remove BG` state-continuity fix.
- [x] **Page 3 — Guides Hub & Article Reader (`/guides`, `/guides/[slug]`):**
  - Category filter tabs on `/guides` (`All`, plus all guide categories with counts) and tactile `16:10` preview cards.
  - Comfortable `65ch` reading measure, section jump links (`In this guide`), Signal Vermilion tool CTA card, and `More guides` strip.
- [x] **Mobile Header Navigation (`layout.tsx`):**
  - Scrollable mobile navigation strip so `Passport` and `Guides` are 1-tap accessible on `< 640px` phones, plus `metadataBase` / OpenGraph / Twitter metadata.
