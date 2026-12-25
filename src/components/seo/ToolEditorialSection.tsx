import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Eraser,
  Maximize2,
  Minimize2,
  Scissors,
  ShieldCheck,
} from "lucide-react";

const QUICK_TOOLS = [
  {
    slug: "background-remover",
    href: "/tools/background-remover",
    label: "Background Remover",
    hint: "Transparent PNG & studio backdrops",
    icon: Scissors,
  },
  {
    slug: "magic-object-eraser",
    href: "/tools/magic-object-eraser",
    label: "Magic Object Eraser",
    hint: "Remove people, text, and blemishes",
    icon: Eraser,
  },
  {
    slug: "image-upscaler",
    href: "/tools/image-upscaler",
    label: "Image Upscaler",
    hint: "Enlarge and sharpen blurry photos",
    icon: Maximize2,
  },
  {
    slug: "compress-photo-under-100kb",
    href: "/tools/compress-photo-under-100kb",
    label: "Compress to Exact KB",
    hint: "Hit 20 KB, 50 KB, or 100 KB form limits",
    icon: Minimize2,
  },
];
import type { ToolPresetConfig } from "@/data/tools-registry";
import { GUIDES_REGISTRY } from "@/data/guides-registry";
import { AdSlot } from "@/components/monetization/AdSlot";

interface ToolEditorialSectionProps {
  tool: ToolPresetConfig;
}

export function ToolEditorialSection({ tool }: ToolEditorialSectionProps) {
  const matchingGuide = GUIDES_REGISTRY.find(
    (g) => g.relatedToolSlug === tool.slug
  );

  return (
    <section className="mx-auto mt-12 max-w-5xl space-y-10">
      {/* Ad slot placed cleanly below workspace with >=32px separation */}
      <AdSlot slotId={`tool-${tool.slug}-below`} format="rectangle" />

      {/* Unified Editorial Panel: How it works + Details & privacy */}
      <div className="overflow-hidden rounded-[8px] border border-hairline bg-surface">
        <div className="grid divide-y divide-hairline md:grid-cols-[1.15fr_0.85fr] md:divide-x md:divide-y-0">
          {/* Left: How it works */}
          <div className="p-6 sm:p-8">
            <h2 className="text-base font-semibold tracking-tight text-ink">
              How it works
            </h2>
            <ol className="mt-5 space-y-4">
              {tool.steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-hairline bg-paper text-[11px] font-semibold tabular-nums text-ink"
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-ink-muted">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Details & privacy */}
          <div className="flex flex-col justify-between bg-paper/40 p-6 sm:p-8">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-ink">
                Details &amp; privacy
              </h2>
              <dl className="mt-5 divide-y divide-hairline text-sm">
                {tool.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <dt className="text-ink-muted">{spec.label}</dt>
                    <dd className="text-right font-medium text-ink">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 flex items-center gap-2 border-t border-hairline pt-4 text-xs text-ink-muted">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-signal"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Processed directly on your device. No account required.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Matching Field Guide Callout */}
      {matchingGuide && (
        <div className="flex flex-col justify-between gap-5 rounded-[8px] border border-hairline bg-surface p-6 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-hairline bg-paper text-signal sm:flex"
            >
              <BookOpen className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="max-w-xl">
              <p className="text-xs font-medium text-signal">
                Field guide · {matchingGuide.readTime}
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-tight text-ink">
                {matchingGuide.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {matchingGuide.excerpt}
              </p>
            </div>
          </div>
          <Link
            href={`/guides/${matchingGuide.slug}`}
            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] bg-signal px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-signal-hover"
          >
            <span>Read guide</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      )}

      {/* FAQ Section — Two-column editorial accordion */}
      <div className="rounded-[8px] border border-hairline bg-surface p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-[240px_1fr] md:gap-10">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-ink">
              Frequently asked questions
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Quick answers about privacy, quality, and exports.
            </p>
          </div>

          <div className="divide-y divide-hairline">
            {tool.faqs.map((faq, i) => (
              <details
                key={faq.q}
                open={i === 0}
                className="group py-4 first:pt-0 last:pb-0"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="transition-colors group-hover:text-signal">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180 group-open:text-signal"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 max-w-2xl pr-6 text-sm leading-relaxed text-ink-muted">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* Related Tools Internal Linking */}
      <div className="border-t border-hairline pt-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            Continue editing
          </h2>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-signal"
          >
            <span>All guides</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {QUICK_TOOLS.filter((item) => item.slug !== tool.slug)
            .slice(0, 3)
            .map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  className="group flex items-start justify-between gap-3 rounded-[8px] border border-hairline bg-surface p-4 transition-colors hover:border-ink/40"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-hairline bg-paper text-ink transition-colors group-hover:text-signal"
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-ink transition-colors group-hover:text-signal">
                        {item.label}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.hint}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
        </div>
      </div>
    </section>
  );
}
