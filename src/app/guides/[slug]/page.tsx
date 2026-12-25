import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { GUIDES_REGISTRY, getGuideBySlug } from "@/data/guides-registry";
import { AdSlot } from "@/components/monetization/AdSlot";

function toAnchorId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateStaticParams() {
  return GUIDES_REGISTRY.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.excerpt,
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const relatedGuides = GUIDES_REGISTRY.filter((g) => g.slug !== guide.slug).slice(
    0,
    2
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Quiet back navigation */}
      <nav aria-label="Breadcrumb" className="mb-5">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-signal"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>All guides</span>
        </Link>
      </nav>

      <article className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-medium text-signal">{guide.category}</span>
          <span aria-hidden="true" className="text-hairline">
            ·
          </span>
          <span className="text-ink-muted">{guide.readTime}</span>
        </div>

        <h1 className="mt-2.5 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
          {guide.title}
        </h1>
        <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-ink-muted">
          {guide.excerpt}
        </p>

        <div className="mt-6 overflow-hidden rounded-[8px] border border-hairline bg-paper">
          <Image
            src={guide.coverImage}
            alt={guide.title}
            width={960}
            height={540}
            priority
            className={`aspect-[16/9] w-full object-cover ${
              guide.coverImage.includes("erase-beach")
                ? "object-bottom"
                : "object-center"
            }`}
          />
        </div>

        {/* Section jump links */}
        {guide.sections.length > 1 && (
          <nav
            aria-label="In this guide"
            className="mt-6 rounded-[8px] border border-hairline bg-paper/60 p-4 sm:p-5"
          >
            <div className="text-xs font-semibold text-ink">In this guide</div>
            <ul className="mt-2.5 space-y-1.5 text-sm">
              {guide.sections.map((section) => (
                <li key={section.heading}>
                  <a
                    href={`#${toAnchorId(section.heading)}`}
                    className="text-ink-muted transition-colors hover:text-signal"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Matching Tool CTA */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-[8px] border border-hairline bg-paper p-5 sm:flex-row sm:items-center">
          <span className="text-sm font-medium text-ink">
            Apply these settings privately in your browser.
          </span>
          <Link
            href={`/tools/${guide.relatedToolSlug}`}
            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] bg-signal px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-signal-hover"
          >
            <span>{guide.relatedToolLabel}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>

        <AdSlot slotId={`guide-${guide.slug}-top`} format="horizontal" />

        {/* Article Body — comfortable 65ch measure */}
        <div className="mt-8 max-w-[65ch] space-y-9">
          {guide.sections.map((section) => (
            <section
              key={section.heading}
              id={toAnchorId(section.heading)}
              className="scroll-mt-20"
            >
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3.5 text-[15px] leading-[1.75] text-ink-muted">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      {/* More Guides */}
      <section className="mt-10 border-t border-hairline pt-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-ink">More guides</h2>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-signal"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {relatedGuides.map((item) => (
            <Link
              key={item.slug}
              href={`/guides/${item.slug}`}
              className="group flex flex-col justify-between rounded-[8px] border border-hairline bg-surface p-5 transition-colors hover:border-ink/40"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-signal">
                    {item.category}
                  </span>
                  <span className="text-ink-muted">{item.readTime}</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-signal">
                  {item.title}
                </h3>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-muted group-hover:text-signal">
                <span>Read guide</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
