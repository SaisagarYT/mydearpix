# 07 — Brand Design System, Anti-AI-Slop Rules & Image Asset Manifest

> **Purpose:** Define ClearCut's unmistakable visual identity—crafted like a real independent photography & print darkroom studio—using a strict 4-color palette, Swiss-grid editorial discipline, and verified royalty-free photography for every page.

---

## 1. Visual Reference Audit (Real Inspected Screenshots)

Captured and inspected live in BrowserOS neo (saved in `brain/assets/references/`):

| Reference | File | What Works (Adopt) | What to Avoid (Reject) |
| :--- | :--- | :--- | :--- |
| **Cleanup.pictures** | [ref-cleanup-pictures.jpg](./assets/references/ref-cleanup-pictures.jpg) | Stark off-white canvas, crisp ink typography, direct hero before/after image, giant uncluttered dashed dropzone, 1-click sample thumbnails directly below | Harsh `#CCFF00` highlighter neon |
| **Photoroom** | [ref-photoroom.jpg](./assets/references/ref-photoroom.jpg) | Subtle checkerboard inside dropzone, real half-and-half product cutouts (sneaker & earrings) showing instant visual proof | Generic SaaS purple/indigo CTA (`#5B3DF5`) |
| **Squoosh** | [ref-squoosh.jpg](./assets/references/ref-squoosh.jpg) | Zero-chrome instant upload, circular sample demos right at the bottom | Playful pink/blue SVG blobs (feels dated) |
| **Halide** | [ref-halide.jpg](./assets/references/ref-halide.jpg) | Tactile camera-hardware typography, precision metering look, zero gradients | Heavy dark-only marketing hero (not ideal for editorial SEO + AdSense reading comfort) |

---

## 2. ClearCut's Strict 4-Color Palette (No Random Colors, No Gradients)

ClearCut uses **one disciplined 4-color system** across every page, tool, and guide—inspired by archival photography contact sheets and mechanical camera markings:

| Token | Name | Hex | Role & Strict Usage Rules |
| :--- | :--- | :--- | :--- |
| `--bg-paper` | **Archival Paper** | `#F6F4EF` | Global page background. Warm matte paper feel; eliminates sterile white glare and generic dark-mode AI tropes. |
| `--bg-surface` | **Studio White** | `#FFFFFF` | Tool workspace card, guide article cards, and `1px` framed content blocks. |
| `--ink-primary` | **Darkroom Ink** | `#141413` | All primary headlines, body copy, navigation, secondary buttons, and crisp `1px` borders (muted border: `#E2DFD7`; secondary text: `#5C5A54` derived from ink). |
| `--accent-signal` | **Signal Vermilion** | `#D94420` | **The ONLY brand accent.** Reserved strictly for primary actions (`Upload Photo`, `Download HD`, active brush/tool state, and the before/after slider line). Hover state: `#BF3818`. |

*(Exception strictly inside image preview canvases: subtle neutral checkerboard `#ECEAE4` / `#F6F4EF` to indicate PNG alpha transparency.)*

### Strictly Banned "AI-Slop" Visual Patterns
- ❌ **Zero gradients** (no linear/radial hero gradients, no text gradients, no button gradients).
- ❌ **Zero glowing orbs, blurry blobs, or neon dark-mode SaaS cards.**
- ❌ **Zero emojis in UI headers, feature badges, or buttons** (use crisp `1.5px` stroke geometric icons only).
- ❌ **Zero inflated marketing bento grids** with fake metrics or "✨ Powered by Next-Gen AI" pill tags.
- ✅ **Architectural crispness:** Sharp `4px`–`6px` border radii, `1px solid #E2DFD7` structural borders, generous whitespace, and real photography doing the talking.

---

## 3. Typography & Telemetry Rules

- **Display & UI Sans:** `Plus Jakarta Sans` (or `Instrument Sans`) — tight `-0.025em` letter-spacing on `<h1>` / `<h2>`, normal tracking on body (`16px`–`17px`, `line-height: 1.6`).
- **Technical Metadata Mono:** `JetBrains Mono` — used strictly for real camera/file readouts (`35×45 MM`, `1920×1080 PX`, `2.4 MB → 142 KB`, `LOCAL WEBGPU`). Never used decoratively.

---

## 4. Curated Sample & Page Image Manifest (Verified Unsplash Assets)

All candidate photos were visually inspected in [sample-photos-contact-sheet.jpg](./assets/references/sample-photos-contact-sheet.jpg). Under the Unsplash License, they are free for commercial use with zero watermarks.

**Technical Requirement:** Download and optimize local copies (max `1200px` wide WebP/JPG, `< 120 KB` each) into `public/samples/` during Phase 1 so:
1. `<canvas>` `getImageData()` never throws a CORS `SecurityError`.
2. Sample demos load in `< 50ms` from Cloudflare Pages edge without external hotlink failures.

| ID | Local Path (Target) | Verified Unsplash Source | Assigned Pages / Tools |
| :--- | :--- | :--- | :--- |
| **`sample-portrait`** | `/samples/portrait.jpg` | `photo-1580489944761-15a19d654956` (clean front-facing portrait, neutral studio backdrop) | Home `/`, `/tools/background-remover`, `/tools/indian-passport-photo-maker`, `/tools/us-visa-passport-photo`, `/tools/profile-picture-maker` |
| **`sample-editorial-face`** | `/samples/editorial-portrait.jpg` | `photo-1531746020798-e6953c6e8e04` (warm studio portrait) | `/tools/blur-photo-background`, `/tools/white-background-photo`, Hair-edge matting showcase |
| **`sample-product-sneaker`** | `/samples/product-sneaker.jpg` | `photo-1560769629-975ec94e6a86` (orange/white/teal sneaker on white plinth) | Home `/`, `/tools/ecommerce-product-cutout`, `/tools/photo-to-transparent-png`, `/tools/white-background-photo` |
| **`sample-product-ceramic`** | `/samples/product-ceramic.jpg` | `photo-1565193565395-1921e04e809a` (matte minimal ceramic bottles) | `/tools/ecommerce-product-cutout` secondary demo + `/guides` e-commerce guide |
| **`sample-erase-beach`** | `/samples/erase-beach.jpg` | `photo-1630247633733-19cb9d498ffb` (beach with tourists & umbrellas) | Home `/`, `/tools/magic-object-eraser` (primary photobomber removal demo) |
| **`sample-erase-street`** | `/samples/erase-street.jpg` | `photo-1587608121153-8592f39e69ef` (busy street scene) | `/tools/magic-object-eraser`, `/tools/remove-text-from-image` |
| **`sample-upscale-camera`** | `/samples/upscale-camera.jpg` | `photo-1508185644026-3759baed1f69` (Canon AE-1 analog camera closeup) | Home `/`, `/tools/image-upscaler`, `/tools/unblur-whatsapp-photo`, `/about` hero visual |
| **`sample-signature-paper`** | `/samples/signature-paper.jpg` | `photo-1450101499163-c8848c66ca85` (hand signing document paper) | `/tools/signature-background-remover`, `/tools/compress-photo-under-100kb`, `/guides` exam/form guide |

---

## 5. Brand Mark & App Icon

- **Emblem:** Symmetrical, flat-faceted geometric Fox crest built strictly in ClearCut's 4-color system (`#D94420` / `#EC643E` / `#B83314` facets, `#141413` Darkroom Ink outline/eyes/nose, `#FFFFFF` / `#F2EFE8` cheeks).
- **Files:** `public/clearcut-mark.svg` (header & footer brand lockup) and `src/app/icon.svg` (browser favicon; default `src/app/favicon.ico` removed).
- **Preview Reference:** [clearcut-fox-preview.jpg](./assets/references/clearcut-fox-preview.jpg)

> **Before/After Previews on Landing & Tool Pages:** During Phase 2, once our real `MODNet`, `ISNet`, `LaMa`, and `Real-ESRGAN` workers run cleanly, generate **actual processed Before/After WebP pairs** from these exact samples so every visual comparison on the website is 100% real output from our own models—never faked!
