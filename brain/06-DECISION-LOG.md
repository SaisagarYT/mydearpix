# 06 — Architecture & Strategy Decision Log (ADRs)

> **Purpose:** Record critical decisions—especially pivots away from flawed initial assumptions—so future development sessions never accidentally re-introduce legal, AdSense, or SEO risks. **Append new ADRs at the bottom; never delete historical entries.**

---

### ADR-001: Replace `briaai/RMBG-1.4` and `@imgly/background-removal` with Commercially Permitted Models
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Initial brainstorming suggested `@imgly/background-removal` or `briaai/RMBG-1.4` assuming `RMBG-1.4` was Apache-2.0.
- **Finding:** `briaai/RMBG-1.4` is licensed under a custom non-commercial license (`bria-rmbg-1.4`), `RMBG-2.0` is `CC BY-NC 4.0`, and `@imgly/background-removal` is `AGPL-3.0`. Using them on an AdSense-monetized commercial website violates their licenses unless a paid commercial license is purchased or the entire app is open-sourced under AGPL-3.0.
- **Decision:** Use **MODNet (`Xenova/modnet`, Apache-2.0)** for fast portrait/passport removal, **ISNet (`isnet-general-use`, Apache-2.0)** for general/product objects, and **BiRefNet_lite (MIT)** as an opt-in desktop WebGPU high-precision mode. Include proper license attributions on `/licenses`.

---

### ADR-002: Do NOT Set Global COOP/COEP Headers (Avoid AdSense Blocking)
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Initial brainstorming recommended setting `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` globally in `public/_headers` to unlock `SharedArrayBuffer` multi-threaded WASM.
- **Finding:** Google AdSense and Google Publisher Tag (GPT) rely on nested third-party iframes and cross-origin ad tech scripts that do not reliably support COEP isolation—even `credentialless` can break ad rendering and cause blank ad slots.
- **Decision:** Omit global COOP/COEP headers completely. Use **WebGPU** (which does not require COOP/COEP) as the primary execution backend, and **single-threaded WASM + SIMD** inside a Web Worker as the universal fallback. This guarantees 100% AdSense compatibility while keeping UI responsiveness (`INP < 100ms`).

---

### ADR-003: Host `.onnx` Weights on Cloudflare R2 (Not Cloudflare Pages, jsDelivr, or HF-Only)
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Client-side models range from `~6.6 MB` (`MODNet q8`) to `~107 MB` (`LaMa fp16`).
- **Finding:** Cloudflare Pages enforces a **25 MiB per-file limit**. jsDelivr enforces a **20 MiB limit** on GitHub files. Hugging Face Hub enforces rolling 5-minute rate limits (`429 Too Many Requests`) under high anonymous browser traffic.
- **Decision:** Host the Next.js static site on **Cloudflare Pages** (unlimited bandwidth) and host `.onnx` weights on **Cloudflare R2** (10 GB free storage, 10M free Class B reads/mo, **$0 egress**) with `Cache-Control: immutable` + browser `Cache API` / `IndexedDB` caching. Keep Hugging Face Hub only as an optional fallback mirror.

---

### ADR-004: Tile-Based Upscaling & Crop-Stitch LaMa Inpainting for Mobile Stability
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Naive 4K ESRGAN upscaling (`esrgan-thick`) or passing full-res tensors into mobile WebGPU/WASM causes Out-Of-Memory (OOM) tab crashes because mobile `maxStorageBufferBindingSize` is often capped at 128–256 MB and total tab RAM is tightly bounded.
- **Decision:**
  1. Reject `esrgan-thick` in browsers; use compact Real-ESRGAN / `esrgan-slim` processed in **`128×128` / `256×256` overlapping tiles** with feather blending and a mobile canvas export cap (`4096×4096`).
  2. For `LaMa` (`512×512`), extract a `512×512` context crop around the user's painted mask and blend only the erased patch back into the original full-res image.
  3. Release inactive `InferenceSession` memory (`session.release()`) when switching tools on mobile devices.

---

### ADR-005: Launch 15–20 Functional Tool/Preset Pages + 10–15 Guides (Reject 500-Page Day-1 pSEO Blast)
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Initial brainstorming proposed generating 500+ programmatic SEO pages from a JSON keyword list on Day 1.
- **Finding:** Under Google's 2024–2026 Core & Spam updates, launching hundreds of near-identical keyword-swapped pages triggers **Scaled Content Abuse** demotions and `"Crawled - currently not indexed"`, while also causing Google AdSense **"Low Value Content"** rejections.
- **Decision:** Launch with 4 core tools + 12–16 genuinely differentiated functional preset pages (each with distinct canvas behavior, specs, and 400–800w documentation) + 10–15 deep `/guides` articles + 5 mandatory legal/trust pages. Expand further only after verifying >85% indexation health in GSC.

---

### ADR-006: Strict Ad Layout Isolation & Consent Mode v2 from Day 1
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Interactive canvas/brush apps frequently suffer AdSense "Encouraging Accidental Clicks" flags or the "Confirmed Click" two-tap penalty, and EEA/UK traffic requires Google Consent Mode v2.
- **Decision:** Enforce `>= 32px` separation between all interactive canvas/export controls and any `AdSlot`, place primary ad units cleanly below the tool workspace and inside `/guides` articles, disable intrusive Anchor/Vignette Auto Ads over canvas routes, hardcode `min-height` on all ad containers (`CLS < 0.1`), integrate a Google-certified TCF v2.2 CMP, and maintain truthful privacy wording separating local image processing from ad cookies.

---

### ADR-007: Strict 4-Color Print-Darkroom Design System & Local Sample Assets
- **Date:** 2026-12-25
- **Status:** Accepted
- **Context:** Generic AI/SaaS websites rely on neon gradients, glowing dark blobs, purple/indigo CTAs, and decorative emojis, which reduces user trust for a photography/ID utility. External image hotlinks also trigger `<canvas>` CORS tainting (`SecurityError`).
- **Decision:** Adopt a strict 4-color Swiss/print-darkroom system (`#F6F4EF` Archival Paper, `#FFFFFF` Studio White, `#141413` Darkroom Ink, `#D94420` Signal Vermilion) with `1px` architectural borders, zero gradients, and locally bundled optimized copies of verified Unsplash sample photos in `public/samples/`. See [07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md](./07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md).
