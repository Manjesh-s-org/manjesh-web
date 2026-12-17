"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import RollingText from "@/components/animations/RollingText";
import HeroFluidCanvas from "@/components/animations/HeroFluidCanvas";
import { isMotionEnabled } from "@/lib/motion";
import { getOptimizedImageUrl } from "@/lib/media";
import type { PageSection, SiteSettings } from "@/types/cms";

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
  const [fluidReady, setFluidReady] = useState(false);
  const handleFluidReady = useCallback(() => setFluidReady(true), []);
  const motionOn = isMotionEnabled(settings);
  const [line1, line2] = splitHeroHeading(section.heading || "");
  const heroMediaUrl = getOptimizedImageUrl(section.media_url, {
    width: 1920,
    fallbackKey: "section:hero",
  });

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[85vh] lg:min-h-screen bg-[var(--canvas-black,#000000)] text-[#dbdbd7] flex flex-col justify-between overflow-hidden"
    >
      {/* Background Portrait + Interactive WebGL Fluid Distortion */}
      {heroMediaUrl && (
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroMediaUrl}
            alt={section.heading || "Hero portrait"}
            loading="eager"
            className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
              motionOn && fluidReady ? "opacity-0" : "opacity-80"
            }`}
          />
          <HeroFluidCanvas
            imageUrl={heroMediaUrl}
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
      <div className="relative z-10 px-6 lg:px-[48px] pb-10 lg:pb-14 pt-12 flex flex-col justify-end flex-1">
        <div className="my-auto py-8">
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
                        fontSize: `calc(clamp(4.1rem,13.2vw,11.875rem) * ${scale / 100})`,
                      }
                }
                className="font-display font-semibold uppercase text-[var(--accent-lime,#d4ff00)] text-[clamp(4.1rem,13.2vw,11.875rem)] leading-[0.9em] tracking-[-0.07em]"
              >
                <span className="block">{line1}</span>
                {line2 && <span className="block lg:pl-[16%]">{line2}</span>}
              </h1>
            );
          })()}
        </div>

        {section.cta_label && section.cta_href && (
          <div className="pt-4">
            <Link
              href={section.cta_href}
              className="inline-flex items-center gap-2 font-display text-[24px] lg:text-[28px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase text-[var(--accent-lime,#d4ff00)]"
            >
              <RollingText
                text={section.cta_label}
                enabled={isMotionEnabled(settings)}
              />
              <ArrowUpRight className="w-6 h-6 shrink-0" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
