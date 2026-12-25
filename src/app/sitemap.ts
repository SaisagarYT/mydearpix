import type { MetadataRoute } from "next";
import { TOOLS_REGISTRY } from "@/data/tools-registry";
import { GUIDES_REGISTRY } from "@/data/guides-registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://mydearpix.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/guides",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    "/licenses",
  ].map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  const toolRoutes = TOOLS_REGISTRY.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const guideRoutes = GUIDES_REGISTRY.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...toolRoutes, ...guideRoutes];
}
