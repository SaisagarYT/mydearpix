# 01 — Product & User Requirements Analysis

> **Purpose:** Define what users actually need when they land on ClearCut, why they stay or bounce, and the exact functional and UX constraints required to win against paid incumbents (Remove.bg, Cleanup.pictures, Picsart, Topaz/Remini).

---

## 1. Real User Psychology & Traffic Behavior

Users searching Tier-1 visual fixer queries share **four non-negotiable behavioral traits**:

1. **High-Urgency "Stuck Right Now" Intent:**
   - Nobody browses a photo tool for fun. They are filling a passport/exam form due in 10 minutes, listing a product on Shopify/Meesho/Amazon, posting a vacation photo ruined by a photobomber, or trying to fix a blurry WhatsApp forward.
   - **Implication:** Time-to-First-Interaction must be **< 2 seconds**. Zero onboarding tours, zero account walls, zero modal popups blocking the dropzone.

2. **Paywall & Watermark Fatigue:**
   - Top competitors hook users with a fast preview, then lock Full-HD download behind a subscription (`₹500–₹1,500/mo`), credit limits (1 free HD image), or a corner watermark.
   - **Implication:** ClearCut's core promise is **100% Free, Full-Resolution, Zero-Watermark, Unlimited Downloads**. Breaking this promise on single-image downloads destroys our entire competitive moat and word-of-mouth virality.

3. **Privacy Anxiety:**
   - Passport photos, Aadhaar/PAN/ID photos, family portraits, and unreleased product prototypes feel risky to upload to unknown websites.
   - **Implication:** Make **"100% Private — Runs Locally in Your Browser (Zero Server Uploads)"** a prominent, verifiable trust badge right beside the upload box (and verifiable in the Network tab—no image bytes leave the browser).

4. **Mobile-First Reality (65%–80% of Global Traffic):**
   - Most Tier-1 visual searchers—especially from India, SEA, LATAM, and social traffic (Reels/Shorts)—arrive on **mid-range Android smartphones (4–6 GB RAM)** or **iPhones (Safari)**.
   - **Implication:** Desktop-only ergonomics (tiny brush sliders, hover-dependent tooltips, 300 MB model downloads on 4G, 4K memory spikes) will crash mobile tabs and cause instant bounce-backs, hurting both SEO dwell time and ad viewability.

---

## 2. Core Feature Suite (3-in-1 Single-Tab Workflow)

Combining the top three photo fixes in **one persistent workspace** keeps users on-site for **60–180 seconds** (boosting Google engagement signals and ad viewability) without reloading:

### Feature A: AI Background Remover & Backdrop Studio
- **Inputs:** Drag-and-drop, file picker, clipboard paste (`Ctrl+V` / mobile paste), or sample demo images (for users who want to test in 1 click before uploading their own).
- **Model Modes (Smart Auto-Routing + Manual Toggle):**
  - **Portrait / Passport Mode (`MODNet`, ~6.6 MB–13 MB):** Instant (~0.5–1.5s), clean hair/shoulder matting, ideal for people/IDs.
  - **General / Product Mode (`ISNet`, ~44 MB q8):** Sharp cutout for objects, e-commerce items, logos, pets, vehicles.
  - **Ultra Precision Mode (Opt-in Desktop/WebGPU, `BiRefNet_lite`, ~98 MB fp16):** For complex hair, fur, or translucent edges—never downloaded automatically on mobile connections.
- **Post-Removal Built-In Studio (Zero External App Needed):**
  - Transparent PNG export (full original resolution via alpha-mask upscaling/feathering).
  - Solid color presets (`#FFFFFF`, `#000000`, `#EBF3FF` passport blue, custom color picker).
  - Background blur (portrait DSLR bokeh effect using the inverse segmentation mask).
  - Edge refinement controls: **Edge Feather (0–10px)**, **Mask Expand/Contract (-5 to +5px)**, and a manual **Restore / Erase Brush** for edge touch-ups.

### Feature B: Magic Object & Watermark Eraser (Inpainting)
- **Workflow:** Upload or continue directly from the Background Remover canvas -> Paint over unwanted person, text, blemish, wire, or timestamp -> Click **Erase** (or auto-run on brush-up toggle).
- **Engine:** `LaMa` ONNX (`lama_512_int8.onnx` ~62 MB on mobile/WASM; `lama_512_fp16.onnx` ~107 MB on desktop WebGPU).
- **Critical UX Details:**
  - **Smart Crop & Stitch (Crucial for Quality!):** Since LaMa runs at fixed `512×512`, running a `4000×3000` photo through a full-image `512×512` downscale destroys detail. Instead, automatically compute the **bounding box around the user's brush mask + generous context padding**, extract a `512×512` crop around that region (or downscale only that region), run LaMa, and **feather-blend only the masked patch back onto the full-resolution original image**! This preserves 100% original resolution outside the erased area!
  - **Mobile Touch Ergonomics:** Support 1-finger paint + 2-finger pinch-zoom/pan, adjustable brush size, live **zoom loupe** offset above the fingertip (so the user's finger doesn't hide what they are painting), and multi-step **Undo / Redo** stack.

### Feature C: Smart Image Upscaler & Enhancer (2x / 4x)
- **Workflow:** One-click `2x HD` (default, fast & mobile-safe) or `4x Ultra` (with resolution guardrail).
- **Engine:** Compact ESRGAN / Real-ESRGAN ONNX or UpscalerJS `esrgan-slim` using **tile-based processing** (`128×128` or `256×256` tiles with `16–32px` overlap padding and linear feathering).
- **Mobile-Safe Output Cap:**
  - Cap max output dimensions safely based on device capability (e.g., max `4096×4096` / ~16 MP on mobile to prevent HTML5 Canvas & browser OOM crashes; up to `8192px` on high-VRAM desktop WebGPU).
  - Show exact before/after pixel dimensions (e.g., `640×480` → `2560×1920`) and interactive **Before/After Split Slider**.

### Feature D: High-Intent Functional Presets (Not Thin Clones!)
Each specialized tool route must provide **real interactive presets**, not just a title swap:
1. **Passport / Visa / Exam Photo Maker:** Exact country aspect ratios (`India 35×45mm`, `US 2×2 in`, `Schengen 35×45mm`, `PAN/SSC`), auto-face centering guide, white/light-blue background, and **Print Sheet Generator** (lays out 4, 6, or 8 copies on a `4×6 inch` or `A4` printable sheet at 300 DPI).
2. **E-Commerce Product Cutout Studio:** `1:1` (Amazon/Shopify/Meesho), `4:5` (Instagram), `16:9` presets, pure `#FFFFFF` background, optional subtle soft drop-shadow, and margin padding slider (e.g., 85% product fill).
3. **WhatsApp / Old Photo Fixer:** Combined pipeline preset (1x denoise/sharpen + 2x/4x tiled upscale) tailored for compressed social media images.

---

## 3. Non-Negotiable UX & Performance Budgets

| Metric | Target | Why It Matters |
| :--- | :--- | :--- |
| **Initial Page Load (JS + CSS)** | **< 150 KB gzipped** | Instant render on 4G; zero AI model bytes fetched until user interacts |
| **LCP (Largest Contentful Paint)** | **< 1.8s** (Max < 2.5s) | Core Web Vital ranking factor + stops bounce before upload |
| **INP (Interaction to Next Paint)** | **< 100ms** (Max < 200ms) | All AI inference & heavy canvas tiling runs inside Web Workers |
| **CLS (Cumulative Layout Shift)** | **< 0.05** (Max < 0.1) | Fixed-height ad slots & skeleton loaders prevent accidental clicks |
| **First-Time Model Download UX** | Transparent 0%→100% bar + MB indicator + *"Cached locally for instant future edits"* | Prevents users from thinking the page froze during the 3–8s initial model fetch |
| **Repeat-Run Speed** | **< 1.5s** (WebGPU) / **< 4s** (WASM) | Cached in Browser `Cache API` / IndexedDB; zero network re-download |
| **Export Formats** | PNG (lossless/transparent), JPG (quality slider 70–100%), WebP | Covers both transparent cutouts and `< 200KB` form upload limits! |

---

## 4. Accessibility & Error Recovery Requirements

- **Sample Photos on Landing:** Include 3 lightweight sample thumbnails (Portrait, Product, Cluttered Street) so users can test every tool in 1 click without searching their camera roll.
- **File Size / Resolution Guardrails:** If a user uploads a 24 MP DSLR photo (`6000×4000`) on a 4 GB mobile device, clearly show *"Optimizing preview for mobile memory — exporting at safe max resolution"* instead of letting iOS/Android silently kill the tab.
- **Graceful Fallback:** If WebGPU adapter fails or `device.lost` fires, automatically fall back to single-threaded WASM SIMD and notify the user calmly without losing their uploaded image or brush mask.
