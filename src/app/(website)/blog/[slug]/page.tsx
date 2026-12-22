import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import BlogCard from "@/components/sections/BlogCard";
import { isMotionEnabled } from "@/lib/motion";
import {
  getBlogPostBySlug,
  getNavigationItems,
  getPageSections,
  getPublishedBlogPosts,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/services/public-data";

async function BlogDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const [settings, navItems, socialLinks, post, allPosts, homeSections] =
    await Promise.all([
      getSiteSettings(),
      getNavigationItems(),
      getSocialLinks(),
      getBlogPostBySlug(slug),
      getPublishedBlogPosts(),
      getPageSections("/"),
    ]);

  if (!post) {
    notFound();
  }

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");
  const contactSec = homeSections.find((s) => s.section_key === "contact_cta");
  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const paragraphs = post.content_markdown
    .split("\n\n")
    .map((b) => b.trim())
    .filter(Boolean);
  const hasAuthorName = Boolean(post.author_name?.trim());
  const hasAuthorRole = Boolean(post.author_role?.trim());
  const hasAuthor = hasAuthorName || hasAuthorRole;
  const hasTags = post.tags.length > 0;
  const hasCover = Boolean(
    post.cover_image_url?.trim() || post.mobile_cover_image_url?.trim()
  );

  return (
    <main className="flex-1 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)]">
      <SiteHeader
        settings={settings}
        headerNav={headerNav}
        mobileNav={mobileNav}
        theme="dark"
      />

      <article className="px-6 lg:px-[48px] pt-12 pb-20 lg:pt-20 lg:pb-32 space-y-12 lg:space-y-16">
        {post.title?.trim() && (
          <h1 className="font-display font-semibold uppercase text-[clamp(3.2rem,11vw,11.25rem)] leading-[1em] tracking-[-0.06em] text-[#dbdbd7]">
            {post.title}
          </h1>
        )}

        {/* Author + Tags Bar */}
        {(hasAuthor || hasTags) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6 border-y border-[var(--border-muted,#5c5c5c)]">
            {hasAuthor && (
              <div className="flex items-center gap-4">
                {hasAuthorName && (
                  <div className="w-12 h-12 rounded-full bg-[#2b2b2b] text-[#d9ff1c] flex items-center justify-center font-display text-[18px] font-semibold uppercase shrink-0">
                    {post.author_name.slice(0, 2)}
                  </div>
                )}
                <div>
                  {hasAuthorName && (
                    <p className="font-display text-[18px] lg:text-[20px] font-semibold uppercase leading-[1.1em] tracking-[-0.03em]">
                      {post.author_name}
                    </p>
                  )}
                  {hasAuthorRole && (
                    <p className="font-display text-[14px] uppercase text-[#dbdbd7]/70 mt-0.5">
                      {post.author_role}
                    </p>
                  )}
                </div>
              </div>
            )}

            {hasTags && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)] font-display text-[14px] lg:text-[16px] uppercase px-3 py-1.5 leading-none"
                  >
                    {tag}.
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2-Column Article Body: Cover Image Left, Rich Text Right */}
        {(hasCover || paragraphs.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-4">
            {hasCover && (
              <div className="lg:col-span-5 aspect-[4/4.5] w-full overflow-hidden bg-[#1a1a1a]">
                <ResponsiveImage
                  desktopUrl={post.cover_image_url}
                  mobileUrl={post.mobile_cover_image_url}
                  desktopWidth={1400}
                  mobileWidth={900}
                  desktopSizes="42vw"
                  mobileSizes="100vw"
                  alt={post.title || "Article cover"}
                  loading="eager"
                  fetchPriority="high"
                  pictureClassName="block w-full h-full"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {paragraphs.length > 0 && (
              <div
                className={`${
                  hasCover ? "lg:col-span-7" : "lg:col-span-8"
                } space-y-6`}
              >
                {paragraphs.map((trimmed, idx) => {
                  const lines = trimmed.split("\n");

                  if (trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
                    return (
                      <h2
                        key={idx}
                        className="font-display text-[26px] lg:text-[32px] font-semibold uppercase leading-[1.1em] tracking-[-0.04em] text-[#dbdbd7] pt-4"
                      >
                        {trimmed.replace(/^#{2,3}\s+/, "")}
                      </h2>
                    );
                  }

                  if (trimmed.startsWith("> ")) {
                    return (
                      <blockquote
                        key={idx}
                        className="border-l-2 border-[var(--accent-lime,#d9ff1c)] pl-5 font-body text-[18px] lg:text-[20px] leading-[1.4em] text-[#b3b3b3]"
                      >
                        {trimmed.replace(/^>\s+/, "")}
                      </blockquote>
                    );
                  }

                  if (lines.every((l) => l.trim().startsWith("- ") || l.trim().startsWith("* "))) {
                    return (
                      <ul
                        key={idx}
                        className="list-disc pl-6 space-y-2 font-body text-[18px] lg:text-[20px] leading-[1.4em] text-[#b3b3b3]"
                      >
                        {lines.map((l, i) => (
                          <li key={i}>{l.trim().replace(/^[-*]\s+/, "")}</li>
                        ))}
                      </ul>
                    );
                  }

                  if (idx === 0) {
                    return (
                      <p
                        key={idx}
                        className="font-body text-[24px] lg:text-[32px] leading-[1.2em] tracking-[-0.02em] text-[#dbdbd7]"
                      >
                        {trimmed}
                      </p>
                    );
                  }

                  return (
                    <p
                      key={idx}
                      className="font-body text-[18px] lg:text-[20px] leading-[1.4em] tracking-[-0.01em] text-[#b3b3b3]"
                    >
                      {trimmed}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </article>

      {related.length > 0 && (
        <section className="px-6 lg:px-[48px] py-20 lg:py-28 border-t border-[var(--border-muted,#5c5c5c)] space-y-12 lg:space-y-16">
          <h2 className="font-display text-center text-[clamp(2.8rem,7vw,6.5rem)] font-semibold uppercase leading-[1em] tracking-[-0.05em]">
            YOU MIGHT ALSO LIKE
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {related.map((p) => (
              <BlogCard
                key={p.id}
                post={p}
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

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--canvas-dark,#0f0f0f)]" />
      }
    >
      <BlogDetailContent params={params} />
    </Suspense>
  );
}
