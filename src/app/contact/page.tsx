import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact the MyDearPIX team for support, bug reports, or privacy inquiries.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <p className="text-xs font-medium text-signal">Support &amp; inquiries</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
          Contact MyDearPIX
        </h1>
        <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-ink-muted">
          Spotted a rendering issue on your device, want to suggest a new
          passport or marketplace preset, or have a privacy or licensing
          question? Reach out directly below.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:support@mydearpix.com"
            className="group rounded-[8px] border border-hairline bg-paper/70 p-5 transition-colors hover:border-ink/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-hairline bg-surface text-ink transition-colors group-hover:text-signal">
              <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="mt-3 text-xs font-medium text-ink-muted">
              General &amp; bug reports
            </div>
            <p className="mt-1 text-sm font-semibold text-ink transition-colors group-hover:text-signal">
              support@mydearpix.com
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Include your browser name and device model if reporting a display
              or speed issue.
            </p>
          </a>

          <a
            href="mailto:privacy@mydearpix.com"
            className="group rounded-[8px] border border-hairline bg-paper/70 p-5 transition-colors hover:border-ink/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-hairline bg-surface text-ink transition-colors group-hover:text-signal">
              <ShieldCheck
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <div className="mt-3 text-xs font-medium text-ink-muted">
              Privacy &amp; compliance
            </div>
            <p className="mt-1 text-sm font-semibold text-ink transition-colors group-hover:text-signal">
              privacy@mydearpix.com
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              GDPR, CCPA, and India DPDP Act data protection requests.
            </p>
          </a>
        </div>
      </div>
    </main>
  );
}
