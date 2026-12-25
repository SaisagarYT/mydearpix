import Link from "next/link";
import { BadgeCheck, ShieldCheck, UserX } from "lucide-react";
import { PhotoWorkspace } from "@/components/workspace/PhotoWorkspace";
import { WorkflowPresetsSection } from "@/components/home/WorkflowPresetsSection";
import { AdSlot } from "@/components/monetization/AdSlot";
import { JsonLdSchema } from "@/components/seo/JsonLdSchema";

const HOME_FAQS = [
  {
    q: "Are my photos uploaded to a cloud server?",
    a: "Never. MyDearPIX processes every image privately inside your browser tab. Your photos never leave your device.",
  },
  {
    q: "Why are full-resolution downloads free with zero watermarks?",
    a: "Because editing runs directly on your own phone or computer instead of a paid cloud server, there are no credits, watermarks, or subscriptions.",
  },
  {
    q: "Which tools are included in one studio?",
    a: "You can remove backgrounds, erase unwanted objects, upscale or downscale photos safely, and compress images under exact KB targets.",
  },
];

const WORKFLOW_PILLARS = [
  {
    step: "01",
    title: "Cutouts & Studio Backdrops",
    body: "Separate people or products cleanly, then switch to transparent PNG, pure white, passport blue, or DSLR bokeh without re-running AI.",
    href: "/tools/background-remover",
    cta: "Open Background Remover",
  },
  {
    step: "02",
    title: "Paint & Erase Unwanted Objects",
    body: "Brush over tourists, signs, or wires. Only the painted area is rebuilt while keeping the rest of your photo at full sharpness.",
    href: "/tools/magic-object-eraser",
    cta: "Open Magic Eraser",
  },
  {
    step: "03",
    title: "Tile-Safe Upscale & Exact KB",
    body: "Sharpen compressed WhatsApp photos 2×/4× in overlapping mobile-safe tiles, or hit exact 20KB, 50KB, and 100KB form limits in milliseconds.",
    href: "/tools/compress-photo-under-100kb",
    cta: "Open Form Compressor",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
      <JsonLdSchema
        name="MyDearPIX — Free Local AI Photo Fixer"
        description="Remove backgrounds, erase objects, upscale blurry photos, and compress to exact KB targets locally in your browser with zero uploads and zero watermarks."
        url="https://mydearpix.com/"
        faqs={HOME_FAQS}
      />

      {/* Calm Editorial Hero Above the Fold */}
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Fix any photo locally in seconds.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            Remove backgrounds, erase unwanted objects, upscale blurry shots,
            and hit exact KB limits—unlimited full-resolution downloads on your
            own device.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink">
            <UserX className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} aria-hidden="true" />
            No sign-up
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink">
            <BadgeCheck className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} aria-hidden="true" />
            No watermarks
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink">
            <ShieldCheck className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} aria-hidden="true" />
            On-device privacy
          </span>
        </div>
      </div>

      {/* Primary Interactive Studio */}
      <PhotoWorkspace />

      {/* 3-Step Visual Workflow Strip */}
      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {WORKFLOW_PILLARS.map((item) => (
          <div
            key={item.step}
            className="flex flex-col justify-between rounded-[8px] border border-hairline bg-surface p-6"
          >
            <div>
              <span className="font-mono text-xs font-semibold text-signal">
                {item.step}
              </span>
              <h2 className="mt-2 text-base font-bold tracking-tight text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {item.body}
              </p>
            </div>
            <Link
              href={item.href}
              className="mt-4 inline-block text-xs font-semibold text-ink hover:text-signal"
            >
              {item.cta} →
            </Link>
          </div>
        ))}
      </section>

      {/* Filterable Functional Presets */}
      <WorkflowPresetsSection />

      {/* Ad Slot safely separated below directory */}
      <AdSlot slotId="home-below-presets" format="horizontal" />

      {/* Editorial FAQ */}
      <section className="mt-14 rounded-[8px] border border-hairline bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            How Local Browser AI Works
          </h2>
          <Link
            href="/guides"
            className="text-xs font-semibold text-ink hover:text-signal"
          >
            Read all field guides →
          </Link>
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {HOME_FAQS.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-sm font-semibold text-ink">{faq.q}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
