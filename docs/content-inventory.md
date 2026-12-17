# Content Inventory & Database CMS Mapping

Every piece of copy, media, navigation, and configuration below is stored in TiDB Cloud and editable via `/admin`.

## 1. Global Settings (`site_settings`)
- **Brand Name**: `TOMMY JACOBSON` (`TJ`)
- **Role Lines**: `FREELANCE CONSULTANT`, `CREATIVE DIRECTOR`
- **Copyright**: `2026 ©`
- **Email**: `INFO@TOMMY.STUDIO`
- **Phone**: `0523999235`
- **Footer Wordmark**: `TOMMY JACOBSON`
- **Design & Animation Tokens**: Colors (`#0f0f0f`, `#2b2b2b`, `#dbdbd7`, `#d9ff1c`, `#5c5c5c`), font choices, animation enablement & speed presets.

## 2. Navigation & Social Links (`navigation_items`, `social_links`)
- **Primary Nav**: `PROJECTS` (`/projects`), `ABOUT` (`/about`), `BLOG` (`/blog`), `CONTACT` (`/contact`)
- **Mobile Drawer**: `HOME` (`/`), `PROJECTS` (`/projects`), `ABOUT` (`/about`), `BLOG` (`/blog`), `CONTACT` (`/contact`)
- **Social Links**: `INSTAGRAM`, `TWITTER`, `TIKTOK`

## 3. Homepage Sections (`pages` + `page_sections`)
1. **Hero**: Heading `WE EVOLOVE` / `BRANDS FORWARD`, CTA `PROJECTS 2022-2025 ↗` → `/projects`, Image `hero-portrait`.
2. **Client Marquee**: Heading `PROUDLY WROKED WITH` + `client_logos` records.
3. **Intro**: Eyebrow `INTRO`, Statement `"I help brands define how they look, speak, and show up. As a freelance consultant and creative director, I shape strategy, identity, and digital work that holds up over time."`, Author `TOMMY JACOBSON`, Role `CREATIVE DIRECTOR | LUMON`, Avatar `tommy-avatar`.
4. **Selected Projects**: Heading `SELECTED / PROJECTS` → `projects` table (`featured = true`).
5. **Services**: Eyebrow `SERVICES`, Heading `END TO END SOLUTIONS` → `services` + `service_features`.
6. **Process**: Eyebrow `PROCESS`, Lead `"The process is built to move from clarity to execution without unnecessary back and forth..."` → `process_steps`.
7. **Testimonials**: Eyebrow `TESTIMONIALS`, Heading `GOOD WORDS FROM MY CLIENTS` → `testimonials`.
8. **Contact CTA**: Heading `HAVE A PROJECT IN MIND?`, Description `"Feel free to reach out and inquire about appointment or ask a question. Fill out the form with a short description of your idea, including placement and approximate size."`, CTA `BOOK A CALL`.

## 4. Relational Entity Seed Data
- **Projects (`projects` + `project_categories` + `project_media`)**:
  1. `FRINGE SPORTS` (`2024`, `/projects/fringe-sports`) — `STRATEGY`, `3D ASSETS`, `BRAND GUIDELINES`
  2. `DRINK CO` (`2025`, `/projects/drink-co`) — `NO CODE DEVELOPMENT`, `UX/UI`, `3D ASSETS`
  3. `SPREY ZEST` (`2025`, `/projects/sprey-zest`) — `STRATEGY`, `BRAND IDENTITY`, `PRODUCT EXPERIENCE`
  4. `FAUXXX` (`2026`, `/projects/fauxxx`) — `STRATEGY`, `3D ASSETS`, `BRAND GUIDELINES`
  5. `FORMULA VINTAGE` (`2025`, `/projects/formula-vintage`) — `STRATEGY`, `VISUAL IDENTITY`, `UX/UI`
- **Services (`services` + `service_features`)**:
  - `01` `BRAND IDENTITY` (`$3,000`)
  - `02` `DIGITAL DESIGN` (`$1,500`)
  - `03` `CREATIVE DIRECTION` (`$3,500`)
  - `04` `BRAND STRATEGY` (`$4,600`)
- **Process (`process_steps`)**:
  - `01` `DISCOVERY`, `02` `CONCEPT`, `03` `EXECUTION`, `04` `LAUNCH`
- **Testimonials (`testimonials`)**:
  - `NOAH MARCH` (`CO FOUNDER & CEO AT NU HOPE`)
  - `ELENA BROOKS` (`FOUNDER AT STUDIO VALE`)
  - `MARCUS LEE` (`CREATIVE DIRECTOR AT NORTHLINE`)
- **Blog (`blog_posts` + `blog_categories`)**:
  - `the-anatomy-of-a-strong-brand-launch`
  - `the-power-of-product-design-that-gets-out-of-the-way`
  - `don-t-just-post-campaign`
  - `why-your-brand-isn-t-just-a-logo`
- **FAQs (`faqs`)** (for `/contact`): 5 items.
- **About Stats (`about_stats`)**: `350+ COMPLETED PROJECTS`, `20+ YEARS IN THE GAME`, `290+ HAPPY CLIENTS`, `25+ COUNTRIES SERVED`.
