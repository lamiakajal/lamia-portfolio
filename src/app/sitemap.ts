// sitemap.xml: list of every public page (home, projects, blog posts) for Google.
import type { MetadataRoute } from "next";
import { contactInfo, projectsData, siteImages } from "@/data/portfolioData";
import { achievements } from "@/data/achievements";
import { isDbConfigured } from "@/lib/mongodb";
import { listPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = contactInfo.website;
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
      // pictures listed here help Google Images find them
      images: [`${base}${siteImages.hero.src}`, `${base}${siteImages.about.src}`],
    },
    { url: `${base}/projects`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/skills`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/education`, lastModified: now, changeFrequency: "monthly", priority: 0.5,
      images: achievements.map((a) => `${base}${a.image}`),
    },
    ...achievements.map((a) => ({
      url: `${base}/certificates/${a.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.4,
      images: [`${base}${a.image}`],
    })),
    { url: `${base}/hire`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...projectsData.map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(p.image ? { images: [`${base}${p.image}`] } : {}),
    })),
  ];

  // Blog posts (skipped quietly if the database is not reachable)
  if (isDbConfigured) {
    try {
      const posts = await listPublishedPosts();
      pages.push(
        ...posts.map((post) => ({
          url: `${base}/blog/${post.slug}`,
          lastModified: new Date(post.updatedAt),
          changeFrequency: "monthly" as const,
          priority: 0.6,
          ...(post.coverImage ? { images: [post.coverImage] } : {}),
        })),
      );
    } catch {
      /* the rest of the sitemap still works */
    }
  }

  return pages;
}
