import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();
  const staticRoutes = [
    { path: "/", priority: 1, freq: "weekly" as const },
    { path: "/about", priority: 0.8, freq: "monthly" as const },
    { path: "/products", priority: 0.9, freq: "weekly" as const },
    { path: "/products/chromite", priority: 0.9, freq: "weekly" as const },
    { path: "/products/iron-ore", priority: 0.9, freq: "weekly" as const },
    { path: "/products/manganese-ore", priority: 0.9, freq: "weekly" as const },
    { path: "/products/silica-sand", priority: 0.9, freq: "weekly" as const },
    { path: "/products/urea", priority: 0.9, freq: "weekly" as const },
    { path: "/products/granular-sulphur", priority: 0.9, freq: "weekly" as const },
    { path: "/products/other-commodities", priority: 0.8, freq: "monthly" as const },
    { path: "/quality-assurance", priority: 0.7, freq: "monthly" as const },
    { path: "/sourcing", priority: 0.8, freq: "monthly" as const },
    { path: "/trading", priority: 0.8, freq: "monthly" as const },
    { path: "/logistics", priority: 0.8, freq: "monthly" as const },
    { path: "/industries", priority: 0.7, freq: "monthly" as const },
    { path: "/suppliers/register", priority: 0.8, freq: "monthly" as const },
    { path: "/quote", priority: 0.9, freq: "monthly" as const },
    { path: "/rfq", priority: 0.8, freq: "monthly" as const },
    { path: "/support", priority: 0.7, freq: "monthly" as const },
    { path: "/contact", priority: 0.7, freq: "monthly" as const },
    { path: "/privacy", priority: 0.3, freq: "yearly" as const },
    { path: "/terms", priority: 0.3, freq: "yearly" as const },
  ];

  return staticRoutes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
