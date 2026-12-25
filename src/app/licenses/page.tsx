import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Open-Source Licenses & Attributions",
  description:
    "Third-party open-source models, runtimes, and sample photography attributions used by MyDearPIX.",
};

const ATTRIBUTIONS = [
  {
    name: "MODNet (Xenova/modnet)",
    license: "Apache-2.0",
    purpose: "Portrait & passport matting segmentation",
  },
  {
    name: "ISNet (isnet-general-use / ONNX-Community)",
    license: "Apache-2.0",
    purpose: "General object & e-commerce product segmentation",
  },
  {
    name: "BiRefNet Lite (onnx-community/BiRefNet_lite-ONNX)",
    license: "MIT License",
    purpose: "Optional high-precision foreground segmentation",
  },
  {
    name: "LaMa Inpainting (Samsung Research / ONNX ports)",
    license: "Apache-2.0",
    purpose: "Client-side magic object & defect erasing",
  },
  {
    name: "Transformers.js & ONNX Runtime Web",
    license: "Apache-2.0 / MIT",
    purpose: "Browser WebGPU and WebAssembly inference runtimes",
  },
  {
    name: "Sample Demonstration Photography",
    license: "Unsplash License",
    purpose: "Built-in studio sample images (commercial use permitted)",
  },
];

export default function LicensesPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <p className="text-xs font-medium text-signal">
          Compliance &amp; attribution
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
          Open-Source Licenses
        </h1>
        <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-ink-muted">
          MyDearPIX is built exclusively on permissively licensed open-source
          models and browser runtimes.
        </p>

        <div className="mt-8 divide-y divide-hairline border-y border-hairline">
          {ATTRIBUTIONS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h2 className="text-sm font-semibold text-ink">{item.name}</h2>
                <p className="mt-0.5 text-xs text-ink-muted">{item.purpose}</p>
              </div>
              <span className="inline-block self-start rounded-full border border-hairline bg-paper px-3 py-1 text-xs font-medium text-ink sm:self-center">
                {item.license}
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
