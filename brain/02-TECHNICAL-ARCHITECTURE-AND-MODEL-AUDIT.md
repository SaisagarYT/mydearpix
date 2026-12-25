# 02 — Technical Architecture, License Audit & Browser Constraints

> **Purpose:** Document verified technical truths about client-side AI models, commercial licenses, COOP/COEP vs. AdSense compatibility, CDN weight hosting, and mobile browser memory limits. **Do not override decisions here without logging an ADR in [06-DECISION-LOG.md](./06-DECISION-LOG.md).**

---

## 1. Commercial License Audit (CRITICAL — Read Before Installing Models)

Because ClearCut monetizes via **Google AdSense** (making it a commercial website), every model weight and npm package **must permit commercial deployment without forced AGPL source-disclosure or paid enterprise fees**.

| Library / Model | License | Commercial AdSense Safe? | Model Size | Verdict & Role in ClearCut |
| :--- | :--- | :--- | :--- | :--- |
| **`@imgly/background-removal`** | **AGPL-3.0** | ❌ **No** (unless entire app is AGPL-3.0 or commercial license bought) | ~40 MB | **REJECTED** |
| **`briaai/RMBG-1.4`** | **`bria-rmbg-1.4`** (Non-Commercial) | ❌ **No** (requires paid BRIA license for commercial use) | ~44–176 MB | **REJECTED** (Prior brainstorm error corrected) |
| **`briaai/RMBG-2.0`** | **`CC BY-NC 4.0`** | ❌ **No** (Non-Commercial only) | ~200+ MB | **REJECTED** |
| **`Xenova/modnet` (MODNet)** | **Apache-2.0** (code/weights MIT/BSD/Apache) | ✅ **Yes** | ~6.6 MB (q8) / ~13 MB (fp16) / ~26 MB (fp32) | **APPROVED — Default Portrait & Passport Mode** |
| **`ISNet` (`isnet-general-use` / ONNX)** | **Apache-2.0** | ✅ **Yes** | ~42–44 MB (int8/uint8) / ~84–88 MB (fp16) | **APPROVED — Default General & Product Mode** |
| **`U²-Net` (`u2net` / `u2netp`)** | **Apache-2.0** | ✅ **Yes** | ~4.7 MB (`u2netp`) / ~176 MB | **APPROVED — Ultra-light fallback option** |
| **`BiRefNet_lite` (`onnx-community`)** | **MIT** | ✅ **Yes** | ~98 MB (fp16) / ~224+ MB (fp32) | **APPROVED — Opt-in Desktop WebGPU "Ultra" Mode** |
| **`LaMa` ONNX (`lama_512_int8` / `fp16`)** | **Apache-2.0** | ✅ **Yes** | ~62 MB (`int8`) / ~107 MB (`fp16`) | **APPROVED — Magic Object Eraser** |
| **Compact Real-ESRGAN / `esrgan-slim`** | **MIT / BSD-3-Clause** | ✅ **Yes** (verify specific weight repo header) | ~5–17 MB | **APPROVED — Tiled Image Upscaler** |
| **`@upscalerjs/esrgan-thick`** | MIT | ⚠️ Safe legally, **fails technically on mobile** | ~15+ MB (heavy compute) | **REJECTED for mobile** (causes OOM/high latency) |
| **`@huggingface/transformers` (v4) & `onnxruntime-web`** | **Apache-2.0 / MIT** | ✅ **Yes** | Runtime JS/WASM (~2–10 MB cached) | **APPROVED — Core Inference Runtimes** |

> **Rule:** Keep a `THIRD_PARTY_LICENSES.md` / `/licenses` attribution notice in the deployed app retaining Apache-2.0, MIT, and BSD-3-Clause copyright notices as legally required.

---

## 2. The COOP / COEP vs. Google AdSense Conflict (Solved)

### The Trap
Standard guides tell developers to add `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`) to unlock `SharedArrayBuffer` for multi-threaded WASM (`numThreads > 1`).

**Why this breaks ClearCut:**
- Google AdSense & Google Publisher Tag (GPT) load complex nested third-party iframes, bidding pixels, and dynamic scripts that **do not consistently send `CORP`/`CORS` headers**.
- Even `COEP: credentialless` does **not** reliably prevent AdSense iframe blocking across nested navigations and cookie-dependent ad calls. Applying COEP globally causes blank ad slots and lost revenue!
- Furthermore, an `iframe` inside a non-COEP parent page **cannot** become `crossOriginIsolated` on its own.

### ClearCut's Solution: WebGPU + Single-Threaded WASM SIMD (No Global COEP)
1. **Do NOT apply COEP headers** (`Cross-Origin-Embedder-Policy`) on any page displaying Google AdSense.
2. **Primary Execution Engine: WebGPU (`device: 'webgpu'`)**
   - WebGPU runs directly on the user's GPU across Chrome, Edge, Safari (iOS/macOS 26+/modern Metal), and Firefox — and **does NOT require COOP/COEP or `SharedArrayBuffer`**.
3. **Fallback Engine: Single-Threaded WASM + SIMD (`numThreads: 1`, `simd: true`)**
   - On older devices lacking WebGPU, ONNX Runtime Web runs single-threaded WASM with SIMD inside a **dedicated Web Worker**.
   - Single-threaded WASM SIMD requires **zero COOP/COEP headers**, keeps the main UI thread responsive (`INP < 100ms`), and leaves **Google AdSense 100% intact**.
4. **Optional Future Optimization:** If analytics show significant traffic on slow legacy Android devices without WebGPU, we can offer an opt-in *"Turbo Multi-Thread Mode"* hosted on an **un-monetized** isolated worker domain/popup window (where AdSense is absent) rather than risking AdSense on main pages.

---

## 3. Zero-Cost Static Hosting & Model Weight Distribution

### Verified Platform Limits
| Provider | Free Tier Bandwidth / Storage | Hard File / Rate Limits | Role in ClearCut |
| :--- | :--- | :--- | :--- |
| **Cloudflare Pages** | **Unlimited bandwidth** & static requests; commercial use allowed | **25 MiB max per file**; 20,000 files/deploy; 500 builds/mo | Hosts the Next.js static export (`out/`), HTML/CSS/JS, guides, and SEO pages (**₹0**) |
| **jsDelivr CDN** | Free npm/GitHub CDN | **20 MiB max** per GitHub file; 150 MB npm package cap | **Cannot host 44–107 MB `.onnx` weights directly** |
| **Hugging Face Hub** | Free public model repos | Rolling 5-min rate limits on `/resolve/` -> **`429 Too Many Requests`** at high scale + occasional Xet/CORS issues | **Secondary/Fallback mirror only** (not primary production CDN at 1M+ visits) |
| **Cloudflare R2** | **10 GB/mo free storage**, **10M free Class B (`GetObject`) reads/mo**, **$0.00 egress forever** | Beyond 10M reads/mo: `$0.36` per 1M reads (still $0 egress!) | **PRIMARY AI Weight CDN** (`models.yourdomain.com`) with explicit CORS & immutable caching |

### How Model Caching Keeps R2 Requests Tiny
- Every `.onnx` file is served from R2 with:
  - `Access-Control-Allow-Origin: *`
  - `Cache-Control: public, max-age=31536000, immutable`
- Our worker also caches downloaded weights in the browser's **`Cache API` / `IndexedDB`** (`env.useBrowserCache = true` + custom `Cache` wrapper for `onnxruntime-web` `.onnx` blobs).
- **Result:** Repeat users and users switching between tools make **0 network requests** to R2. At 10M free `GetObject` calls/month, R2 stays **$0/month** even up to **several million unique monthly users**.

---

## 4. Mobile WebGPU / WASM Stability & Crash Prevention

Mobile browsers share system RAM with VRAM and enforce strict per-tab memory ceilings (~1 GB–1.5 GB) plus smaller WebGPU `maxStorageBufferBindingSize` limits (often **128 MB–256 MB** vs. 2–4 GB on desktop). Exceeding these kills the browser tab silently.

### Mandatory Defensive Rules in Every Worker
1. **Runtime Hardware Profiling (`src/lib/device-profile.ts`):**
   - Probe `navigator.gpu?.requestAdapter()`.
   - Inspect `adapter.limits.maxStorageBufferBindingSize` and `adapter.features.has('shader-f16')`.
   - Check `navigator.deviceMemory` (if available) and mobile UA/screen heuristics.
   - Classify device into `desktop-webgpu`, `mobile-webgpu`, or `wasm-simd`.
2. **Never Hold Multiple AI Sessions in Memory:**
   - Only load the model for the active tab (BG Remove *or* Eraser *or* Upscaler).
   - Call `await session.release()` (and dispose tensors) when switching tools on `mobile-webgpu` / `wasm-simd` devices, while keeping the weight *file* cached in `Cache API` / `IndexedDB` so reloading is instant from disk.
3. **Device-Lost Recovery:**
   - Attach `device.lost.then(...)` on WebGPU sessions. On `out-of-memory` or GPU driver reset, notify UI cleanly and auto-retry with smaller tile size or WASM fallback.
4. **Tiled Processing & Canvas Dimension Guardrails:**
   - **LaMa Inpainting (`512×512`):** Extract a `512×512` context crop around the user's painted mask, infer on the crop, and feather-blend back into the full-res original canvas. Never pass an un-cropped 4K image into LaMa.
   - **Upscaling (2x / 4x):** Slice input into `128×128` (mobile) or `256×256` (desktop) overlapping tiles (`16px`–`24px` overlap padding) and stitch with linear feathering. Cap final mobile export at `4096×4096` (~16 MP) to prevent Canvas memory crashes.
5. **Lazy On-Demand Model Loading:**
   - Never fetch `.onnx` files on page load! Only trigger worker initialization + weight download when the user uploads an image or clicks a sample demo.

---

## 5. Target Application Architecture

```text
clearcut/
├── brain/                              # Living Project Brain (.md knowledge & roadmap)
├── public/
│   ├── _headers                        # Security + Cache-Control (NO global COEP!)
│   ├── _redirects                      # Clean static redirects
│   ├── robots.txt
│   └── samples/                        # 3 tiny (<60KB WebP) sample images for 1-click demo
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Global font, CMP / Consent Mode v2, clean header/footer
│   │   ├── page.tsx                    # Main instant Photo Fixer + surrounding educational guide
│   │   ├── tools/[slug]/page.tsx       # 15-20 high-value functional tool & preset pages
│   │   ├── guides/                     # Editorial tutorials (10-15 articles for SEO & AdSense)
│   │   ├── privacy/page.tsx            # Local-processing vs AdSense cookie disclosure
│   │   ├── terms/page.tsx
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   └── licenses/page.tsx           # Open-source attributions (Apache-2.0, MIT, BSD)
│   ├── components/
│   │   ├── workspace/
│   │   │   ├── PhotoWorkspace.tsx      # Unified 3-in-1 studio shell
│   │   │   ├── DropZone.tsx            # Instant upload + paste + 3 demo samples + privacy badge
│   │   │   ├── EraserCanvas.tsx        # Multi-touch pinch/zoom + offset loupe + undo stack
│   │   │   ├── BeforeAfterSlider.tsx   # Hardware-accelerated split comparison
│   │   │   ├── ModelProgressBar.tsx    # 0%->100% download + MB + local cache status
│   │   │   └── ExportModal.tsx         # PNG / JPG / WebP + size estimator + Print Sheet
│   │   ├── monetization/
│   │   │   ├── AdSlot.tsx              # Fixed min-height CLS-safe wrapper with padding guardrails
│   │   │   └── ConsentBanner.tsx       # Google Consent Mode v2 integration hook
│   │   └── seo/
│   │       ├── ToolEditorialSection.tsx
│   │       └── JsonLdSchema.tsx        # SoftwareApplication + FAQPage + HowTo
│   ├── lib/
│   │   ├── device-profile.ts           # WebGPU limits, fp16 check, RAM tiering
│   │   ├── model-cache.ts              # Cache API / IndexedDB + R2 primary + HF fallback fetch
│   │   └── image-utils.ts              # Crop-stitch for LaMa, tiled upscaling, alpha compositing
│   ├── workers/
│   │   ├── bg-remove.worker.ts         # MODNet / ISNet / BiRefNet_lite
│   │   ├── eraser.worker.ts            # LaMa ONNX inpainting
│   │   └── upscale.worker.ts           # Tiled compact Real-ESRGAN / Upscaler
│   └── data/
│       ├── tools-registry.ts           # Strict curated tools/presets (not thin clones!)
│       └── guides-registry.ts          # Editorial guides metadata
├── next.config.ts                      # output: 'export', images: { unoptimized: true }
└── package.json
```
