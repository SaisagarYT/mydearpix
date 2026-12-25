import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How MyDearPIX processes images locally in your browser without server uploads, alongside transparent disclosures for analytics and advertising.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <p className="text-xs font-medium text-signal">Privacy &amp; security</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-ink-muted">
          Effective date: December 25, 2026
        </p>

        <div className="mt-8 max-w-[65ch] space-y-7 text-[15px] leading-[1.75] text-ink-muted">
          <section>
            <h2 className="text-base font-semibold text-ink">
              1. Your photos never leave your device
            </h2>
            <p className="mt-2">
              MyDearPIX runs background removal, object erasing, upscaling, and
              image compression directly inside your web browser. Your
              photographs, ID images, and signatures are{" "}
              <strong className="text-ink">
                never uploaded to, stored on, or processed by our servers
              </strong>
              . When you close or refresh the tab, working image buffers are
              discarded from memory.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">
              2. Local browser caching
            </h2>
            <p className="mt-2">
              To avoid re-downloading processing files on every visit, MyDearPIX
              stores open-source model files inside your browser&apos;s local{" "}
              <code className="rounded-[4px] bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">
                Cache API
              </code>{" "}
              /{" "}
              <code className="rounded-[4px] bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">
                IndexedDB
              </code>
              . You can clear these cached files anytime from your browser site
              settings.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">
              3. Advertising, analytics &amp; cookies
            </h2>
            <p className="mt-2">
              To keep MyDearPIX free without watermarks, logins, or paywalls, we
              may display third-party advertising (such as Google AdSense) and
              measure aggregate page traffic (such as Google Analytics).
              Third-party vendors, including Google, may use cookies or device
              identifiers to serve ads based on your prior visits and consent
              choices.
            </p>
            <p className="mt-2.5">
              Visitors in the EEA, UK, Switzerland, US states with opt-out
              rights, and India (under the Digital Personal Data Protection Act)
              are presented with consent controls to manage personalized or
              non-personalized ad preferences. You can also opt out of
              personalized Google advertising via Google Ad Settings.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-ink">
              4. Contact &amp; grievance requests
            </h2>
            <p className="mt-2">
              For privacy inquiries or data protection questions, please reach
              out via our{" "}
              <Link
                href="/contact"
                className="font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
              >
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
