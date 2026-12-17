import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getPublishedProjects,
} from "@/lib/services/public-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.APP_URL || "http://localhost:3000";
  const staticRoutes = ["/", "/projects", "/about", "/blog", "/contact"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    })
  );

  if (!process.env.DB_HOST) {
    return staticRoutes;
  }

  try {
    const [projects, posts] = await Promise.all([
      getPublishedProjects(false),
      getPublishedBlogPosts(),
    ]);

    const projectRoutes = projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: new Date(),
    }));
    const blogRoutes = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(),
    }));

    return [...staticRoutes, ...projectRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
