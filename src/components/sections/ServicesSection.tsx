"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Eyebrow from "@/components/ui/Eyebrow";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { isMotionEnabled } from "@/lib/motion";
import type { PageSection, ServiceItem, SiteSettings } from "@/types/cms";

/** Width of the heading panel (vw) before the first service panel. */
const INTRO_VW = 56;

function ServicePanel({
  service,
  horizontal,
}: {
  service: ServiceItem;
  horizontal: boolean;
}) {
  return (
    <article
      className={`flex flex-col border-t border-[var(--border-muted,#5c5c5c)]/60 ${
        horizontal
          ? "lg:h-screen lg:w-[100vw] lg:shrink-0 lg:flex-row lg:border-t-0"
          : "lg:flex-row"
      }`}
    >
      {/* Image */}
      <div
        className={`relative h-[62svh] w-full overflow-hidden bg-[#1a1a1a] lg:h-auto lg:min-h-[70vh] ${
          horizontal ? "lg:w-[39vw] lg:shrink-0" : "lg:w-[39%] lg:shrink-0"
        }`}
      >
        <ResponsiveImage
          desktopUrl={service.image_url}
          mobileUrl={service.mobile_image_url}
          desktopWidth={1200}
          mobileWidth={900}
          desktopSizes="40vw"
          mobileSizes="100vw"
          fallbackKey={`service:${service.sequence_number}`}
          alt={service.title}
          loading="lazy"
          draggable={false}
          pictureClassName="absolute inset-0 block h-full w-full"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Text */}
      <div className="relative flex flex-1 flex-col justify-between gap-10 px-6 py-8 lg:px-[3vw] lg:py-[5vh]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-[2vw]">
          <div>
            <h3 className="font-display text-[44px] font-semibold uppercase leading-[1em] tracking-[-0.04em] sm:text-[56px] lg:text-[4.6vw]">
              {service.title}
            </h3>
            <div className="mt-3 h-[3px] w-[52px] bg-[var(--accent-lime,#d9ff1c)] lg:mt-[1.2vh] lg:w-[4.4vw]" />
          </div>

          <div className="flex flex-wrap gap-1.5 lg:max-w-[20vw] lg:justify-end">
            {service.features.map((feat) => (
              <span
                key={feat}
                className="rounded-none border border-[#0f0f0f]/40 bg-[var(--surface-light,#dbdbd7)] px-2 py-1 font-display text-[13px] uppercase leading-none text-[var(--canvas-dark,#0f0f0f)] lg:text-[0.8vw]"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>

        <p className="max-w-[34ch] indent-[2.2em] font-body text-[17px] leading-[1.4em] text-[#dbdbd7]/85 lg:max-w-[27vw] lg:text-[1.15vw]">
          {service.description}
        </p>

        <div className="flex items-end justify-between">
          <div>
            <p className="font-display text-[13px] uppercase text-[#dbdbd7]/70 lg:text-[0.8vw]">
              {service.price_label}
            </p>
            <p className="mt-1 font-display text-[30px] font-semibold uppercase leading-[1em] tracking-[-0.03em] lg:text-[1.8vw]">
              {service.price_amount}
            </p>
          </div>
          <span className="select-none font-display text-[72px] font-semibold leading-[0.85em] tracking-[-0.05em] text-[#dbdbd7]/25 lg:text-[9vw]">
            {service.sequence_number}
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * Services: on desktop the section is pinned and vertical scroll drives a
 * horizontal track (heading panel, then one 100vw panel per service). On
 * mobile (and with reduced motion / animations off) it is a plain vertical
 * stack, as in the mobile recording.
 */
export default function ServicesSection({
  section,
  services,
  settings,
}: {
  section?: PageSection;
  services: ServiceItem[];
  settings: SiteSettings;
}) {
  const prefersReduced = useReducedMotion();
  const horizontal = isMotionEnabled(settings) && !prefersReduced;
  const ref = useRef<HTMLElement>(null);
  const travelVw = Math.max(0, services.length * 100 + INTRO_VW - 100);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${travelVw}vw`]);

  return (
    <section
      ref={ref}
      className="relative bg-[var(--canvas-dark,#0f0f0f)] text-[var(--surface-light,#dbdbd7)]"
      style={
        horizontal
          ? ({
              "--svc-h": `calc(100vh + ${travelVw}vw)`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <div className={horizontal ? "lg:h-[var(--svc-h)]" : undefined}>
        <div
          className={
            horizontal ? "lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden" : undefined
          }
        >
          <motion.div
            style={horizontal ? ({ "--svc-x": x } as never) : undefined}
            className={
              horizontal
                ? "flex flex-col lg:h-full lg:w-max lg:flex-row lg:will-change-transform lg:[transform:translate3d(var(--svc-x),0,0)]"
                : "flex flex-col"
            }
          >
            {/* Heading panel */}
            <div
              className={`flex flex-col justify-between px-6 py-20 lg:px-[3vw] ${
                horizontal
                  ? "lg:h-screen lg:w-[56vw] lg:shrink-0 lg:py-[8vh]"
                  : "lg:py-32"
              }`}
            >
              {section?.eyebrow && <Eyebrow label={section.eyebrow} className="mb-4" />}
              <h2 className="max-w-6xl font-display font-semibold uppercase leading-[0.95em] tracking-[-0.05em] text-[clamp(3.6rem,20vw,6rem)] lg:text-[11.8vw]">
                {section?.heading || "END TO END SOLUTIONS"}
              </h2>
            </div>

            {services.map((service) => (
              <ServicePanel key={service.id} service={service} horizontal={horizontal} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
