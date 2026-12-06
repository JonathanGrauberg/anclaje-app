import type { MetadataRoute } from "next";
import { sitemapThreads } from "@/lib/forum";
import { listedProfiles } from "@/lib/public-profile";
import { SITE_URL } from "@/lib/site";

// La landing, los perfiles públicos de las profesionales que lo activaron y la Comunidad.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [profiles, threads] = await Promise.all([
    listedProfiles().catch(() => []),
    sitemapThreads().catch(() => []),
  ]);
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/comunidad`, changeFrequency: "daily", priority: 0.8 },
    ...threads.map((t) => ({
      url: `${SITE_URL}/comunidad/${t.slug}`,
      lastModified: t.lastActivityAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...profiles.map((p) => ({
      url: `${SITE_URL}/profesionales/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
