"use client";

import { useReducedMotion } from "framer-motion";

/**
 * Recreates Framer's RollingTextHover_Prod vertical character-staggered roll on hover.
 */
export default function RollingText({
  text,
  className = "",
  enabled = true,
  triggerOnGroup = false,
}: {
  text: string;
  className?: string;
  enabled?: boolean;
  triggerOnGroup?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const animate = enabled && !prefersReduced;

  if (!animate) {
    return <span className={className}>{text}</span>;
  }

  const chars = Array.from(text);
  const hasLeading = /\bleading-/.test(className);
  const hoverTransformClass = triggerOnGroup
    ? "group-hover:-translate-y-full group-focus-visible:-translate-y-full group-hover/roll:-translate-y-full"
    : "group-hover/roll:-translate-y-full";

  return (
    <span
      className={`group/roll relative inline-flex overflow-hidden ${hasLeading ? "" : "leading-[1.1em]"} ${className}`.trim()}
    >
      <span className="inline-flex">
        {chars.map((char, i) => (
          <span
            key={`a-${i}`}
            style={{ transitionDelay: `${i * 15}ms` }}
            className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverTransformClass}`}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
      <span
        aria-hidden="true"
        className="inline-flex absolute left-0 top-0 translate-y-full"
      >
        {chars.map((char, i) => (
          <span
            key={`b-${i}`}
            style={{ transitionDelay: `${i * 15}ms` }}
            className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverTransformClass}`}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </span>
  );
}
