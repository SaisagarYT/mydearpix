import type { Metadata } from "next";
import { GUIDES_REGISTRY } from "@/data/guides-registry";
import { GuidesFilterGrid } from "@/components/guides/GuidesFilterGrid";

export const metadata: Metadata = {
  title: "Guides & Tutorials",
  description:
    "Step-by-step tutorials for passport photos, product cutouts, signature cleanup, and private on-device photo editing.",
};

export default function GuidesIndexPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="border-b border-hairline pb-7">
        <p className="text-xs font-medium text-signal">MyDearPIX field guides</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Photo &amp; formatting guides
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Clear dimensions, portal rules, and practical photo workflows you can
          apply directly in your browser.
        </p>
      </div>

      <GuidesFilterGrid guides={GUIDES_REGISTRY} />
    </main>
  );
}
