import type { Metadata } from "next";
import Link from "next/link";
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import { ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BrandLogo } from "@/components/layout/BrandLogo";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://mydearpix.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
  title: {
    default: "MyDearPIX — Free Local AI Photo Studio (Zero Uploads, Zero Watermarks)",
    template: "%s | MyDearPIX",
  },
  description:
    "Remove photo backgrounds, erase unwanted objects, and upscale images locally in your browser. Zero logins, zero watermarks, zero server uploads.",
  openGraph: {
    type: "website",
    siteName: "MyDearPIX",
    title: "MyDearPIX — Free Local AI Photo Studio",
    description:
      "Remove backgrounds, erase objects, and upscale images locally in your browser with zero uploads and zero watermarks.",
    images: [
      {
        url: "/samples/product-sneaker.jpg",
        width: 1000,
        height: 1000,
        alt: "MyDearPIX Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MyDearPIX — Free Local AI Photo Studio",
    description:
      "Browser-based background remover, object eraser & upscaler. Zero uploads, zero watermarks.",
    images: ["/samples/product-sneaker.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <SiteHeader />

        <div className="flex-1">{children}</div>

        <footer className="mt-20 border-t border-hairline bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
              <div className="sm:col-span-2">
                <Link
                  href="/"
                  aria-label="MyDearPIX"
                  className="inline-flex items-center no-underline transition-opacity hover:opacity-90"
                >
                  <BrandLogo size="md" />
                </Link>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
                  Private photo editing that runs directly in your browser.
                  Export full-resolution images with zero watermarks or sign-up.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <ShieldCheck
                    className="h-4 w-4 text-signal"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Your photos never leave your device</span>
                </div>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-ink">Tools</h2>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <Link
                      href="/tools/background-remover"
                      className="transition-colors hover:text-signal"
                    >
                      Background Remover
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/magic-object-eraser"
                      className="transition-colors hover:text-signal"
                    >
                      Magic Object Eraser
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/image-upscaler"
                      className="transition-colors hover:text-signal"
                    >
                      Image Upscaler
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/compress-photo-under-100kb"
                      className="transition-colors hover:text-signal"
                    >
                      Compress Under 100 KB
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-ink">
                  Presets &amp; guides
                </h2>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <Link
                      href="/tools/indian-passport-photo-maker"
                      className="transition-colors hover:text-signal"
                    >
                      Indian Passport Photo
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/ecommerce-product-cutout"
                      className="transition-colors hover:text-signal"
                    >
                      Product Cutout
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/signature-background-remover"
                      className="transition-colors hover:text-signal"
                    >
                      Signature Cleaner
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/guides"
                      className="transition-colors hover:text-signal"
                    >
                      All Guides
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold text-ink">Company</h2>
                <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <Link
                      href="/about"
                      className="transition-colors hover:text-signal"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/privacy"
                      className="transition-colors hover:text-signal"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="transition-colors hover:text-signal"
                    >
                      Terms of Use
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/licenses"
                      className="transition-colors hover:text-signal"
                    >
                      Licenses
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="transition-colors hover:text-signal"
                    >
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 flex flex-col justify-between gap-2 border-t border-hairline pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
              <p>© {new Date().getFullYear()} MyDearPIX. All processing stays local.</p>
              <p>Free · No watermarks · No account required</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
