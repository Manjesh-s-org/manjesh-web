"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import RollingText from "@/components/animations/RollingText";
import BrandMark from "@/components/layout/BrandMark";
import { isMotionEnabled } from "@/lib/motion";
import type { NavigationItem, SiteSettings } from "@/types/cms";

export default function SiteHeader({
  settings,
  headerNav,
  mobileNav,
  theme = "dark",
}: {
  settings: SiteSettings;
  headerNav: NavigationItem[];
  mobileNav: NavigationItem[];
  theme?: "dark" | "light" | "lime";
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const inkClass =
    theme === "dark" ? "text-[#dbdbd7]" : "text-[#0f0f0f]";

  return (
    <>
      <header className={`relative z-30 w-full ${inkClass}`}>
        <nav
          aria-label="Primary"
          className="w-full px-6 pt-6 pb-4 lg:px-[2.6vw] lg:pt-[18px] lg:pb-0 flex items-start justify-between gap-2 bg-transparent"
        >
          {/* Column 1: Brand Monogram (18% width, aligned top & bottom with 2 header lines) */}
          <div className="lg:w-[18%] shrink-0">
            <Link
              href="/"
              aria-label={settings.site_name}
              className="inline-flex items-start leading-none hover:opacity-80 transition-opacity"
            >
              <BrandMark settings={settings} variant="header" />
            </Link>
          </div>

          {/* Middle Group: Role Lines + Nav Links */}
          <div className="hidden lg:flex lg:flex-1 lg:items-start lg:gap-[80px]">
            {/* Column 2: Role Lines */}
            <div className="flex-[2]">
              <h3 className="font-display text-[clamp(21px,1.92vw,28px)] font-semibold leading-[1.08em] tracking-[-0.04em] uppercase">
                {settings.role_line_1}
              </h3>
              <h3 className="font-display text-[clamp(21px,1.92vw,28px)] font-semibold leading-[1.08em] tracking-[-0.04em] uppercase">
                {settings.role_line_2}
              </h3>
            </div>

            {/* Column 3: Vertical Nav Links (tight stack matching role line height) */}
            <div className="flex-1 flex flex-col items-start gap-0">
              {headerNav.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.open_in_new_tab ? "_blank" : undefined}
                  rel={item.open_in_new_tab ? "noopener noreferrer" : undefined}
                  className="inline-flex font-display text-[clamp(21px,1.92vw,28px)] font-semibold leading-[1.08em] tracking-[-0.04em] uppercase"
                >
                  <RollingText
                    text={item.label}
                    className="leading-[1.08em]"
                    enabled={isMotionEnabled(settings)}
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Column 4: Copyright (Desktop) */}
          <div className="hidden lg:block shrink-0 text-right pl-6">
            <span className="block font-display text-[clamp(21px,1.92vw,28px)] font-semibold leading-[1.08em] tracking-[-0.04em] uppercase">
              {settings.copyright_text}
            </span>
          </div>

          {/* Tablet/Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="lg:hidden font-display text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase min-h-[44px] min-w-[44px] flex items-center justify-end cursor-pointer"
          >
            MENU
          </button>
        </nav>
      </header>

      {/* Mobile / Tablet Acid-Lime Slide-In Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setDrawerOpen(false)}
              className="w-[13%] bg-[var(--backdrop-dark,#0505054d)] pt-6 pl-6"
            >
              <BrandMark settings={settings} className="text-[#dbdbd7]" />
            </motion.div>

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-[87%] bg-[var(--accent-lime,#d4ff00)] text-[#0f0f0f] flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-[22px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
                    {settings.role_line_1}
                  </p>
                  <p className="font-display text-[22px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
                    {settings.role_line_2}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="font-display text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase min-h-[44px] min-w-[44px] flex items-start justify-end cursor-pointer"
                >
                  CLOSE
                </button>
              </div>

              <nav aria-label="Mobile" className="flex flex-col gap-3 my-10">
                {mobileNav.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-[52px] font-semibold leading-[1em] tracking-[-0.04em] uppercase hover:opacity-70 transition-opacity"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="font-display text-[22px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
                {settings.copyright_text}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
