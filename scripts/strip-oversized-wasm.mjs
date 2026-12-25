import fs from "node:fs";
import path from "node:path";

/**
 * Cloudflare Pages enforces a 25 MiB per-file limit on static assets.
 * Both onnxruntime-web workers load their .wasm binaries from jsDelivr CDN
 * at runtime, so we strip any oversized bundled .wasm files from out/.
 */
const MAX_BYTES = 24 * 1024 * 1024;
const mediaDir = path.join(process.cwd(), "out", "_next", "static", "media");

if (fs.existsSync(mediaDir)) {
  for (const file of fs.readdirSync(mediaDir)) {
    if (!file.endsWith(".wasm")) continue;
    const fullPath = path.join(mediaDir, file);
    const stat = fs.statSync(fullPath);
    if (stat.size >= MAX_BYTES) {
      fs.unlinkSync(fullPath);
      const mb = (stat.size / (1024 * 1024)).toFixed(2);
      console.log(`[strip-oversized-wasm] Removed ${file} (${mb} MiB)`);
    }
  }
}
