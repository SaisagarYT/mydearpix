# 00 — Current Status & Living Tracker

> **Last Updated:** 2026-12-25  
> **Current Phase:** Phase 3 Complete (Local App Built & Branded as **MyDearPIX**) — Preparing Phase 4 Launch  
> **Overall Health:** Green (`35/35` Static Pages, 0 Lint/TS Errors)

---

## Current Milestone Checklist

### Phase 0: Strategy, Architecture & Brain (Complete)
- [x] Deep research on user behavior & Tier-1 visual fixer demand
- [x] Audit open-source AI model licenses for commercial AdSense legality
- [x] Audit COOP/COEP vs. Google AdSense compatibility
- [x] Audit Cloudflare Pages / R2 / jsDelivr / Hugging Face limits
- [x] Audit Google Core/Spam Update rules (Scaled Content Abuse protection)
- [x] Audit Google AdSense approval, layout safety, Consent Mode v2, and DPDP/GDPR
- [x] Define strict 4-color studio design system, inspect real UI references, & curate verified Unsplash sample photography ([07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md](./07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md))
- [x] Create living `brain/` documentation system

### Phase 1: Project Initialization & Zero-Cost Infra (Local Infra Complete)
- [x] Initialize Next.js (App Router, TypeScript, Tailwind CSS, `output: 'export'`)
- [x] Configure `next.config.ts` (exclude `sharp` / `onnxruntime-node` from browser bundle)
- [x] Configure safe `public/_headers` (Cache-Control + security headers **WITHOUT** global COEP)
- [x] Download 8 verified Unsplash sample photos locally into `public/samples/`
- [ ] Set up Cloudflare R2 bucket (`OD-02`) for production `.onnx` weights (dev falls back to Hugging Face automatically)
- [ ] Verify domain name selection (`OD-01`) & Cloudflare Pages git deployment

### Phase 2: Core AI Workers & Mobile-Safe Canvas (E2E Verified in Browser)
- [x] Build shared Model Loader & Cache Manager (`Cache API` / progress callback `0% -> 100%`)
- [x] Build WebGPU capability detector + WASM SIMD fallback (`src/lib/device-profile.ts`)
- [x] Implement Background Remover Worker (`Xenova/modnet` & `ISNet-ONNX` + runtime WebGPU-to-WASM fallback; E2E verified)
- [x] Implement Magic Object Eraser Worker (`LaMa` ONNX `[1, 4, 512, 512]` + Crop-and-Stitch + `EraserCanvas`; E2E verified)
- [x] Implement Tiled Upscaler Worker (overlapping `128px`/`256px` tile slicer + sharpening; E2E 2× verified)
- [x] Build unified 4-color Editor Workspace (`PhotoWorkspace.tsx`, `BeforeAfterSlider.tsx`, Exact-KB compressor E2E `<100KB` verified, 4×6 Print Sheet)

### Phase 3: SEO Architecture, Editorial Guides & Legal Compliance (Content Expanded to 35 Static Routes)
- [x] Build 14 functional preset pages in `/tools/[slug]` + `sitemap.ts` + `JsonLdSchema`
- [x] Publish 10 editorial guides in `/guides/[slug]`
- [x] Publish mandatory legal & trust pages (`/privacy`, `/terms`, `/about`, `/contact`, `/licenses`)
- [x] Rebrand site to **MyDearPIX** with custom geometric **Deer/Stag** emblem (`mydeer-mark.svg`, `icon.svg`), Space Grotesk `BrandLogo`, and custom monochrome navbar icons (`NavIcons.tsx`)
- [x] Upgrade **Page 3** (`/guides` category filters & `/guides/[slug]` 65ch reader with jump links) and clean internal jargon across all 14 tool pages & homepage
- [x] Fix Upscaler (no auto-run, non-compounding `0.5× / 1× / 2× / 4×` from `baseBitmapRef`, Stop/Cancel button, dimension readout)
- [ ] Integrate Google-certified CMP (Consent Mode v2 / TCF v2.2) when AdSense account is created
- [ ] Run Lighthouse CWV audit on deployed Cloudflare Pages URL & test on real physical Android/iOS devices

### Phase 4: Launch, Traffic Seeding & AdSense Readiness
- [ ] Submit sitemap to Google Search Console & Bing Webmaster Tools
- [ ] Verify indexation health (<15% "Crawled - currently not indexed")
- [ ] Seed viral before/after demos (YouTube Shorts, Instagram Reels, X, Reddit)
- [ ] Apply for Google AdSense once 10–15 guides + all core tools are indexed & live
- [ ] Configure `ads.txt` and manual reserved-height ad slots (zero overlap with canvas/buttons)

---

## Active Blockers & Open Decisions

| ID | Topic | Status | Decision Needed |
| :--- | :--- | :--- | :--- |
| **OD-01** | Brand & Domain Name | Decided (`MyDearPIX`) | Register `mydearpix.com` and attach to Cloudflare Pages |
| **OD-02** | Cloudflare R2 Bucket | Open | Create Cloudflare account + R2 bucket with custom CDN subdomain (e.g., `models.yourdomain.com`) |
| **OD-03** | Default Background Model | Decided (Needs Benchmark) | Ship `MODNet` (~6.6 MB q8) for Portraits/Passports and `ISNet` (~44 MB q8) for General Objects; benchmark speed/accuracy on mid-range Android |

---

## Next Actionable Step

1. Confirm domain & Cloudflare R2 readiness.
2. Execute **Phase 1, Step 1**: Scaffold the Next.js static-export project in this workspace following [05-IMPLEMENTATION-ROADMAP.md](./05-IMPLEMENTATION-ROADMAP.md).
3. Update this file's checkboxes as each item completes.
