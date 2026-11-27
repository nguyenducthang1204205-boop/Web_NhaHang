import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { getPromotions } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const staticRoutes = ["", "/thuc-don", "/co-so", "/uu-dai", "/cau-chuyen", "/lien-he"].map(
    (path) => ({
      url: `${base}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    }),
  );

  const promotions = (await getPromotions()).map((p) => ({
    url: `${base}/uu-dai/${p.slug}`,
    lastModified: new Date(p.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...promotions];
}
