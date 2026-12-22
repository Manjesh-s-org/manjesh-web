import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import BlogCard from "@/components/sections/BlogCard";
import { isMotionEnabled } from "@/lib/motion";
import {
  getNavigationItems,
  getPageSections,
  getPublishedBlogPosts,
  getSeoForRoute,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/services/public-data";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoForRoute("/blog");
    if (!seo) return { title: "Blog" };
    return { title: seo.meta_title, description: seo.meta_description };
  } catch {
    return { title: "Blog" };
  }
}

async function BlogPageContent() {
  await connection();
  const [settings, navItems, socialLinks, posts, homeSections, blogSections] =
    await Promise.all([
      getSiteSettings(),
      getNavigationItems(),
      getSocialLinks(),
      getPublishedBlogPosts(),
      getPageSections("/"),
      getPageSections("/blog"),
    ]);

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");
  const contactSec = homeSections.find((s) => s.section_key === "contact_cta");
  const heroSec = blogSections.find((s) => s.section_key === "blog_hero");

  return (
    <main className="flex-1 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)]">
      <SiteHeader
        settings={settings}
        headerNav={headerNav}
        mobileNav={mobileNav}
        theme="dark"
      />

      <section className="px-6 lg:px-[80px] pt-14 pb-24 lg:pt-28 lg:pb-36 space-y-16 lg:space-y-24">
        {(heroSec?.eyebrow?.trim() ||
          heroSec?.heading?.trim() ||
          heroSec?.subheading?.trim()) && (
          <div className="space-y-4 text-center max-w-6xl mx-auto">
            {heroSec?.eyebrow?.trim() && (
              <p className="font-display text-[15px] uppercase tracking-wider text-[var(--accent-lime,#d4ff00)]">
                {heroSec.eyebrow}
              </p>
            )}
            {heroSec?.heading?.trim() && (
              <h1 className="font-display font-semibold uppercase text-[clamp(3.6rem,12vw,11.25rem)] leading-[1em] tracking-[-0.06em]">
                {heroSec.heading}
              </h1>
            )}
            {heroSec?.subheading?.trim() && (
              <p className="font-body text-[18px] lg:text-[22px] text-[#dbdbd7]/75 max-w-3xl mx-auto">
                {heroSec.subheading}
              </p>
            )}
          </div>
        )}

        {posts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 lg:gap-x-10 lg:gap-y-20">
            {posts.map((post) => (
              <BlogCard
                key={post.id}
                post={post}
                animationsEnabled={isMotionEnabled(settings)}
                headingAs="h2"
              />
            ))}
          </div>
        )}
      </section>

      {contactSec && (
        <ContactCtaSection section={contactSec} settings={settings} />
      )}
      <SiteFooter
        settings={settings}
        footerNav={footerNav}
        socialLinks={socialLinks}
      />
    </main>
  );
}

export default function BlogPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--canvas-dark,#0f0f0f)]" />
      }
    >
      <BlogPageContent />
    </Suspense>
  );
}
