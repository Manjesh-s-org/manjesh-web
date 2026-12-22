"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Eyebrow from "@/components/ui/Eyebrow";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { EASE_OUT_EXPO, isMotionEnabled } from "@/lib/motion";
import type { PageSection, SiteSettings, TestimonialItem } from "@/types/cms";

function LimeQuoteMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 28"
      fill="none"
      className="w-8 h-6 lg:w-9 lg:h-7 shrink-0 text-[var(--accent-lime,#d4ff00)]"
    >
      <path
        d="M0 0H14V14L8 28H1L6 14H0V0ZM22 0H36V14L30 28H23L28 14H22V0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function TestimonialsSection({
  section,
  testimonials,
  settings,
}: {
  section?: PageSection;
  testimonials: TestimonialItem[];
  settings: SiteSettings;
}) {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const animate = isMotionEnabled(settings) && !prefersReduced;

  const visibleTestimonials = testimonials.filter(
    (t) =>
      t.headline?.trim() ||
      t.quote?.trim() ||
      t.client_name?.trim() ||
      t.designation?.trim() ||
      t.avatar_url?.trim() ||
      t.mobile_avatar_url?.trim()
  );

  const total = visibleTestimonials.length;

  const prev = useCallback(() => {
    if (total <= 1) return;
    setIndex((i) => (i - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    if (total <= 1) return;
    setIndex((i) => (i + 1) % total);
  }, [total]);

  if (total === 0) return null;

  const current = visibleTestimonials[index % total];
  const hasMultiple = total > 1;
  const hasEyebrow = Boolean(section?.eyebrow?.trim());
  const hasHeading = Boolean(section?.heading?.trim());
  const hasHeader = hasEyebrow || hasHeading;
  const hasAvatar = Boolean(
    current.avatar_url?.trim() || current.mobile_avatar_url?.trim()
  );
  const hasHeadline = Boolean(current.headline?.trim());
  const hasQuote = Boolean(current.quote?.trim());
  const hasClientName = Boolean(current.client_name?.trim());
  const hasDesignation = Boolean(current.designation?.trim());
  const hasAuthor = hasClientName || hasDesignation;

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={section?.eyebrow || "Testimonials"}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)] px-3 md:px-10 lg:px-[80px] py-[100px] lg:py-[200px] focus:outline-none"
    >
      {/* Top Header: Eyebrow left, Display Heading right */}
      {hasHeader && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-14 lg:mb-24">
          {hasEyebrow && (
            <div className="lg:col-span-4">
              <Eyebrow label={section!.eyebrow!} />
            </div>
          )}
          {hasHeading && (
            <div className={hasEyebrow ? "lg:col-span-8" : "lg:col-span-12"}>
              <h2 className="font-display font-semibold uppercase text-[clamp(3.6rem,10.5vw,10.5rem)] leading-[0.94em] tracking-[-0.05em] max-w-[11ch]">
                {section!.heading}
              </h2>
            </div>
          )}
        </div>
      )}

      {/* Testimonial Content: Portrait left (when provided), Quote + Author + Controls right */}
      <div
        aria-live="polite"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch"
      >
        {/* Portrait */}
        {hasAvatar && (
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={animate ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                exit={animate ? { opacity: 0 } : undefined}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="relative w-full aspect-[4/5] max-w-[420px] lg:max-w-none overflow-hidden bg-[#1a1a1a]/10"
              >
                <ResponsiveImage
                  desktopUrl={current.avatar_url}
                  mobileUrl={current.mobile_avatar_url}
                  desktopWidth={800}
                  mobileWidth={640}
                  desktopSizes="(min-width: 1024px) 33vw, 420px"
                  mobileSizes="(max-width: 1023px) 420px, 100vw"
                  alt={current.client_name || "Client portrait"}
                  pictureClassName="block h-full w-full"
                  className="h-full w-full object-cover object-top"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* Quote & Footer */}
        <div
          className={`${
            hasAvatar ? "lg:col-span-8" : "lg:col-span-12"
          } flex flex-col justify-between gap-12 lg:gap-16`}
        >
          {(hasHeadline || hasQuote) && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={animate ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={animate ? { opacity: 0, y: -8 } : undefined}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              >
                {hasHeadline && (
                  <>
                    <h3 className="font-display text-[32px] sm:text-[40px] lg:text-[clamp(2.4rem,4.4vw,4.25rem)] font-semibold uppercase leading-[0.98em] tracking-[-0.04em] max-w-[18ch]">
                      {current.headline}
                    </h3>
                    <div className="mt-4 h-[3px] w-[52px] bg-[var(--accent-lime,#d9ff1c)] lg:mt-5 lg:w-[4.4vw]" />
                  </>
                )}
                {hasQuote && (
                  <p
                    className={`${
                      hasHeadline ? "mt-8 lg:mt-10" : ""
                    } max-w-[34ch] indent-[2.4em] font-body text-[19px] sm:text-[22px] lg:text-[clamp(1.3rem,1.9vw,1.9rem)] font-normal leading-[1.35em] tracking-[-0.02em] text-[#0f0f0f]/85`}
                  >
                    {current.quote}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Bottom Row: Lime Quote + Author left, Square Arrow Buttons right */}
          {(hasAuthor || hasMultiple) && (
            <div
              className={`flex items-end gap-6 pt-4 ${
                hasAuthor ? "justify-between" : "justify-end"
              }`}
            >
              {hasAuthor && (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={animate ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    exit={animate ? { opacity: 0 } : undefined}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    className="flex items-start gap-4"
                  >
                    <LimeQuoteMark />
                    <div>
                      {hasClientName && (
                        <p className="font-display text-[18px] lg:text-[20px] font-semibold uppercase leading-[1.1em] tracking-[-0.02em]">
                          {current.client_name}
                        </p>
                      )}
                      {hasDesignation && (
                        <p className="font-display text-[13px] lg:text-[14px] uppercase leading-[1.2em] text-[#0f0f0f]/70 mt-0.5">
                          {current.designation}
                        </p>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}

              {hasMultiple && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous testimonial"
                    className="w-11 h-11 lg:w-12 lg:h-12 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)] flex items-center justify-center rounded-none hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next testimonial"
                    className="w-11 h-11 lg:w-12 lg:h-12 bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)] flex items-center justify-center rounded-none hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
