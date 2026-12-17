"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Eyebrow from "@/components/ui/Eyebrow";
import { isMotionEnabled } from "@/lib/motion";
import type { PageSection, SiteSettings } from "@/types/cms";

/** Width of the intro heading panel (vw) before the story panels. */
const INTRO_VW = 56;
/** Width of each story panel (vw) on desktop. */
const PANEL_VW = 85;

function extractIndex(subheading: string | null, fallbackIndex: number): string {
  if (subheading) {
    const match = subheading.trim().match(/^(\d{1,2})\b/);
    if (match) return match[1].padStart(2, "0");
  }
  return String(fallbackIndex + 1).padStart(2, "0");
}

/**
 * About page "The Story" section:
 * - Desktop: full-viewport sticky horizontal scroll track (intro panel followed
 *   by one panel per story section), matching the reference Framer site.
 * - Mobile / reduced motion / animations off: plain vertical stack.
 */
export default function AboutStorySection({
  storySections,
  settings,
}: {
  storySections: PageSection[];
  settings: SiteSettings;
}) {
  const prefersReduced = useReducedMotion();
  const horizontal = isMotionEnabled(settings) && !prefersReduced;
  const ref = useRef<HTMLElement>(null);

  const travelVw = Math.max(0, storySections.length * PANEL_VW + INTRO_VW - 100);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${travelVw}vw`]);

  if (storySections.length === 0) return null;

  const first = storySections[0];

  return (
    <section
      ref={ref}
      className="relative bg-[var(--surface-charcoal,#2b2b2b)] text-[var(--surface-light,#dbdbd7)]"
      style={
        horizontal
          ? ({
              "--story-h": `calc(100vh + ${travelVw}vw)`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className={horizontal ? "lg:h-[var(--story-h)]" : undefined}>
        <div
          className={
            horizontal
              ? "lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden"
              : undefined
          }
        >
          <motion.div
            style={horizontal ? ({ "--story-x": x } as never) : undefined}
            className={
              horizontal
                ? "flex flex-col lg:h-full lg:w-max lg:flex-row lg:will-change-transform lg:[transform:translate3d(var(--story-x),0,0)]"
                : "flex flex-col"
            }
          >
            {/* Intro Panel */}
            <div
              className={`flex flex-col justify-between px-6 py-20 lg:px-[48px] ${
                horizontal
                  ? "lg:h-screen lg:w-[56vw] lg:shrink-0 lg:py-[8vh]"
                  : "lg:py-28"
              }`}
            >
              <Eyebrow label={first.eyebrow || "THE STORY"} className="mb-6" />
              <h2 className="font-display font-semibold uppercase text-[clamp(3.2rem,9vw,8rem)] leading-[0.95em] tracking-[-0.05em]">
                {first.heading || "BUILT FOR CLARITY AND SCALE"}
              </h2>
            </div>

            {/* Story Panels */}
            {storySections.map((st, idx) => {
              const indexLabel = extractIndex(st.subheading, idx);
              return (
                <article
                  key={st.id}
                  className={`relative flex flex-col justify-between border-t border-[var(--border-muted,#5c5c5c)] px-6 py-16 lg:px-[4vw] lg:py-[8vh] ${
                    horizontal
                      ? "lg:h-screen lg:w-[85vw] lg:shrink-0 lg:border-t-0 lg:border-l"
                      : ""
                  }`}
                >
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-[32px] lg:text-[4.2vw] font-semibold uppercase leading-[1em] tracking-[-0.04em] text-[var(--accent-lime,#d9ff1c)]">
                        {st.subheading}
                      </h3>
                      <div className="mt-3 h-[3px] w-[52px] bg-[var(--accent-lime,#d9ff1c)] lg:w-[4.4vw]" />
                    </div>

                    <p className="max-w-3xl font-body text-[18px] lg:text-[1.6vw] leading-[1.45em] text-[#dbdbd7]/90">
                      {st.body}
                    </p>
                  </div>

                  <div className="mt-10 flex items-end justify-end">
                    <span className="select-none font-display text-[72px] lg:text-[9vw] font-semibold leading-[0.85em] tracking-[-0.05em] text-[#dbdbd7]/20">
                      {indexLabel}
                    </span>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
