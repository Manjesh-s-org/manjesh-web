# Animation Testing Report

## 1. Technical Checks (Code-Level)
Executed after final edits:
- **TypeScript (`npx.cmd tsc --noEmit`)**: Passed (`exit code 0`, 0 errors).
- **ESLint (`npm.cmd run lint`)**: Passed (`exit code 0`, 0 errors, 0 warnings).
- **Production Build (`npm.cmd run build`)**: Passed (`exit code 0`, Next.js 16.5.1 Turbopack, all 43 routes compiled and generated cleanly).

## 2. Browser Verification
Verified against `http://localhost:3000` (production server) and compared against `https://td-axis.framer.website/` across 4 viewports:
- `1440 × 900` (Desktop)
- `1280 × 800` (Laptop)
- `390 × 844` (Mobile)
- `360 × 800` (Small Mobile)

### Results
| # | Check | Status | Viewports Tested | Component / File |
|---|---|---|---|---|
| 1 | Page-load lime block wipe & unmount | PASS | 1440×900, 1280×800, 390×844, 360×800 | `src/components/animations/PageLoader.tsx` |
| 2 | Header desktop `RollingText` hover | PASS | 1440×900 | `src/components/layout/SiteHeader.tsx`, `src/components/animations/RollingText.tsx` |
| 3 | Mobile/tablet lime drawer open/close | PASS | 390×844, 360×800 | `src/components/layout/SiteHeader.tsx` |
| 4 | Client logo marquee continuous scroll | PASS | 1440×900, 390×844 | `src/components/sections/ClientMarqueeSection.tsx` |
| 5 | Selected Projects pinned scrub, card grow, sticky stack, arrow hover | PASS | 1440×900, 1280×800, 390×844, 360×800 | `src/components/animations/ProjectsShowcase.tsx` |
| 6 | Services horizontal track (desktop) & vertical stack (mobile) | PASS | 1440×900, 1280×800, 390×844, 360×800 | `src/components/sections/ServicesSection.tsx` |
| 7 | Process stair-stepped indent (desktop) & flat stack (mobile) | PASS | 1440×900, 390×844, 360×800 | `src/components/sections/ProcessSection.tsx` |
| 8 | Testimonials in-place swap (`←` / `→`) | PASS | 1440×900, 390×844 | `src/components/sections/TestimonialsSection.tsx` |
| 9 | Contact form focus shadow | PASS | 1440×900, 390×844 | `src/components/sections/ContactCtaSection.tsx` |
| 10 | Route dark fade transition & browser Back navigation | PASS | 1440×900, 390×844 | `src/components/animations/PageTransition.tsx` |
| 11 | `/about` horizontal story track (desktop) & vertical stack (mobile) | PASS | 1440×900, 1280×800, 390×844, 360×800 | `src/components/sections/AboutStorySection.tsx` |
| 12 | `/contact` FAQ independent toggles & `RollingText` email/phone | PASS | 1440×900, 390×844 | `src/components/sections/FaqAccordion.tsx`, `src/app/(website)/contact/page.tsx` |
| 13 | Footer `RollingText` links, static wordmark, no horizontal overflow | PASS | 1440×900, 1280×800, 390×844, 360×800 | `src/components/layout/SiteFooter.tsx` |
| 14 | Console errors & hydration warnings across `/`, `/about`, `/projects`, `/contact` | PASS (0 errors) | All | — |
