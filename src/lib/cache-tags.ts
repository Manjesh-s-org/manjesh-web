import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  SITE_SETTINGS: "site-settings",
  NAVIGATION: "navigation",
  SOCIALS: "socials",
  PAGES: "pages",
  CLIENT_LOGOS: "client-logos",
  PROJECTS: "projects",
  SERVICES: "services",
  PROCESS: "process",
  TESTIMONIALS: "testimonials",
  BLOG: "blog",
  FAQS: "faqs",
  ABOUT_STATS: "about-stats",
  SEO: "seo",
} as const;

export function invalidatePublicTags(tags: string[], paths: string[] = ["/"]) {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const p of paths) {
    revalidatePath(p);
  }
}
