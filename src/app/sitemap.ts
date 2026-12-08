import type { MetadataRoute } from "next";
import { sitemapThreads } from "@/lib/forum";
import { PRINTABLES } from "@/lib/printables";
import { listedProfiles } from "@/lib/public-profile";
import { SITE_URL } from "@/lib/site";

// La landing, el listado y los perfiles públicos de las profesionales que lo activaron, la
// Comunidad y los imprimibles.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [profiles, threads] = await Promise.all([
    listedProfiles().catch(() => []),
    sitemapThreads().catch(() => []),
  ]);
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/comunidad`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/recursos`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/profesionales`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terminos`, changeFrequency: "yearly", priority: 0.2 },
    ...PRINTABLES.map((p) => ({
      url: `${SITE_URL}/recursos/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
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
