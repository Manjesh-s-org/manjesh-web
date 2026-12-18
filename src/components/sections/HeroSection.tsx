"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import RollingText from "@/components/animations/RollingText";
import HeroFluidCanvas from "@/components/animations/HeroFluidCanvas";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { isMotionEnabled } from "@/lib/motion";
import { getResponsiveImageSources } from "@/lib/media";
import type { PageSection, SiteSettings } from "@/types/cms";

function subscribeMobileViewport(callback: () => void) {
  const mq = window.matchMedia("(max-width: 1023px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMobileViewportSnapshot(): boolean | null {
  return window.matchMedia("(max-width: 1023px)").matches;
}

function getMobileViewportServerSnapshot(): boolean | null {
  return null;
}

function splitHeroHeading(raw: string): [string, string] {
  const text = (raw || "WE EVOLOVE\nBRANDS FORWARD").trim();
  if (text.includes("\n")) {
    const [first, ...rest] = text.split("\n");
    return [first.trim(), rest.join(" ").trim()];
  }
  const words = text.split(/\s+/);
  if (words.length <= 1) return [text, ""];

  // Split near the middle so line 1 and line 2 stay balanced and staggered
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

export default function HeroSection({
  section,
  settings,
  children,
}: {
  section: PageSection;
  settings: SiteSettings;
  children?: React.ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const isMobile = useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    getMobileViewportServerSnapshot
  );

  const motionOn = isMotionEnabled(settings);
  const [line1, line2] = splitHeroHeading(section.heading || "");
  const heroSources = getResponsiveImageSources({
    desktopUrl: section.media_url,
    mobileUrl: section.mobile_media_url,
    desktopWidth: 1920,
    mobileWidth: 1080,
    fallbackKey: "section:hero",
    mobileFallbackKey: "section:hero:mobile",
  });

  const activeFluidUrl =
    isMobile === null
      ? ""
      : isMobile
        ? heroSources.mobileSrc
        : heroSources.desktopSrc;

  const [fluidReadyUrl, setFluidReadyUrl] = useState<string | null>(null);
  const handleFluidReady = useCallback(() => {
    if (activeFluidUrl) {
      setFluidReadyUrl(activeFluidUrl);
    }
  }, [activeFluidUrl]);
  const fluidReady = Boolean(activeFluidUrl && fluidReadyUrl === activeFluidUrl);
  const hasHeroMedia = Boolean(heroSources.desktopSrc || heroSources.mobileSrc);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[85vh] lg:min-h-screen bg-[var(--canvas-black,#000000)] text-[#dbdbd7] flex flex-col justify-between overflow-hidden"
    >
      {/* Background Portrait + Interactive WebGL Fluid Distortion */}
      {hasHeroMedia && (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <ResponsiveImage
            desktopUrl={section.media_url}
            mobileUrl={section.mobile_media_url}
            desktopWidth={1920}
            mobileWidth={1080}
            fallbackKey="section:hero"
            mobileFallbackKey="section:hero:mobile"
            alt={section.heading || "Hero portrait"}
            loading="eager"
            fetchPriority="high"
            pictureClassName="block w-full h-full"
            className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
              motionOn && fluidReady ? "opacity-0" : "opacity-80"
            }`}
          />
          <HeroFluidCanvas
            imageUrl={activeFluidUrl}
            containerRef={sectionRef}
            enabled={motionOn}
            onReady={handleFluidReady}
          />
          {motionOn && <div aria-hidden="true" className="hero-grain" />}
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/80 via-[#000000]/25 to-[#000000]/50" />
        </div>
      )}

      {/* Header slot */}
      <div className="relative z-20">{children}</div>

      {/* Hero Display Headline & Bottom CTA */}
      <div className="relative z-10 px-6 pb-10 pt-8 lg:pl-[7.7vw] lg:pr-[2.6vw] lg:pt-0 lg:pb-[clamp(32px,7.5vh,56px)] flex flex-col justify-between flex-1">
        <div className="my-auto">
          {(() => {
            const rawScale = Number(section.meta_json?.heading_scale ?? 100);
            const scale = Number.isFinite(rawScale)
              ? Math.min(150, Math.max(50, rawScale))
              : 100;
            return (
              <h1
                style={
                  scale === 100
                    ? undefined
                    : {
                        fontSize: `calc(clamp(4.1rem,min(12.6vw,26.2vh),11.875rem) * ${scale / 100})`,
                      }
                }
                className="font-display font-semibold uppercase text-[var(--accent-lime,#d4ff00)] text-[clamp(4.1rem,min(12.6vw,26.2vh),11.875rem)] leading-[0.9em] tracking-[-0.07em]"
              >
                <span className="block">{line1}</span>
                {line2 && <span className="block lg:pl-[10.9vw]">{line2}</span>}
              </h1>
            );
          })()}
        </div>

        {section.cta_label &&
          section.cta_href &&
          (() => {
            const rawHref = section.cta_href.trim();
            const normalizedHref = /^www\./i.test(rawHref)
              ? `https://${rawHref}`
              : rawHref;
            const isExternal = /^(https?:|mailto:|tel:)/i.test(normalizedHref);
            const openNewTab =
              typeof section.meta_json?.cta_new_tab === "boolean"
                ? section.meta_json.cta_new_tab
                : isExternal;
            const ctaClasses =
              "group hero-cta-link inline-flex items-center gap-2 font-display text-[22px] lg:text-[clamp(21px,1.92vw,28px)] font-semibold leading-[1.08em] tracking-[-0.04em] uppercase text-[var(--accent-lime,#d4ff00)]";
            const ctaContent = (
              <>
                <RollingText
                  text={section.cta_label}
                  className="leading-[1.08em]"
                  enabled={motionOn}
                  triggerOnGroup
                />
                <ArrowUpRight
                  strokeWidth={2.4}
                  className={`w-5 h-5 lg:w-[0.95em] lg:h-[0.95em] shrink-0 ${
                    motionOn ? "hero-cta-arrow" : ""
                  }`}
                />
              </>
            );
            return (
              <div className="pt-2 lg:pt-0">
                {isExternal || openNewTab ? (
                  <a
                    href={normalizedHref}
                    target={openNewTab ? "_blank" : undefined}
                    rel={openNewTab ? "noopener noreferrer" : undefined}
                    className={ctaClasses}
                  >
                    {ctaContent}
                  </a>
                ) : (
                  <Link href={normalizedHref} className={ctaClasses}>
                    {ctaContent}
                  </Link>
                )}
              </div>
            );
          })()}
      </div>
    </section>
  );
}
