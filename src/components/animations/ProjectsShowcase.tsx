"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import type { ProjectItem } from "@/types/cms";

/** Scroll distance (in svh) of the pinned heading + card-grow scrub. */
const SCRUB_SVH = 260;
const GROW_START = 0.04;
const GROW_END = 0.9;

/**
 * Card contents. All type is sized in container-query units (cqw) so the
 * text scales together with the card while it grows, exactly like the
 * original where the card artwork (with its labels) scales as a unit.
 */
function ProjectCardBody({ project }: { project: ProjectItem }) {
  const hasImage = Boolean(
    project.thumbnail_url?.trim() || project.mobile_thumbnail_url?.trim()
  );
  const hasCategories = project.categories.length > 0;
  const hasYear = Boolean(project.year?.trim());
  const hasTitle = Boolean(project.title?.trim());
  const hasSubtitle = Boolean(project.subtitle?.trim());

  return (
    <>
      {hasImage && (
        <ResponsiveImage
          desktopUrl={project.thumbnail_url}
          mobileUrl={project.mobile_thumbnail_url}
          desktopWidth={1600}
          mobileWidth={900}
          desktopSizes="100vw"
          mobileSizes="100vw"
          alt={project.title || "Project"}
          loading="lazy"
          draggable={false}
          pictureClassName="absolute inset-0 block h-full w-full"
          className="h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f]/55 via-transparent to-[#0f0f0f]/20" />

      {(hasCategories || hasYear) && (
        <div
          className={`absolute inset-x-0 top-0 flex items-start ${
            hasCategories ? "justify-between" : "justify-end"
          } p-[5cqw] lg:p-[2.6cqw]`}
        >
          {hasCategories && (
            <div className="flex flex-col font-display uppercase leading-[1.1] text-[#dbdbd7] text-[3.3cqw] lg:text-[1cqw]">
              {project.categories.map((cat) => (
                <span key={cat}>{cat}</span>
              ))}
            </div>
          )}
          {hasYear && (
            <span className="font-display font-semibold uppercase leading-none tracking-[-0.04em] text-[#dbdbd7]/55 text-[6.5cqw] lg:text-[3.4cqw]">
              {project.year}
            </span>
          )}
        </div>
      )}

      {(hasTitle || hasSubtitle) && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-[2cqw] p-[5cqw] lg:flex-row lg:items-end lg:gap-[2.4cqw] lg:p-[2.6cqw]">
          {hasTitle && (
            <h3 className="font-display font-semibold uppercase leading-[0.92] tracking-[-0.04em] text-[#dbdbd7] text-[12cqw] lg:text-[5.4cqw]">
              {project.title}
            </h3>
          )}
          {hasSubtitle && (
            <p className="font-body leading-[1.3] text-[#dbdbd7]/90 max-w-[55cqw] lg:max-w-[22cqw] text-[4cqw] lg:text-[1.15cqw] lg:pb-[0.5cqw]">
              {project.subtitle}
            </p>
          )}
        </div>
      )}

      <ArrowUpRight
        aria-hidden="true"
        strokeWidth={1.5}
        className="project-arrow absolute bottom-[5cqw] right-[5cqw] text-[#dbdbd7] lg:bottom-[2.6cqw] lg:right-[2.6cqw] h-[7cqw] w-[7cqw] lg:h-[2.4cqw] lg:w-[2.4cqw]"
      />
    </>
  );
}

function ProjectCardLink({
  project,
  className = "",
  style,
}: {
  project: ProjectItem;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-label={project.title}
      className={`group relative block overflow-hidden bg-[#1a1a1a] ${className}`}
      style={{ containerType: "size", ...style }}
    >
      <ProjectCardBody project={project} />
    </Link>
  );
}

function ScrubStage({
  progress,
  first,
  heading,
  as: Heading,
}: {
  progress: MotionValue<number>;
  first?: ProjectItem;
  heading: string[];
  as: "h1" | "h2";
}) {
  const wordLeft = useTransform(progress, [0, 1], ["0vw", "-85vw"]);
  const wordRight = useTransform(progress, [0, 1], ["0vw", "85vw"]);
  const grow = useTransform(progress, [GROW_START, GROW_END], [0, 1], {
    clamp: true,
  });
  const cardOpacity = useTransform(progress, [0, GROW_START], [0, 1], {
    clamp: true,
  });
  const width = useTransform(
    grow,
    (t) => `calc(var(--w0) * ${(1 - t).toFixed(4)} + 100vw * ${t.toFixed(4)})`
  );
  const height = useTransform(
    grow,
    (t) => `calc(var(--h0) * ${(1 - t).toFixed(4)} + 100svh * ${t.toFixed(4)})`
  );

  const hasHeading = Boolean(heading[0]?.trim() || heading[1]?.trim());

  return (
    <div className="sticky top-0 z-[1] flex h-[100svh] items-center justify-center overflow-hidden bg-[var(--canvas-dark,#0f0f0f)] [--w0:20vw] [--h0:36vw] lg:[--w0:14vw] lg:[--h0:6.2vw]">
      {hasHeading && (
        <Heading className="relative z-[1] w-fit font-display font-semibold uppercase leading-[1.06] tracking-[-0.06em] text-[#dbdbd7] text-[21vw] lg:text-[min(11.75vw,24.8svh)]">
          {heading[0] && (
            <motion.span style={{ x: wordLeft }} className="block will-change-transform">
              {heading[0]}
            </motion.span>
          )}
          {heading[1] && (
            <motion.span
              style={{ x: wordRight }}
              className="block pl-[0.54em] will-change-transform"
            >
              {heading[1]}
            </motion.span>
          )}
        </Heading>
      )}

      {first && (
        <motion.div
          style={{ width, height, opacity: cardOpacity }}
          className="absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2 will-change-[width,height]"
        >
          <ProjectCardLink project={first} className="h-full w-full" />
        </motion.div>
      )}
    </div>
  );
}

/**
 * Selected-projects experience reproduced from the recordings:
 *  1. A pinned heading whose two words slide apart (scroll-linked) while the
 *     first project card grows from a small rectangle to full-bleed.
 *  2. `stack`  (home):    remaining cards are full-viewport and sticky, each
 *                          sliding over the previous one.
 *     `grid`   (/projects): remaining cards sit in a 2-column grid.
 *
 * All scroll-linked values come from one `useScroll` (a single shared scroll
 * observer) and are applied via `transform`/size on a single element.
 */
export default function ProjectsShowcase({
  heading = "",
  projects,
  mode = "stack",
  enabled = true,
  as = "h2",
  header,
}: {
  heading?: string;
  projects: ProjectItem[];
  mode?: "stack" | "grid";
  enabled?: boolean;
  as?: "h1" | "h2";
  header?: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  const scrubRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: scrubRef,
    offset: ["start start", "end end"],
  });

  const lines = (heading || "").trim() ? (heading || "").split("\n") : [];
  const Heading = as;
  const [first, ...rest] = projects;

  if (projects.length === 0 && lines.length === 0 && !header) {
    return null;
  }

  // Reduced motion / animations disabled: no pinning, no scrub, same content.
  if (!enabled || prefersReduced) {
    return (
      <section className="relative bg-[var(--canvas-dark,#0f0f0f)] text-[#dbdbd7]">
        {header}
        {lines.length > 0 && (
          <div className="flex min-h-[60svh] items-center justify-center px-6 py-20 lg:px-[48px] lg:py-32">
            <Heading className="w-fit font-display font-semibold uppercase leading-[1.06] tracking-[-0.06em] text-[21vw] lg:text-[min(11.75vw,24.8svh)]">
              {lines[0] && <span className="block">{lines[0]}</span>}
              {lines[1] && <span className="block pl-[0.54em]">{lines[1]}</span>}
            </Heading>
          </div>
        )}
        {projects.length > 0 && (
          <div className="grid grid-cols-1 gap-4 px-4 pb-16 lg:grid-cols-2 lg:px-[24px]">
            {projects.map((p) => (
              <ProjectCardLink key={p.id} project={p} className="aspect-[4/5] lg:aspect-[16/10]" />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="relative bg-[var(--canvas-dark,#0f0f0f)] text-[#dbdbd7]">
      {header && <div className="absolute inset-x-0 top-0">{header}</div>}
      {/* Stack = pinned stage + (stack mode) the sticky cards. */}
      <div className="relative" style={{ minHeight: `${SCRUB_SVH}svh` }}>
        {/* Invisible scrub driver: progress 0 when the section reaches the
            top of the viewport, 1 when the next card starts entering. */}
        <div
          ref={scrubRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 w-px"
          style={{ height: `${SCRUB_SVH}svh` }}
        />

        <ScrubStage progress={scrollYProgress} first={first} heading={lines} as={as} />

        {mode === "stack" &&
          rest.map((project, i) => (
            <div
              key={project.id}
              className="sticky top-0 h-[100svh]"
              style={{
                zIndex: i + 2,
                marginTop: i === 0 ? `${SCRUB_SVH - 100}svh` : undefined,
              }}
            >
              <ProjectCardLink project={project} className="h-full w-full" />
            </div>
          ))}
      </div>

      {mode === "grid" && rest.length > 0 && (
        <div className="relative z-[2] grid grid-cols-1 gap-4 bg-[var(--canvas-dark,#0f0f0f)] px-4 pb-16 lg:grid-cols-2 lg:px-[24px]">
          {rest.map((project) => (
            <ProjectCardLink
              key={project.id}
              project={project}
              className="aspect-[4/5] lg:aspect-[16/10]"
            />
          ))}
        </div>
      )}
    </section>
  );
}
