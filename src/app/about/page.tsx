import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About MyDearPIX",
  description:
    "Why MyDearPIX runs photo editing tools privately inside your browser with zero paywalls, zero logins, and zero watermarks.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="rounded-[10px] border border-hairline bg-surface p-6 sm:p-10">
        <p className="text-xs font-medium text-signal">About MyDearPIX</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ink">
          Why we built MyDearPIX
        </h1>

        <div className="mt-6 max-w-[65ch] space-y-5 text-[15px] leading-[1.75] text-ink-muted">
          <p>
            Most online background removers and object erasers follow the same
            frustrating playbook: upload your personal or ID photo to an unknown
            cloud server, wait for a preview, and hit a paywall or sign-up wall
            the moment you try to download full resolution.
          </p>
          <p>
            Modern browsers make a better approach possible. Your phone or
            laptop already has the power to run fast, accurate photo tools
            directly on your own device—without sending a single image over the
            internet.
          </p>
          <p>
            MyDearPIX brings background removal, magic object erasing, safe
            upscaling, and exact-KB compression into one calm studio—with{" "}
            <strong className="text-ink">
              zero server uploads, zero watermarks, and no account required
            </strong>
            .
          </p>
        </div>

        <div className="mt-8 border-t border-hairline pt-6">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-[6px] bg-signal px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-signal-hover"
          >
            <span>Open photo studio</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </main>
  );
}
