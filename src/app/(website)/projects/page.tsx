import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import SelectedProjectsSection from "@/components/sections/SelectedProjectsSection";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import {
  getNavigationItems,
  getPageSections,
  getPublishedProjects,
  getSeoForRoute,
  getSiteSettings,
  getSocialLinks,
} from "@/lib/services/public-data";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoForRoute("/projects");
    if (!seo) return { title: "Projects" };
    return {
      title: seo.meta_title,
      description: seo.meta_description,
    };
  } catch {
    return { title: "Projects" };
  }
}

async function ProjectsPageContent() {
  await connection();
  const [settings, navItems, socialLinks, projects, homeSections, projectSections] =
    await Promise.all([
      getSiteSettings(),
      getNavigationItems(),
      getSocialLinks(),
      getPublishedProjects(false),
      getPageSections("/"),
      getPageSections("/projects"),
    ]);

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");
  const contactSec = homeSections.find((s) => s.section_key === "contact_cta");
  const heroSec = projectSections.find((s) => s.section_key === "projects_hero");

  return (
    <main className="flex-1 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)]">
      <SelectedProjectsSection
        heading={heroSec?.heading || ""}
        projects={projects}
        settings={settings}
        mode="grid"
        as="h1"
        header={
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="dark"
          />
        }
      />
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

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--canvas-dark,#0f0f0f)]" />
      }
    >
      <ProjectsPageContent />
    </Suspense>
  );
}
