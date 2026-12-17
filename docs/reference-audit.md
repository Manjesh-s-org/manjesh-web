# Reference Website Audit — `https://td-axis.framer.website/`

## 1. Audit Overview
- **Reference URL**: `https://td-axis.framer.website/`
- **Brand / Persona**: Tommy Jacobson (`TJ`) — Freelance Consultant & Creative Director (`CREATIVE DIRECTOR | LUMON`)
- **Inspection Method**: Automated headless Chrome inspection via Chrome DevTools across desktop (`1440×900`), laptop (`1280×800`), tablet (`768×1024`), mobile (`390×844`), and small mobile (`360×800`).
- **Scope Inspected**:
  - Full homepage scroll (`/`), exceeding `16,384px` total height due to tall scroll-driven sections.
  - All primary navigation routes: `/projects`, `/about`, `/blog`, `/contact`.
  - Dynamic detail routes: `/projects/fringe-sports`, `/blog/the-anatomy-of-a-strong-brand-launch`.
  - Error route: `/404` (tested via `/nonexistent-page-404`).
  - Interactive states: testimonial carousel (`←` / `→` across all 3 slides), contact form fields & validation attributes, FAQ accordion on `/contact`, mobile `MENU` / `CLOSE` drawer.

## 2. Design Language & Aesthetic Direction
The site uses a high-contrast brutalist-editorial portfolio aesthetic built around three alternating surface palettes:
- **Canvas Dark (`#0f0f0f`)** for Hero, Selected Projects, Services, Contact outer frame, `/projects`, `/blog`, `/404`.
- **Stone Off-White (`#dbdbd7`)** for Client Logo Marquee, Intro, Testimonials, Footer, and `/about` hero.
- **Acid Lime / Chartreuse (`#d9ff1c`)** for high-impact display accents, eyebrow bars, quotation marks, Contact CTA card, `/contact` page background, and mobile navigation drawer.
- **Secondary Charcoal (`#2b2b2b` / `#262626`)** for the Process section.

Key visual signatures:
- Zero border-radius (`0px`) on buttons, form inputs, service tag pills, and cards (except circular author/testimonial avatars).
- Oversized condensed uppercase `Antonio` display headings (`180px`–`190px`) paired with editorial `IBM Plex Sans` (`80px` intro/process statements, `18px` body/inputs).
- Minimalist 4-column relative header (`TJ` SVG mark, role label, vertical rolling-text nav, `2026 ©`) that adapts color (`#dbdbd7` vs `#0f0f0f`) based on page background.

## 3. Discovered Routes
1. `/` — Homepage (8 major sections + Footer)
2. `/projects` — Projects archive (`5` projects)
3. `/projects/[slug]` — Case study detail (tested `/projects/fringe-sports`)
4. `/about` — About / Studio story, stats, testimonials, blog preview
5. `/blog` — Journal / Blog index (`4` posts)
6. `/blog/[slug]` — Blog article detail (tested `/blog/the-anatomy-of-a-strong-brand-launch`)
7. `/contact` — Contact page with form + 5-item FAQ accordion + blog preview
8. `/404` — Custom 404 page

## 4. What Could Not Be Exhaustively Inspected
- Individual detail pages for the remaining 4 project slugs (`/projects/drink-co`, `/projects/sprey-zest`, `/projects/fauxxx`, `/projects/formula-vintage`) and remaining 3 blog slugs (`/blog/the-power-of-product-design-that-gets-out-of-the-way`, `/blog/don-t-just-post-campaign`, `/blog/why-your-brand-isn-t-just-a-logo`) were not individually opened; their card data and URLs were verified from `/`, `/projects`, and `/blog`.
- Exact Framer proprietary curve parameters inside minified Framer runtime bundles (recreated using equivalent Framer Motion springs/easings and CSS keyframes).

## 5. Key Technical Risks & Mitigations
1. **Scroll-Driven Tall Sections & Performance**: Reference uses Lenis + tall scroll containers. We will use native smooth scroll / lightweight Lenis + `framer-motion` `useScroll`/`useTransform` with GPU-composited `transform`/`opacity` and `prefers-reduced-motion` support so mobile performance remains high.
2. **100% Database-Driven Requirement**: Zero hardcoded website copy. Every section, project, service, process step, testimonial, blog post, FAQ, stat, navigation item, SEO record, and design/animation setting will be stored in TiDB Cloud and editable via `/admin`.
3. **Free-Tier TiDB & Vercel Limits**: Use a singleton conservative `mysql2/promise` pool (`connectionLimit: 3–5`), indexed queries, and Next.js `unstable_cache` / `revalidateTag` on public reads with instant tag revalidation on admin mutations.
