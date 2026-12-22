"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Eyebrow from "@/components/ui/Eyebrow";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { isMotionEnabled } from "@/lib/motion";
import type { PageSection, SiteSettings } from "@/types/cms";

/** Width of the intro heading panel (vw) before the story panels. */
const INTRO_VW = 50;
/** Width of the tall vertical feature image panel (vw) matching Framer .framer-jwo5wu-container. */
const IMAGE_VW = 44;
/** Width of each story panel (vw) on desktop. */
const PANEL_VW = 76;

interface StoryEntry {
  indexLabel: string;
  title: string;
  body: string;
}

function parseEntryTitle(
  rawTitle: string | null | undefined,
  fallbackIndex: number
): { indexLabel: string; title: string } {
  const trimmed = (rawTitle || "").trim();
  const match = trimmed.match(/^(\d{1,2})\s+(.+)$/);
  if (match) {
    return {
      indexLabel: match[1].padStart(2, "0"),
      title: match[2].trim(),
    };
  }
  return {
    indexLabel: String(fallbackIndex).padStart(2, "0"),
    title: trimmed,
  };
}

function shouldShowStoryImage(section: PageSection): boolean {
  if (section.meta_json?.show_story_image === false) return false;
  return Boolean(section.media_url?.trim() || section.mobile_media_url?.trim());
}

function buildStoryPanels(storySections: PageSection[]) {
  let runningCounter = 1;
  return storySections
    .map((st, idx) => {
      const entries: StoryEntry[] = [];

      if (st.subheading?.trim() || st.body?.trim()) {
        const parsed = parseEntryTitle(st.subheading, runningCounter);
        entries.push({
          indexLabel: parsed.indexLabel,
          title: parsed.title,
          body: (st.body || "").trim(),
        });
        runningCounter += 1;
      }

      const secondaryTitle =
        typeof st.meta_json?.secondary_title === "string"
          ? st.meta_json.secondary_title.trim()
          : "";
      const secondaryBody =
        typeof st.meta_json?.secondary_body === "string"
          ? st.meta_json.secondary_body.trim()
          : "";

      if (secondaryTitle || secondaryBody) {
        const parsed = parseEntryTitle(secondaryTitle, runningCounter);
        entries.push({
          indexLabel: parsed.indexLabel,
          title: parsed.title,
          body: secondaryBody,
        });
        runningCounter += 1;
      }

      return {
        section: st,
        entries,
        showExtraImg: idx > 0 && shouldShowStoryImage(st),
      };
    })
    .filter((p) => p.entries.length > 0 || p.showExtraImg);
}

/**
 * About page "The Story" / "Key Roles & Achievements" section:
 * - Desktop: full-viewport sticky horizontal scroll track (vertically centered
 *   headline panel, tall vertical portrait feature image, followed by panels
 *   each supporting up to two stacked story entries), matching the reference.
 * - Mobile / reduced motion / animations off: clean vertical stack.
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

  const first = storySections[0];
  const hasIntroEyebrow = Boolean(first?.eyebrow?.trim());
  const hasIntroHeading = Boolean(first?.heading?.trim());
  const hasIntroPanel = hasIntroEyebrow || hasIntroHeading;
  const showLeadImage = first ? shouldShowStoryImage(first) : false;
  const panels = buildStoryPanels(storySections);
  const extraImageCount = panels.filter((p) => p.showExtraImg).length;
  const textPanelCount = panels.filter((p) => p.entries.length > 0).length;

  const totalImagePanels = (showLeadImage ? 1 : 0) + extraImageCount;
  const travelVw = Math.max(
    0,
    (hasIntroPanel ? INTRO_VW : 0) +
      totalImagePanels * IMAGE_VW +
      textPanelCount * PANEL_VW -
      100
  );

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${travelVw}vw`]);

  if (!first || (!hasIntroPanel && !showLeadImage && panels.length === 0)) {
    return null;
  }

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
            {/* Intro Panel: Eyebrow at top, main display title vertically centered */}
            {hasIntroPanel && (
              <div
                className={`flex flex-col px-6 py-20 lg:px-[48px] ${
                  horizontal
                    ? "lg:h-screen lg:w-[50vw] lg:shrink-0 lg:py-[8vh]"
                    : "lg:py-28"
                }`}
              >
                {hasIntroEyebrow && first.eyebrow && (
                  <Eyebrow label={first.eyebrow} className="mb-6 shrink-0" />
                )}
                {hasIntroHeading && first.heading && (
                  <div className="my-auto py-4">
                    <h2 className="font-display font-semibold uppercase text-[clamp(3.2rem,8.5vw,7.5rem)] leading-[0.95em] tracking-[-0.05em]">
                      {first.heading}
                    </h2>
                  </div>
                )}
              </div>
            )}

            {/* Lead Vertical Feature Image Panel */}
            {showLeadImage && (
              <div
                className={`relative overflow-hidden bg-[#1a1a1a] h-[56vh] sm:h-[68vh] ${
                  horizontal
                    ? "lg:h-screen lg:w-[44vw] lg:shrink-0"
                    : "lg:h-[75vh] w-full"
                }`}
              >
                <ResponsiveImage
                  desktopUrl={first.media_url}
                  mobileUrl={first.mobile_media_url}
                  desktopWidth={1200}
                  mobileWidth={900}
                  desktopSizes="45vw"
                  mobileSizes="100vw"
                  alt={first.heading || first.eyebrow || "About story"}
                  loading="lazy"
                  pictureClassName="block h-full w-full"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}

            {/* Story Panels (each panel renders up to 2 stacked numbered entries) */}
            {panels.map(({ section: st, entries, showExtraImg }) => (
              <div
                key={st.id}
                className={
                  horizontal ? "flex flex-col lg:flex-row lg:h-screen" : "flex flex-col"
                }
              >
                {entries.length > 0 && (
                  <article
                    className={`relative flex flex-col justify-center gap-12 lg:gap-[7vh] border-t border-[var(--border-muted,#5c5c5c)] px-6 py-16 lg:px-[4.5vw] lg:py-[8vh] ${
                      horizontal
                        ? "lg:h-screen lg:w-[76vw] lg:shrink-0 lg:border-t-0 lg:border-l"
                        : ""
                    }`}
                  >
                    {entries.map((entry, eIdx) => (
                      <div
                        key={`${st.id}-${eIdx}`}
                        className="flex items-start gap-5 sm:gap-8 lg:gap-[3.2vw]"
                      >
                        <span className="select-none shrink-0 font-display text-[48px] sm:text-[64px] lg:text-[5.2vw] font-semibold leading-[0.9] tracking-[-0.04em] text-[#dbdbd7]/25 w-[1.35em]">
                          {entry.indexLabel}
                        </span>

                        <div className="min-w-0 flex-1 space-y-4 lg:space-y-5">
                          {entry.title && (
                            <div>
                              <h3 className="font-display text-[30px] sm:text-[38px] lg:text-[3.8vw] font-semibold uppercase leading-[1em] tracking-[-0.04em] text-[var(--accent-lime,#d4ff00)]">
                                {entry.title}
                              </h3>
                              <div className="mt-3 h-[3px] w-[52px] bg-[var(--accent-lime,#d4ff00)] lg:w-[4.4vw]" />
                            </div>
                          )}

                          {entry.body && (
                            <p className="max-w-3xl font-body text-[17px] lg:text-[1.45vw] leading-[1.45em] text-[#dbdbd7]/90 whitespace-pre-line">
                              {entry.body}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </article>
                )}

                {showExtraImg && (
                  <div
                    className={`relative overflow-hidden bg-[#1a1a1a] h-[56vh] sm:h-[68vh] ${
                      horizontal
                        ? "lg:h-screen lg:w-[44vw] lg:shrink-0 lg:border-l lg:border-[var(--border-muted,#5c5c5c)]"
                        : "lg:h-[75vh] w-full"
                    }`}
                  >
                    <ResponsiveImage
                      desktopUrl={st.media_url}
                      mobileUrl={st.mobile_media_url}
                      desktopWidth={1200}
                      mobileWidth={900}
                      desktopSizes="45vw"
                      mobileSizes="100vw"
                      alt={st.subheading || st.heading || "Story media"}
                      loading="lazy"
                      pictureClassName="block h-full w-full"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
