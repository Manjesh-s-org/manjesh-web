import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import Eyebrow from "@/components/ui/Eyebrow";
import {
  getNavigationItems,
  getPageSections,
  getProjectBySlug,
  getPublishedProjects,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/services/public-data";

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const [settings, navItems, socialLinks, project, allProjects, homeSections] =
    await Promise.all([
      getSiteSettings(),
      getNavigationItems(),
      getSocialLinks(),
      getProjectBySlug(slug),
      getPublishedProjects(false),
      getPageSections("/"),
    ]);

  if (!project) {
    notFound();
  }

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");
  const contactSec = homeSections.find((s) => s.section_key === "contact_cta");
  const related = allProjects.filter((p) => p.slug !== project.slug).slice(0, 4);

  const hasHeroImage = Boolean(
    project.hero_image_url?.trim() ||
      project.thumbnail_url?.trim() ||
      project.mobile_hero_image_url?.trim() ||
      project.mobile_thumbnail_url?.trim()
  );
  const hasDescription = Boolean(project.description?.trim());
  const timelineParts = [
    project.timeline_text?.trim(),
    project.year?.trim(),
  ].filter(Boolean);
  const hasTimeline = Boolean(project.timeline_text?.trim());
  const hasExternalCta = Boolean(
    project.external_cta_label?.trim() &&
      project.external_cta_url?.trim() &&
      !project.external_cta_url.toLowerCase().includes("framer.website")
  );
  const hasRightMeta = hasTimeline || hasExternalCta;

  return (
    <main className="flex-1 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)]">
      {/* Hero */}
      <section className="relative min-h-[75vh] lg:min-h-[90vh] flex flex-col justify-between overflow-hidden">
        {hasHeroImage && (
          <div className="absolute inset-0 z-0 overflow-hidden">
            <ResponsiveImage
              desktopUrl={project.hero_image_url || project.thumbnail_url}
              mobileUrl={project.mobile_hero_image_url || project.mobile_thumbnail_url}
              desktopWidth={1920}
              mobileWidth={1080}
              desktopSizes="100vw"
              mobileSizes="100vw"
              alt={project.title || "Project"}
              loading="eager"
              fetchPriority="high"
              pictureClassName="block w-full h-full"
              className="w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/30 to-[#0f0f0f]/60" />
          </div>
        )}

        <div className="relative z-20">
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="dark"
          />
        </div>

        {(project.title?.trim() || project.categories.length > 0) && (
          <div className="relative z-10 px-6 lg:px-[48px] pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {project.title?.trim() && (
              <h1 className="font-display font-semibold uppercase text-[clamp(3.6rem,10vw,9.5rem)] leading-[0.95em] tracking-[-0.06em]">
                {project.title}
              </h1>
            )}
            {project.categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.categories.map((cat) => (
                  <span
                    key={cat}
                    className="bg-[#dbdbd7] text-[#0f0f0f] font-display text-[14px] uppercase px-3 py-1.5"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Metadata Bar */}
      {(hasDescription || hasRightMeta) && (
        <section className="px-6 lg:px-[48px] py-16 lg:py-24 border-b border-[#5c5c5c] grid grid-cols-1 lg:grid-cols-12 gap-10">
          {hasDescription && (
            <div
              className={`${hasRightMeta ? "lg:col-span-8" : "lg:col-span-12"} space-y-4`}
            >
              <Eyebrow label="INTRO" />
              <p className="font-body text-[20px] lg:text-[26px] leading-[1.35em]">
                {project.description}
              </p>
            </div>
          )}

          {hasRightMeta && (
            <div
              className={`${
                hasDescription ? "lg:col-span-4" : "lg:col-span-12"
              } space-y-6`}
            >
              {hasTimeline && (
                <div className="space-y-2">
                  <Eyebrow label="TIMELINE" />
                  <p className="font-display text-[20px] uppercase">
                    {timelineParts.join(" · ")}
                  </p>
                </div>
              )}
              {hasExternalCta &&
                project.external_cta_label &&
                project.external_cta_url &&
                (project.external_cta_url.startsWith("/") ? (
                  <Link
                    href={project.external_cta_url}
                    className="inline-flex items-center gap-2 bg-[#d9ff1c] text-[#0f0f0f] font-display text-[18px] font-semibold uppercase px-5 py-3"
                  >
                    {project.external_cta_label}
                    <ArrowUpRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <a
                    href={project.external_cta_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#d9ff1c] text-[#0f0f0f] font-display text-[18px] font-semibold uppercase px-5 py-3"
                  >
                    {project.external_cta_label}
                    <ArrowUpRight className="w-5 h-5" />
                  </a>
                ))}
            </div>
          )}
        </section>
      )}

      {/* Editorial Case Study Media */}
      {project.media.length > 0 && (
        <section className="px-6 lg:px-[48px] py-16 lg:py-24 space-y-16">
          {project.media.map((m) => {
            const hasSlideMedia = Boolean(
              m.media_url?.trim() || m.mobile_media_url?.trim()
            );
            const hasSlideText = Boolean(
              m.section_title?.trim() || m.section_body?.trim()
            );
            if (!hasSlideMedia && !hasSlideText) return null;
            return (
              <div key={m.id} className="space-y-6">
                {hasSlideText && (
                  <div className="max-w-3xl space-y-2">
                    {m.section_title?.trim() && (
                      <h2 className="font-display text-[36px] lg:text-[48px] font-semibold uppercase tracking-[-0.04em]">
                        {m.section_title}
                      </h2>
                    )}
                    {m.section_body?.trim() && (
                      <p className="font-body text-[18px] text-[#dbdbd7]/85">
                        {m.section_body}
                      </p>
                    )}
                  </div>
                )}
                {hasSlideMedia && (
                  <div className="w-full h-[360px] sm:h-[520px] lg:h-[680px] overflow-hidden bg-[#1a1a1a]">
                    <ResponsiveImage
                      desktopUrl={m.media_url}
                      mobileUrl={m.mobile_media_url}
                      desktopWidth={1600}
                      mobileWidth={900}
                      desktopSizes="95vw"
                      mobileSizes="100vw"
                      alt={m.caption || project.title || "Case study media"}
                      loading="lazy"
                      pictureClassName="block w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Client Quote */}
      {project.client_quote?.trim() && (
        <section className="bg-[#dbdbd7] text-[#0f0f0f] px-6 lg:px-[48px] py-16 lg:py-24 space-y-6">
          <p className="font-body text-[24px] lg:text-[40px] font-medium leading-[1.25em] tracking-[-0.03em] max-w-4xl">
            &ldquo;{project.client_quote}&rdquo;
          </p>
          {project.client_quote_author?.trim() && (
            <p className="font-display text-[20px] font-semibold uppercase">
              {project.client_quote_author}
            </p>
          )}
        </section>
      )}

      {/* You Might Also Like */}
      {related.length > 0 && (
        <section className="px-6 lg:px-[48px] py-16 lg:py-24 space-y-10">
          <h2 className="font-display text-[40px] lg:text-[64px] font-semibold uppercase tracking-[-0.05em]">
            YOU MIGHT ALSO LIKE
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {related.map((p) => {
              const hasRelThumb = Boolean(
                p.thumbnail_url?.trim() || p.mobile_thumbnail_url?.trim()
              );
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.slug}`}
                  className="group relative block h-[340px] overflow-hidden bg-[#1a1a1a]"
                >
                  {hasRelThumb && (
                    <ResponsiveImage
                      desktopUrl={p.thumbnail_url}
                      mobileUrl={p.mobile_thumbnail_url}
                      desktopWidth={1200}
                      mobileWidth={800}
                      desktopSizes="50vw"
                      mobileSizes="100vw"
                      alt={p.title || "Project"}
                      loading="lazy"
                      pictureClassName="block w-full h-full"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f]/85 via-transparent to-transparent" />
                  {p.title?.trim() && (
                    <div className="absolute bottom-6 left-6 right-6">
                      <p className="font-display text-[32px] font-semibold uppercase group-hover:text-[#d9ff1c] transition-colors">
                        {p.title}
                      </p>
                    </div>
                  )}
                </Link>
              );
            })}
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

export default function ProjectDetailPage({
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
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
