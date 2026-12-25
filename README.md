# ClearCut — Project Brain & Execution Blueprint

> **Mission:** Build **ClearCut**, a 100% client-side, privacy-first, zero-watermark, zero-login AI photo fixer (Background Remover, Magic Object Eraser, Smart Upscaler, and Passport/Product Studio) designed to capture massive organic + viral traffic with near-zero server costs and sustainable, policy-compliant ad monetization.

---

## How This Project Brain Works

This repository's `brain/` directory is the **single source of truth** for strategy, architecture, compliance rules, and implementation status.

### Rules for Every Work Session (Human or AI Agent)
1. **Read First:** Before writing code or changing strategy, read [00-CURRENT-STATUS.md](./brain/00-CURRENT-STATUS.md) and [06-DECISION-LOG.md](./brain/06-DECISION-LOG.md) so rejected patterns (e.g., non-commercial models, global COEP headers, mass-cloned thin pSEO) are never re-introduced.
2. **Follow the Path:** Execute tasks strictly in phase order via [05-IMPLEMENTATION-ROADMAP.md](./brain/05-IMPLEMENTATION-ROADMAP.md), respecting every Go/No-Go gate.
3. **Update After Every Milestone:** Whenever a task finishes, a dependency changes, or a new architectural decision is made:
   - Update checkboxes and "Next Actionable Step" in [00-CURRENT-STATUS.md](./brain/00-CURRENT-STATUS.md).
   - Record any new technical/policy pivot as a dated ADR in [06-DECISION-LOG.md](./brain/06-DECISION-LOG.md).

---

## Brain Index

| Document | Purpose | When to Read / Update |
| :--- | :--- | :--- |
| [00-CURRENT-STATUS.md](./brain/00-CURRENT-STATUS.md) | Live phase, completed tasks, blockers, and next step | **Every session** (start & end) |
| [01-PRODUCT-AND-USER-REQUIREMENTS.md](./brain/01-PRODUCT-AND-USER-REQUIREMENTS.md) | User behavior analysis, MVP specs, UX budgets, mobile guardrails | When designing UI, features, or presets |
| [02-TECHNICAL-ARCHITECTURE-AND-MODEL-AUDIT.md](./brain/02-TECHNICAL-ARCHITECTURE-AND-MODEL-AUDIT.md) | Commercial license audit, WebGPU/WASM vs COEP/AdSense, R2 weight hosting, mobile OOM prevention | Before installing packages or writing workers |
| [03-SEO-AND-TRAFFIC-PROTECTION-STRATEGY.md](./brain/03-SEO-AND-TRAFFIC-PROTECTION-STRATEGY.md) | Scaled Content Abuse protection, Hub-and-Spoke pages, CWV, JSON-LD, viral distribution | Before creating routes, copy, or landing pages |
| [04-MONETIZATION-AND-ADSENSE-COMPLIANCE.md](./brain/04-MONETIZATION-AND-ADSENSE-COMPLIANCE.md) | AdSense approval rules, accidental click prevention, CMP / Consent Mode v2, Mediavine Journey roadmap | Before designing ad slots, legal pages, or CMP |
| [05-IMPLEMENTATION-ROADMAP.md](./brain/05-IMPLEMENTATION-ROADMAP.md) | Step-by-step build phases (Phase 0 to Phase 5) with Go/No-Go verification gates | During sprint planning and execution |
| [06-DECISION-LOG.md](./brain/06-DECISION-LOG.md) | Architectural Decision Records (ADRs) explaining critical pivots from initial ideas | Whenever making or revisiting a key choice |
| [07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md](./brain/07-BRAND-DESIGN-SYSTEM-AND-ASSETS.md) | Strict 4-color studio palette, anti-AI-slop rules, reference screenshots, & verified Unsplash photo manifest | Before styling UI or adding images to any page |

---

## Key Strategic Pivots Already Locked In (Summary)

Before writing a single line of code, deep research uncovered **5 critical traps** in naive client-side AI + AdSense plans:
1. **Model License Trap:** `briaai/RMBG-1.4` and `RMBG-2.0` are **non-commercial** (`bria-rmbg-1.4` / `CC BY-NC 4.0`) and `@imgly/background-removal` is `AGPL-3.0`. We use **MODNet (Apache-2.0)**, **ISNet (Apache-2.0)**, **BiRefNet_lite (MIT)**, **LaMa (Apache-2.0)**, and **compact tiled ESRGAN/Real-ESRGAN (MIT/BSD)** instead.
2. **COEP vs. AdSense Conflict:** Global `Cross-Origin-Embedder-Policy` headers break Google AdSense iframes. We use **WebGPU + Single-Threaded WASM SIMD** (zero COEP needed) instead of global `SharedArrayBuffer` headers.
3. **CDN Weight Hosting Limits:** Cloudflare Pages caps files at 25 MiB, jsDelivr caps GitHub files at 20 MiB, and anonymous Hugging Face Hub `/resolve/` hits 429 rate limits at high traffic. We distribute `.onnx` weights via **Cloudflare R2** (10 GB free, 10M free Class B reads/mo, $0 egress) + **Browser Cache API / IndexedDB**.
4. **Scaled Content Abuse Trap:** Launching 500+ thin JSON-cloned pSEO pages on Day 1 triggers Google demotions and AdSense "Low Value Content" rejections. We launch **15–20 genuinely distinct functional tools/presets + 10–15 deep guides** first, and scale only when GSC indexation stays healthy.
5. **AdSense Accidental Clicks & Confirmed Click Penalty:** Placing ads near canvas brushes, upload zones, or download buttons causes accidental taps and triggers Google's 2-click penalty. We enforce strict ad spacing, fixed-height containers (`CLS < 0.1`), and **Consent Mode v2 (TCF v2.2 CMP)** from launch.
