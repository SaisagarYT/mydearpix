import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { TOOLS_REGISTRY, getToolBySlug } from "@/data/tools-registry";
import { PhotoWorkspace } from "@/components/workspace/PhotoWorkspace";
import { ToolEditorialSection } from "@/components/seo/ToolEditorialSection";
import { JsonLdSchema } from "@/components/seo/JsonLdSchema";

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  return {
    title: tool.title,
    description: tool.description,
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
    openGraph: {
      title: tool.title,
      description: tool.description,
      url: `/tools/${tool.slug}`,
    },
  };
}

function formatBreadcrumbTitle(title: string): string {
  return title.split("—")[0].split("(")[0].trim();
}

export default async function ToolPresetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://mydearpix.com";
  const cleanName = formatBreadcrumbTitle(tool.title);

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
      <JsonLdSchema
        name={tool.title}
        description={tool.description}
        url={`${siteUrl}/tools/${tool.slug}`}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: "Home", url: `${siteUrl}/` },
          { name: cleanName, url: `${siteUrl}/tools/${tool.slug}` },
        ]}
      />

      {/* Quiet Editorial Header (Zero shouting ALL-CAPS monospace or raw slugs) */}
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-2 flex items-center gap-2 text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">{cleanName}</span>
          </nav>

          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {tool.h1}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {tool.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
          {tool.aspectRatioLabel && (
            <span>{tool.aspectRatioLabel}</span>
          )}
          {tool.targetMaxKb && (
            <span>Under {tool.targetMaxKb} KB</span>
          )}
          <span>Private on-device</span>
        </div>
      </div>

      <PhotoWorkspace preset={tool} />

      <ToolEditorialSection tool={tool} />
    </main>
  );
}
