import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import HeroSection from "@/components/sections/HeroSection";
import ClientMarqueeSection from "@/components/sections/ClientMarqueeSection";
import SelectedProjectsSection from "@/components/sections/SelectedProjectsSection";
import ServicesSection from "@/components/sections/ServicesSection";
import ProcessSection from "@/components/sections/ProcessSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import ContactCtaSection from "@/components/sections/ContactCtaSection";
import {
  getClientLogos,
  getNavigationItems,
  getPageSections,
  getProcessSteps,
  getPublishedProjects,
  getPublishedServices,
  getSeoForRoute,
  getSiteSettings,
  getSocialLinks,
  getTestimonials,
} from "@/lib/services/public-data";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const seo = await getSeoForRoute("/");
    if (!seo) return {};
    return {
      title: seo.meta_title,
      description: seo.meta_description,
      robots: seo.robots_directive,
      openGraph: {
        title: seo.meta_title,
        description: seo.meta_description,
        images: seo.og_image_url ? [seo.og_image_url] : undefined,
      },
    };
  } catch {
    return {};
  }
}

async function HomePageContent() {
  await connection();
  const [
    settings,
    navItems,
    socialLinks,
    sections,
    logos,
    projects,
    services,
    processSteps,
    testimonials,
  ] = await Promise.all([
    getSiteSettings(),
    getNavigationItems(),
    getSocialLinks(),
    getPageSections("/"),
    getClientLogos(),
    getPublishedProjects(true),
    getPublishedServices(),
    getProcessSteps(),
    getTestimonials(),
  ]);

  const headerNav = navItems.filter((n) => n.location === "header");
  const footerNav = navItems.filter((n) => n.location === "footer");
  const mobileNav = navItems.filter((n) => n.location === "mobile_drawer");

  const sectionMap = new Map(sections.map((s) => [s.section_key, s]));
  const heroSec = sectionMap.get("hero");
  const marqueeSec = sectionMap.get("marquee");
  const introSec = sectionMap.get("intro");
  const projectsSec = sectionMap.get("projects");
  const servicesSec = sectionMap.get("services");
  const processSec = sectionMap.get("process");
  const testimonialsSec = sectionMap.get("testimonials");
  const contactSec = sectionMap.get("contact_cta");

  return (
    <main className="flex-1">
      {heroSec ? (
        <HeroSection section={heroSec} settings={settings}>
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="dark"
          />
        </HeroSection>
      ) : (
        <div className="bg-[var(--canvas-dark,#0f0f0f)]">
          <SiteHeader
            settings={settings}
            headerNav={headerNav}
            mobileNav={mobileNav}
            theme="dark"
          />
        </div>
      )}

      {(marqueeSec || introSec) && (
        <ClientMarqueeSection
          marqueeSection={marqueeSec}
          introSection={introSec}
          logos={logos}
          settings={settings}
        />
      )}

      {projectsSec && projects.length > 0 && (
        <SelectedProjectsSection
          heading={projectsSec.heading || ""}
          projects={projects}
          settings={settings}
        />
      )}

      {servicesSec && services.length > 0 && (
        <ServicesSection
          section={servicesSec}
          services={services}
          settings={settings}
        />
      )}

      {processSec && (
        <ProcessSection
          section={processSec}
          steps={processSteps}
          settings={settings}
        />
      )}

      {testimonialsSec && (
        <TestimonialsSection
          section={testimonialsSec}
          testimonials={testimonials}
          settings={settings}
        />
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

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 min-h-screen bg-[var(--canvas-dark,#0f0f0f)]" />
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
