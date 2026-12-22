import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import FaqAccordion from "@/components/sections/FaqAccordion";
import BlogCard from "@/components/sections/BlogCard";
import Eyebrow from "@/components/ui/Eyebrow";
import { isMotionEnabled } from "@/lib/motion";
import {
  getNavigationItems,
  getPageSections,
  getPublishedBlogPosts,
  getPublishedFaqs,
  getSeoForRoute,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/services/public-data";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoForRoute("/contact");
    if (!seo) return { title: "Contact" };
    return { title: seo.meta_title, description: seo.meta_description };
  } catch {
    return { title: "Contact" };
  }
}

async function ContactPageContent() {
  await connection();
  const [settings, navItems, socialLinks, contactSections, blogSections, faqs, posts] =
    await Promise.all([
      getSiteSettings(),
      getNavigationItems(),
      getSocialLinks(),
      getPageSections("/contact"),
      getPageSections("/blog"),
      getPublishedFaqs(),
      getPublishedBlogPosts(),
    ]);

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");
  const contactHero = contactSections.find(
    (s) => s.section_key === "contact_hero"
  );
  const blogHeroSec = blogSections.find((s) => s.section_key === "blog_hero");

  const visibleFaqs = faqs.filter(
    (f) => f.question?.trim() || f.answer?.trim()
  );

  return (
    <main className="flex-1 bg-[var(--accent-lime,#d9ff1c)] text-[var(--canvas-dark,#0f0f0f)]">
      <SiteHeader
        settings={settings}
        headerNav={headerNav}
        mobileNav={mobileNav}
        theme="lime"
      />

      {/* Form Section (includes direct contact links on left desktop / below form mobile) */}
      <ContactCtaSection
        section={contactHero}
        settings={settings}
        fullBleedLime
      />

      {/* FAQ Section: 2-column layout on desktop */}
      {visibleFaqs.length > 0 && (
        <section className="px-6 lg:px-[48px] py-16 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <Eyebrow label="FAQ" className="mb-3" />
            <h2 className="font-display font-semibold uppercase text-[clamp(3.2rem,7.5vw,6.75rem)] leading-[1em] tracking-[-0.05em]">
              GOT A QUESTION?
            </h2>
          </div>
          <div className="lg:col-span-7">
            <FaqAccordion faqs={visibleFaqs} />
          </div>
        </section>
      )}

      {/* Blog Preview (synced with /blog CMS section) */}
      {blogHeroSec && posts.length > 0 && (
        <section className="bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)] px-6 lg:px-[48px] py-20 lg:py-28 space-y-14 lg:space-y-20">
          {(blogHeroSec.eyebrow?.trim() ||
            blogHeroSec.heading?.trim() ||
            blogHeroSec.subheading?.trim()) && (
            <div>
              {blogHeroSec.eyebrow?.trim() && (
                <Eyebrow label={blogHeroSec.eyebrow} className="mb-4" />
              )}
              {blogHeroSec.heading?.trim() && (
                <h2 className="font-display font-semibold uppercase text-[clamp(3.4rem,10.5vw,11.25rem)] leading-[1em] tracking-[-0.06em]">
                  {blogHeroSec.heading}
                </h2>
              )}
              {blogHeroSec.subheading?.trim() && (
                <p className="font-body text-[18px] lg:text-[22px] text-[#dbdbd7]/75 mt-4 max-w-3xl">
                  {blogHeroSec.subheading}
                </p>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 lg:gap-x-10 lg:gap-y-20">
            {posts.slice(0, 4).map((post, idx) => (
              <BlogCard
                key={post.id}
                post={post}
                animationsEnabled={isMotionEnabled(settings)}
                headingAs="h3"
                className={idx === 3 ? "hidden md:flex" : ""}
              />
            ))}
          </div>
        </section>
      )}

      <SiteFooter
        settings={settings}
        footerNav={footerNav}
        socialLinks={socialLinks}
      />
    </main>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--accent-lime,#d9ff1c)]" />
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}
