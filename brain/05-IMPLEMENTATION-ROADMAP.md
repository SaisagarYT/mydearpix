# 05 — Phased Implementation Roadmap & Go/No-Go Gates

> **Purpose:** Provide an unambiguous, step-by-step build sequence from empty repository to high-traffic, AdSense-compliant launch. Update [00-CURRENT-STATUS.md](./00-CURRENT-STATUS.md) after finishing each step.

---

## Phase 1: Project Initialization & Zero-Cost Infrastructure

### Tasks
1. **Scaffold Next.js Static App:**
   - Next.js (App Router, TypeScript, Tailwind CSS).
   - Configure `next.config.ts` with `output: 'export'`, `images: { unoptimized: true }`, and Webpack/Turbopack aliases excluding `sharp` and `onnxruntime-node` from client bundles.
2. **Configure `public/_headers` (AdSense-Safe!):**
   - Set `Cache-Control: public, max-age=31536000, immutable` on `/_next/static/*`.
   - Set `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.
   - **Verify:** ZERO `Cross-Origin-Embedder-Policy` headers anywhere in `_headers`.
3. **Configure Model Weight CDN (Cloudflare R2 + Fallback):**
   - Upload verified commercial-safe `.onnx` models (`Xenova/modnet` q8/fp16, `ISNet` q8, `BiRefNet_lite` fp16, `lama_512_int8` & `fp16`, compact tiled Real-ESRGAN ONNX) to Cloudflare R2 bucket.
   - Configure R2 CORS (`GET`, `HEAD`, `Access-Control-Allow-Origin: *`) and immutable cache headers.
   - Build `src/lib/model-cache.ts` to cache fetched `.onnx` blobs in browser `Cache API` / `IndexedDB` with chunked `ReadableStream` progress (`0% -> 100%`).

### Gate 1 (Before Phase 2)
- `npm run build` outputs a clean static `out/` directory with zero server runtime dependencies.
- Local model fetch test confirms `0% -> 100%` streaming progress and instant `0ms` network re-read on second load from browser cache.

---

## Phase 2: Core AI Workers & Mobile-Safe Editor Workspace

### Tasks
1. **Hardware Profiler (`src/lib/device-profile.ts`):**
   - Detect WebGPU adapter, `shader-f16`, `maxStorageBufferBindingSize`, mobile viewport, and safe max export megapixels.
   - Implement `device.lost` listener + automatic single-threaded WASM SIMD fallback.
2. **Worker 1 — Background Remover (`src/workers/bg-remove.worker.ts`):**
   - Support Portrait (`MODNet`), General/Product (`ISNet`), and opt-in Desktop Ultra (`BiRefNet_lite`).
   - Run segmentation in worker; transfer alpha mask to canvas; implement full-resolution alpha compositing, edge feathering, expand/contract, solid/blur backdrop, and manual Restore/Erase touch-up brush.
3. **Worker 2 — Magic Object Eraser (`src/workers/eraser.worker.ts`):**
   - Implement `EraserCanvas.tsx` with smooth mouse + mobile 1-finger paint / 2-finger pinch-zoom / offset fingertip loupe + multi-step Undo/Redo stack.
   - Implement **Smart Crop & Stitch** (`src/lib/image-utils.ts`): extract `512×512` context crop around mask -> run `LaMa` (`int8` on mobile/WASM, `fp16` on WebGPU) -> feather-blend only the painted region back into the full-res image.
4. **Worker 3 — Tiled Smart Upscaler (`src/workers/upscale.worker.ts`):**
   - Implement `128×128` (mobile) / `256×256` (desktop) overlapping tile slicer + stitcher so `2x` / `4x` upscaling never triggers mobile OOM crashes.
   - Add `BeforeAfterSlider.tsx` and mobile dimension guardrail.
5. **Unified Export & Memory Lifecycle:**
   - Support PNG (transparent), JPG (quality slider + target-KB estimator), WebP, and Passport `4×6` / `A4` 300 DPI print sheet generator.
   - Enforce sequential session disposal (`session.release()`) on mobile when switching tools.

### Gate 2 (Before Phase 3)
- Manual QA on real mobile hardware (or throttled mid-range Android + iOS Safari emulation): upload a `4000×3000` photo, remove background, erase an object, upscale `2x`, and export HD PNG with **zero tab crashes** and **zero main-thread UI freeze**.
- Verify Network tab during editing: **0 bytes** of user image data sent to any server.

---

## Phase 3: SEO Functional Spokes, Editorial Guides & Legal Compliance

### Tasks
1. **Build Hub-and-Spoke Functional Pages (`src/data/tools-registry.ts`):**
   - Launch Flagship `/` + 3 core tools + 12–16 genuinely distinct functional preset pages (Indian Passport, US Passport, E-commerce Product, Profile Pic, White BG, Blur BG, Remove Text, Unblur WhatsApp, Transparent PNG, Compress <100KB, Signature BG Remover, ID Resizer).
   - Ensure every route pre-configures real editor state AND renders 400–800 words of unique specs, steps, before/after samples, and `SoftwareApplication` + `FAQPage` JSON-LD.
2. **Write & Publish 10–15 Deep Editorial Guides (`/guides/*`):**
   - High-intent, human-edited tutorials covering passport rules, signature extraction for forms, product photography, privacy/WebGPU, and image enhancement.
3. **Mandatory Trust, Legal & CMP Setup:**
   - Build `/privacy`, `/terms`, `/about`, `/contact`, `/licenses`.
   - Integrate Google Consent Mode v2 + Google-certified CMP banner (`ConsentBanner.tsx`) without causing CLS.
4. **Core Web Vitals & Technical SEO Audit:**
   - Static `sitemap.xml`, `robots.txt`, canonical tags, OpenGraph/Twitter images.
   - Run Lighthouse across `/` and `/tools/*`: verify **LCP < 2.5s**, **INP < 200ms**, **CLS < 0.1**, initial JS < 150 KB.

### Gate 3 (Before Phase 4)
- Lighthouse Performance >= 95, SEO = 100, Accessibility >= 95 on desktop & mobile.
- All 5 legal/trust pages live, no broken links, no placeholder `"Coming Soon"` features.

---

## Phase 4: Deployment, Indexing, Traffic Seeding & AdSense

### Tasks
1. **Deploy to Cloudflare Pages + Custom Domain:**
   - Connect Git repo, verify `_headers` and `R2` CORS in production.
2. **Search Console & Indexation Tracking:**
   - Submit `sitemap.xml` to Google Search Console & Bing Webmaster Tools.
   - Wait 2–4 weeks until core tools + 10–15 guides are indexed cleanly.
3. **Viral Launch Seeding:**
   - Publish 5–10 short-form before/after demo videos (YouTube Shorts, Reels, X) + authentic engineering/privacy showcase posts on Reddit / Hacker News.
4. **Apply for Google AdSense:**
   - Verify all Gate 3 & AdSense prerequisites from [04-MONETIZATION-AND-ADSENSE-COMPLIANCE.md](./04-MONETIZATION-AND-ADSENSE-COMPLIANCE.md).
   - Once approved: deploy `/public/ads.txt`, configure Privacy & Messaging CMP, enable **only** layout-safe manual reserved-height `AdSlot` placements (disable intrusive Anchor/Vignette ads over the interactive canvas).

### Gate 4 (Before Phase 5)
- AdSense approved with zero layout/accidental-click warnings in Policy Center.
- GSC shows >85% indexation health (`Crawled - currently not indexed` < 15%).

---

## Phase 5: Controlled Scaling & Revenue Optimization

### Tasks
1. **Data-Driven Preset Expansion:** Expand high-converting preset pages only into verified search gaps while monitoring GSC indexation weekly.
2. **Careful Localization (`hreflang`):** Launch localized UI + guides (`hi`, `es`, `pt`) starting with top 5 highest-demand tools—fully translated UI, not machine-spun text.
3. **Monetization Upgrade:** At **5,000+ Tier-1 monthly sessions** (and 4+ months domain age), apply to **Journey by Mediavine** to lift RPM from baseline AdSense levels; evaluate optional non-intrusive Power/Batch features while keeping single-photo HD 100% free forever.
