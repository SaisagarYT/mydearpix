import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use and acceptable use guidelines for MyDearPIX.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <p className="text-xs font-medium text-signal">Legal</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
          Terms of Use
        </h1>

        <div className="mt-8 max-w-[65ch] space-y-7 text-[15px] leading-[1.75] text-ink-muted">
          <section>
            <h2 className="text-base font-semibold text-ink">
              1. Local browser service
            </h2>
            <p className="mt-2">
              MyDearPIX provides client-side image editing utilities free of
              charge on an &quot;as-is&quot; basis. Because all processing runs
              on your own hardware, output speed and maximum resolution depend
              on your device&apos;s memory and browser capabilities.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">
              2. Acceptable use
            </h2>
            <p className="mt-2">
              You retain full ownership of any images you process in MyDearPIX.
              You agree not to use these tools to forge official identification
              documents, remove copyright watermarks without authorization, or
              generate deceptive media that violates applicable laws. Passport
              and ID preset tools are intended strictly for formatting genuine
              personal photographs to official dimension and background rules.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">
              3. No warranty
            </h2>
            <p className="mt-2">
              Always verify final dimensions, background requirements, and file
              sizes against your target portal (such as passport authorities or
              e-commerce marketplaces) before submission.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
