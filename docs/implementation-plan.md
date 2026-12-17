# Implementation Plan (14-Stage Execution)

1. **STAGE 1 — Reference Website Inspection**: Completed via Chrome DevTools across desktop, laptop, tablet, mobile, and small mobile.
2. **STAGE 2 — Design, Animation, Asset & Responsive Audits**: Documented in `docs/`.
3. **STAGE 3 — Technical Architecture & Database Schema**: Documented in `docs/technical-architecture.md`.
4. **STAGE 4 — Project Initialization & Dependencies**: Scaffold Next.js App Router + TypeScript + Tailwind CSS + Framer Motion + Lucide React + `mysql2` + `zod` + `cloudinary` + `lenis`. Configure `.env.example`.
5. **STAGE 5 — Database Migrations & Seed Data**: Write TiDB-compatible SQL migrations and idempotent seed script reproducing all reference copy, projects, services, process steps, testimonials, blog posts, FAQs, navigation, and media.
6. **STAGE 6 — Authentication & Admin Dashboard Foundation**: Implement `scrypt` auth, signed session cookies, rate-limited login, protected `/admin` layout, and overview dashboard.
7. **STAGE 7 — Complete Admin CRUD & Media Management**: Build working CRUD + reorder + publish/unpublish + confirmation dialogs for Pages/Sections, Projects, Services, Process, Testimonials, Client Logos, Blog, FAQs, Navigation/Socials, Media Library (Cloudinary + URL), SEO, Design/Animation Settings, and Contact Messages.
8. **STAGE 8 — Public Frontend Implementation**: Build pixel-accurate components for Header, Mobile Drawer, Hero, Marquee, Intro, Selected Projects, Services, Process, Testimonials Carousel, Contact Form, Footer, `/projects`, `/projects/[slug]`, `/about`, `/blog`, `/blog/[slug]`, `/contact`, and `/404`.
9. **STAGE 9 — Dynamic Database Integration**: Wire all public routes and components exclusively to TiDB queries with `unstable_cache` + tag revalidation.
10. **STAGE 10 — Animation & Interaction Refinement**: Implement `RollingTextHover`, `TextStagger`, `ParallaxImage`, infinite marquee, carousel transitions, FAQ accordion, and `prefers-reduced-motion`.
11. **STAGE 11 — Responsive & Mobile Optimization**: Verify all 5 viewports (`1440`, `1280`, `768`, `390`, `360`) with zero horizontal overflow.
12. **STAGE 12 — SEO, Accessibility & Security**: Dynamic `sitemap.xml`, `robots.txt`, Open Graph metadata, semantic HTML, focus states, security headers.
13. **STAGE 13 — Functional, Visual & Performance Testing**: Typecheck, lint, production build, DB/auth/CRUD verification, and browser visual comparison.
14. **STAGE 14 — Documentation & Deployment Readiness**: Complete `README.md` and `docs/*` guides.
