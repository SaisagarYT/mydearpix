"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { GuideArticle } from "@/data/guides-registry";

interface GuidesFilterGridProps {
  guides: GuideArticle[];
}

export function GuidesFilterGrid({ guides }: GuidesFilterGridProps) {
  const categories = [
    "All",
    ...Array.from(new Set(guides.map((g) => g.category))),
  ];
  const [selected, setSelected] = useState("All");

  const visible =
    selected === "All"
      ? guides
      : guides.filter((g) => g.category === selected);

  return (
    <div>
      {/* Category filter pills */}
      <div
        role="tablist"
        aria-label="Guide categories"
        className="mt-6 flex flex-wrap gap-2"
      >
        {categories.map((cat) => {
          const active = selected === cat;
          const count =
            cat === "All"
              ? guides.length
              : guides.filter((g) => g.category === cat).length;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setSelected(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-ink bg-ink text-surface"
                  : "border-hairline bg-surface text-ink-muted hover:border-ink/50 hover:text-ink"
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  active ? "text-surface/75" : "text-ink-muted/75"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Guide cards */}
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {visible.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col overflow-hidden rounded-[10px] border border-hairline bg-surface transition-colors hover:border-ink/40"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper">
              <Image
                src={guide.coverImage}
                alt={guide.title}
                width={640}
                height={400}
                className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                  guide.coverImage.includes("erase-beach")
                    ? "object-bottom"
                    : "object-center"
                }`}
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-signal">
                    {guide.category}
                  </span>
                  <span className="text-ink-muted">{guide.readTime}</span>
                </div>
                <h2 className="mt-2 text-lg font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-signal">
                  {guide.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {guide.excerpt}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-1 border-t border-hairline pt-3.5 text-xs font-medium text-ink transition-colors group-hover:text-signal">
                <span>Read guide</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
