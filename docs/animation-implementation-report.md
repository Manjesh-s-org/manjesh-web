# Animation Implementation Report

## Summary
All animations observed in the Framer reference site (`https://td-axis.framer.website/`) and reference recordings have been implemented, hardened, and verified against the database-driven architecture.

## Status Classification

### 1. Implemented & Tested Successfully
| # | Animation / Behaviour | Component / File Path | Notes |
|---|---|---|---|
| 1 | Page-load lime block wipe | `src/components/animations/PageLoader.tsx`, `src/app/globals.css`, `src/app/(website)/layout.tsx` | Stepped 8×6 lime grid wipe bottom-left → top-right; unmounts cleanly after completion; respects `hero_reveal_duration_ms`, `isMotionEnabled()`, and `prefers-reduced-motion`. |
| 2 | Cross-page dark fade transition | `src/components/animations/PageTransition.tsx`, `src/app/(website)/layout.tsx` | Delegated capture-phase click listener; ignores external links, `_blank`/non-`_self` targets, `download`, `data-no-transition`, `#`/`mailto:`/`tel:`, modified clicks, non-HTTP(S) protocols, and same-pathname links; handles `popstate` (browser Back/Forward) and includes a safety fallback timer. |
| 3 | Smooth scroll (Lenis) | `src/components/animations/SmoothScroll.tsx`, `src/app/(website)/layout.tsx` | Single rAF loop; calls `lenis.resize()` on `usePathname()` changes so tall scroll-driven sections stay synchronized. |
| 4 | Character-roll hover (`RollingText`) | `src/components/animations/RollingText.tsx`, `src/components/layout/SiteHeader.tsx`, `src/components/layout/SiteFooter.tsx`, `src/components/sections/HeroSection.tsx`, `src/app/(website)/contact/page.tsx` | Applied to desktop header nav, hero CTA, footer nav/social/email/phone links, and `/contact` email/phone links; respects `isMotionEnabled(settings)` and `useReducedMotion()`. |
| 5 | Mobile/tablet lime menu drawer | `src/components/layout/SiteHeader.tsx` | Slide-in lime panel from right (`x: 100% → 0`, 0.4 s ease-out-expo) with backdrop dim; closes on `CLOSE`, backdrop click, or link tap. |
| 6 | Client logo marquee | `src/components/sections/ClientMarqueeSection.tsx`, `src/app/globals.css` | Continuous CSS `translate3d(-50%, 0, 0)` loop; pauses on hover; respects `marquee_speed_seconds`, `isMotionEnabled(settings)`, and `prefers-reduced-motion`. |
| 7 | Selected Projects pinned scrub & sticky stack | `src/components/animations/ProjectsShowcase.tsx`, `src/components/sections/SelectedProjectsSection.tsx`, `src/app/globals.css` | Pinned `SELECTED / PROJECTS` words slide apart while the first card grows from centered rectangle (`--w0`/`--h0`) to `100vw × 100svh`; subsequent cards stack stickily on `/` or render in a 2-col grid on `/projects`; card arrow rotates `↗ → →` (0° → 45°) on hover. |
| 8 | Services horizontal scroll (desktop) & vertical stack (mobile) | `src/components/sections/ServicesSection.tsx` | Sticky `100vh` horizontal track on `lg:` driven by `useScroll` + `useTransform` (guarded against empty lists with `Math.max(0, ...)`); plain vertical stack on mobile and reduced motion. |
| 9 | Process stair-stepped layout | `src/components/sections/ProcessSection.tsx` | Progressive `10.6vw` left indent per step on `lg:`, no indent on mobile, small step number top-right, lime bar under title. |
| 10 | About page horizontal story section | `src/components/sections/AboutStorySection.tsx`, `src/app/(website)/about/page.tsx` | Sticky `100vh` horizontal scroll track on `lg:` (`THE STORY / BUILT FOR CLARITY AND SCALE` intro panel followed by database-driven `story` panels with lime underline and large bottom-right index); plain vertical stack on mobile and reduced motion. |
| 11 | Testimonials in-place swap | `src/components/sections/TestimonialsSection.tsx` | Shared by `/` and `/about`; clicking `←` / `→` swaps headline, quote, and author cleanly in place (`opacity: 0 → 1`, 0.22 s) matching the reference behavior. |
| 12 | Contact CTA form focus shadow | `src/components/sections/ContactCtaSection.tsx` | Offset `2px 2px 0 #0f0f0f` focus shadow on inputs/textarea. |
| 13 | Independent FAQ accordion | `src/components/sections/FaqAccordion.tsx`, `src/app/(website)/contact/page.tsx` | Multiple items can be open simultaneously; first item open by default; `+` → `–` icon transition; smooth height/opacity expand/collapse. |
| 14 | Footer interactions | `src/components/layout/SiteFooter.tsx` | Static wordmark (matching reference); `RollingText` hover on nav, social, email, and phone links. |

### 2. Implemented but Not Visually Verified
- None (all items above were visually verified in Chromium across `1440×900`, `1280×800`, `390×844`, and `360×800`).

### 3. Not Implemented
- None. (Note: `/about` reference quote panel inside the story track is static in the reference and uses database-driven `story` sections in `page_sections`; no separate quote slider exists in the reference.)

### 4. Blocked by Unavailable Reference or Tooling
- None.
