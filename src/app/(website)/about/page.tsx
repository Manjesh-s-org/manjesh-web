import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import ClientMarqueeSection from "@/components/sections/ClientMarqueeSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import AboutStorySection from "@/components/sections/AboutStorySection";
import BlogCard from "@/components/sections/BlogCard";
import Eyebrow from "@/components/ui/Eyebrow";
import { isMotionEnabled } from "@/lib/motion";
import {
  getAboutStats,
  getClientLogos,
  getNavigationItems,
  getPageSections,
  getPublishedBlogPosts,
  getSeoForRoute,
  getSiteSettings,
  getSocialLinks,
  getTestimonials,
} from "@/lib/services/public-data";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoForRoute("/about");
    if (!seo) return { title: "About" };
    return { title: seo.meta_title, description: seo.meta_description };
  } catch {
    return { title: "About" };
  }
}

function splitAboutHeading(raw: string): [string, string] {
  const text = (raw || "").trim();
  if (!text) return ["", ""];
  if (text.includes("\n")) {
    const [first, ...rest] = text.split("\n");
    return [first.trim(), rest.join(" ").trim()];
  }
  const words = text.split(/\s+/);
  if (words.length <= 1) return [text, ""];

  const target = Math.floor(text.length * 0.5);
  let bestIdx = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const leftLen = words.slice(0, i).join(" ").length;
    const diff = Math.abs(leftLen - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
}

async function AboutPageContent() {
  await connection();
  const [
    settings,
    navItems,
    socialLinks,
    aboutSections,
    homeSections,
    blogSections,
    logos,
    stats,
    testimonials,
    posts,
  ] = await Promise.all([
    getSiteSettings(),
    getNavigationItems(),
    getSocialLinks(),
    getPageSections("/about"),
    getPageSections("/"),
    getPageSections("/blog"),
    getClientLogos(),
    getAboutStats(),
    getTestimonials(),
    getPublishedBlogPosts(),
  ]);

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");

  const heroSec = aboutSections.find((s) => s.section_key === "about_hero");
  const introSec = aboutSections.find((s) => s.section_key === "about_intro");
  const storySections = aboutSections.filter((s) => s.section_type === "story");
  const marqueeSec = homeSections.find((s) => s.section_key === "marquee");
  const testimonialsSec = homeSections.find((s) => s.section_key === "testimonials");
  const contactSec = homeSections.find((s) => s.section_key === "contact_cta");
  const blogHeroSec = blogSections.find((s) => s.section_key === "blog_hero");

  const visibleStats = stats.filter(
    (st) => st.metric_value?.trim() || st.metric_label?.trim()
  );
  const showStats =
    visibleStats.length > 0 && introSec?.meta_json?.show_stats !== false;
  const hasIntroBanner =
    Boolean(introSec) &&
    introSec?.meta_json?.show_media !== false &&
    Boolean(introSec?.media_url?.trim() || introSec?.mobile_media_url?.trim());

  const [line1, line2] = splitAboutHeading(heroSec?.heading || "");
  const hasAboutHeroHeading = Boolean(line1 || line2);
  const hasAboutHeroMedia = Boolean(
    heroSec?.media_url?.trim() || heroSec?.mobile_media_url?.trim()
  );

  return (
    <main className="flex-1 bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)]">
      {/* Light Hero with mix-blend-mode: difference */}
      {heroSec ? (
        <section className="relative min-h-[85svh] lg:min-h-[100svh] bg-[var(--surface-light,#dbdbd7)] flex flex-col justify-between overflow-hidden">
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="light"
          />

          {hasAboutHeroMedia && (
            <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
              <ResponsiveImage
                desktopUrl={heroSec.media_url}
                mobileUrl={heroSec.mobile_media_url}
                desktopWidth={1200}
                mobileWidth={900}
                desktopSizes="(min-width: 1024px) 50vw, 100vw"
                mobileSizes="100vw"
                alt={settings.site_name || "About portrait"}
                loading="eager"
                fetchPriority="high"
                pictureClassName="flex h-full max-w-full items-end justify-center"
                className="h-full w-auto max-w-full lg:max-w-[78vh] object-cover object-top grayscale"
              />
            </div>
          )}

          <div className="px-6 lg:pl-[5vw] lg:pr-[2.6vw] pt-[clamp(48px,14svh,140px)] pb-[clamp(24px,5.5svh,48px)] flex flex-col justify-end gap-6 flex-1">
            {hasAboutHeroHeading && (
              <h1 className="relative mix-blend-difference font-display font-semibold uppercase text-[18vw] lg:text-[clamp(3.75rem,min(15vw,31svh),17rem)] leading-[0.89em] tracking-[-0.06em] text-white">
                {line1 && <span className="block">{line1}</span>}
                {line2 && (
                  <span className="block pl-[10vw] lg:pl-[16vw]">{line2}</span>
                )}
              </h1>
            )}

            {heroSec.subheading?.trim() && (
              <p className="relative z-10 font-display text-[18px] lg:text-[clamp(19px,1.75vw,26px)] font-semibold uppercase leading-[1.08em] tracking-[-0.04em] self-end max-w-[260px] lg:max-w-[18vw] text-right text-[#0f0f0f] lg:absolute lg:bottom-[clamp(24px,5.5svh,48px)] lg:right-[2.6vw]">
                {heroSec.subheading}
              </p>
            )}
          </div>
        </section>
      ) : (
        <div className="bg-[var(--surface-light,#dbdbd7)]">
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="light"
          />
        </div>
      )}

      {/* Logo Marquee */}
      <ClientMarqueeSection
        marqueeSection={marqueeSec}
        logos={logos}
        settings={settings}
      />

      {/* Intro + Stats (reference: IBM Plex Sans 400 regular, inline indented eyebrow) */}
      {(Boolean(introSec?.body?.trim()) || showStats) && (
        <section className="bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)] px-6 lg:px-[48px] py-20 lg:py-32 space-y-16 lg:space-y-24">
          {introSec && introSec.body?.trim() && (
            <div className="relative">
              {introSec.eyebrow?.trim() && (
                <div className="mb-4 lg:mb-0 lg:absolute lg:top-5 lg:left-0">
                  <Eyebrow label={introSec.eyebrow} />
                </div>
              )}
              <p
                className={`font-body font-normal text-[clamp(1.85rem,5.55vw,5rem)] leading-[1.16em] tracking-[-0.04em] text-left ${
                  introSec.eyebrow?.trim() ? "lg:indent-[14%]" : ""
                }`}
              >
                {introSec.body}
              </p>
            </div>
          )}

          {showStats && (
            <div
              className={`grid grid-cols-2 lg:grid-cols-4 gap-8 ${
                introSec?.body?.trim() ? "pt-12 border-t border-[#5c5c5c]" : ""
              }`}
            >
              {visibleStats.map((st) => (
                <div key={st.id} className="space-y-2">
                  {st.metric_value?.trim() && (
                    <p className="font-display text-[48px] lg:text-[72px] font-semibold text-[var(--accent-lime,#d9ff1c)] leading-none tracking-[-0.05em]">
                      {st.metric_value}
                    </p>
                  )}
                  {st.metric_label?.trim() && (
                    <p className="font-display text-[15px] lg:text-[18px] uppercase text-[#dbdbd7]/80">
                      {st.metric_label}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Intro Full-Width Editorial Banner Image (matches Framer .framer-1x8boby-container) */}
      {hasIntroBanner && introSec && (
        <section className="relative w-full h-[50vh] sm:h-[68vh] lg:h-[85vh] overflow-hidden bg-[var(--canvas-dark,#0f0f0f)]">
          <ResponsiveImage
            desktopUrl={introSec.media_url}
            mobileUrl={introSec.mobile_media_url}
            desktopWidth={1920}
            mobileWidth={1080}
            desktopSizes="100vw"
            mobileSizes="100vw"
            alt={introSec.heading || introSec.eyebrow || "About studio showcase"}
            loading="lazy"
            pictureClassName="block h-full w-full"
            className="h-full w-full object-cover object-center"
          />
        </section>
      )}

      {/* The Story */}
      <AboutStorySection storySections={storySections} settings={settings} />

      {/* Testimonials */}
      {testimonialsSec && (
        <TestimonialsSection
          section={testimonialsSec}
          testimonials={testimonials}
          settings={settings}
        />
      )}

      {/* Blog Preview (synced with /blog CMS section) */}
      {blogHeroSec && posts.length > 0 && (
        <section className="bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)] px-6 lg:px-[48px] py-20 lg:py-28 space-y-12">
          {(blogHeroSec.eyebrow?.trim() ||
            blogHeroSec.heading?.trim() ||
            blogHeroSec.subheading?.trim()) && (
            <div>
              {blogHeroSec.eyebrow?.trim() && (
                <Eyebrow label={blogHeroSec.eyebrow} className="mb-4" />
              )}
              {blogHeroSec.heading?.trim() && (
                <h2 className="font-display font-semibold uppercase text-[clamp(3rem,8vw,7rem)] leading-[0.95em] tracking-[-0.05em]">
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
            {posts.slice(0, 4).map((post) => (
              <BlogCard
                key={post.id}
                post={post}
                animationsEnabled={isMotionEnabled(settings)}
                headingAs="h3"
              />
            ))}
          </div>
        </section>
      )}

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

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--surface-light,#dbdbd7)]" />
      }
    >
      <AboutPageContent />
    </Suspense>
  );
}
