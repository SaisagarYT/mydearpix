"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TOOLS_REGISTRY,
  getToolCategory,
  isFeaturedTool,
  type ToolCategory,
} from "@/data/tools-registry";

type FilterTab = "featured" | ToolCategory;

const FILTER_TABS: { id: FilterTab; label: string; count: number }[] = [
  {
    id: "featured",
    label: "Featured",
    count: TOOLS_REGISTRY.filter(isFeaturedTool).length,
  },
  {
    id: "backgrounds",
    label: "Backgrounds & Studio",
    count: TOOLS_REGISTRY.filter((t) => getToolCategory(t) === "backgrounds")
      .length,
  },
  {
    id: "cleanup",
    label: "Cleanup & Upscale",
    count: TOOLS_REGISTRY.filter((t) => getToolCategory(t) === "cleanup")
      .length,
  },
  {
    id: "forms",
    label: "Passports & Forms",
    count: TOOLS_REGISTRY.filter((t) => getToolCategory(t) === "forms").length,
  },
];

export function WorkflowPresetsSection() {
  const [activeTab, setActiveTab] = useState<FilterTab>("featured");

  const visibleTools = TOOLS_REGISTRY.filter((tool) =>
    activeTab === "featured"
      ? isFeaturedTool(tool)
      : getToolCategory(tool) === activeTab
  );

  return (
    <section className="mt-14">
      <div className="flex flex-col justify-between gap-4 border-b border-hairline pb-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
            Purpose-Built Presets
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Pick a preset for your exact task
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter workflow presets"
          className="flex flex-wrap gap-1.5"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-ink bg-ink text-surface"
                    : "border-hairline bg-surface text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                {tab.label}{" "}
                <span
                  className={`ml-1 font-mono text-[10px] ${
                    active ? "text-surface/75" : "text-ink-muted"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTools.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="group flex flex-col justify-between rounded-[4px] border border-hairline bg-surface p-5 transition-colors hover:border-ink"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  {tool.aspectRatioLabel || tool.defaultMode}
                </span>
                {tool.targetMaxKb && (
                  <span className="rounded-[2px] border border-hairline bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                    &lt;{tool.targetMaxKb}KB
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-ink group-hover:text-signal">
                {tool.h1.replace(/\.$/, "")}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {tool.subtitle}
              </p>
            </div>

            <div className="mt-4 font-mono text-[11px] font-semibold text-ink">
              Open preset →
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
