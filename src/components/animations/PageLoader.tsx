"use client";

import { useEffect, useMemo, useState } from "react";

const COLS = 5;
const HOLD_MS = 400; // solid lime hold before the 5-column wipe starts

/**
 * Initial page-load reveal matching Framer's `.framer-nbbMM` 5-column wipe:
 * 5 vertical 20%-width lime columns collapse sequentially upward from left to right.
 * Pure CSS animation driven by per-column delays so it plays before hydration.
 */
export default function PageLoader({ durationMs = 800 }: { durationMs?: number }) {
  const [done, setDone] = useState(false);
  const wipeMs = Math.max(200, durationMs);
  const colDuration = Math.round(wipeMs * 0.48);
  const staggerStep = Math.round((wipeMs * 0.52) / Math.max(1, COLS - 1));

  useEffect(() => {
    const totalMs = HOLD_MS + colDuration + staggerStep * (COLS - 1) + 120;
    const id = window.setTimeout(() => setDone(true), totalMs);
    return () => window.clearTimeout(id);
  }, [colDuration, staggerStep]);

  const columns = useMemo(
    () =>
      Array.from({ length: COLS }, (_, i) => ({
        key: i,
        delay: HOLD_MS + i * staggerStep,
      })),
    [staggerStep]
  );

  if (done) return null;

  return (
    <div aria-hidden="true" className="page-loader">
      {columns.map((col) => (
        <span
          key={col.key}
          className="page-loader-col"
          style={
            {
              animationDelay: `${col.delay}ms`,
              ["--col-duration" as string]: `${colDuration}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
