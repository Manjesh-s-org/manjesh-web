"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const COVER_MS = 320; // fade-to-dark before navigating
const REVEAL_MS = 520; // fade back in on the new page

/**
 * Cross-page transition seen in the desktop and mobile recordings: the
 * current page dims to near-black, the route changes, and the new page fades
 * in. A single delegated click listener (no per-link handlers).
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [covered, setCovered] = useState(false);
  const pendingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);

  function clearTimers() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (fallbackRef.current !== null) {
      window.clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
  }

  // Route changed -> reveal new page.
  useEffect(() => {
    clearTimers();
    pendingRef.current = false;
    const raf = requestAnimationFrame(() => setCovered(false));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  useEffect(() => {
    function onPopState() {
      clearTimers();
      pendingRef.current = false;
      setCovered(false);
    }

    function onClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        pendingRef.current
      ) {
        return;
      }
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      pendingRef.current = true;
      setCovered(true);
      clearTimers();
      timerRef.current = window.setTimeout(() => {
        router.push(url.pathname + url.search + url.hash);
        fallbackRef.current = window.setTimeout(() => {
          pendingRef.current = false;
          setCovered(false);
        }, 1500);
      }, COVER_MS);
    }

    // Capture phase so we run before next/link's own handler.
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      clearTimers();
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, [router]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[90] bg-[#0f0f0f] pointer-events-none"
      style={{
        opacity: covered ? 1 : 0,
        pointerEvents: covered ? "auto" : "none",
        transition: `opacity ${covered ? COVER_MS : REVEAL_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        willChange: "opacity",
      }}
    />
  );
}
