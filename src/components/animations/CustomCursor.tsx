"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [data-cursor="pointer"]';

/**
 * Aesthetic round custom cursor for fine-pointer (desktop) devices.
 * Uses a crisp inner dot + smoothly lagging outer ring with mix-blend-difference
 * so it remains legible across dark (#000/#0f0f0f), stone (#dbdbd7), and lime (#d4ff00) sections.
 */
export default function CustomCursor({ enabled = true }: { enabled?: boolean }) {
  const prefersReduced = useReducedMotion();
  const active = enabled && !prefersReduced;

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!active) return;
    if (typeof window === "undefined") return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    document.documentElement.classList.add("has-custom-cursor");

    const target = { x: -100, y: -100 };
    const dotPos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let isVisible = false;
    let rafId = 0;

    function onMouseMove(e: MouseEvent) {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!isVisible) {
        isVisible = true;
        dotPos.x = target.x;
        dotPos.y = target.y;
        ringPos.x = target.x;
        ringPos.y = target.y;
        setVisible(true);
      }
      const el = e.target as Element | null;
      setHovering(Boolean(el?.closest(INTERACTIVE_SELECTOR)));
    }

    function onMouseLeave() {
      isVisible = false;
      setVisible(false);
    }

    function onMouseDown() {
      setPressed(true);
    }

    function onMouseUp() {
      setPressed(false);
    }

    function tick() {
      // Inner dot tracks closely; outer ring trails smoothly for a fluent feel
      dotPos.x += (target.x - dotPos.x) * 0.42;
      dotPos.y += (target.y - dotPos.y) * 0.42;
      ringPos.x += (target.x - ringPos.x) * 0.16;
      ringPos.y += (target.y - ringPos.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Lagging outer ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 -ml-[18px] -mt-[18px] h-9 w-9 rounded-full mix-blend-difference will-change-transform"
      >
        <div
          className={`h-full w-full rounded-full border border-[#ffffff]/70 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            pressed ? "scale-75" : hovering ? "scale-150 bg-[#ffffff]/10" : "scale-100"
          }`}
        />
      </div>

      {/* Crisp inner round dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-[4px] -mt-[4px] h-2 w-2 rounded-full mix-blend-difference will-change-transform"
      >
        <div
          className={`h-full w-full rounded-full bg-[#ffffff] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            pressed ? "scale-75" : hovering ? "scale-0" : "scale-100"
          }`}
        />
      </div>
    </div>
  );
}
