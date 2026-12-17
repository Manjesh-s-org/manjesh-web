# Page & Section Structure Inventory

## Global Chrome

### Header (`<nav>`)
- **Positioning**: `position: relative` (not sticky), `height: 144px` on desktop, `padding: 32px 48px 0`, `background: transparent`.
- **Desktop / Laptop (4 columns)**:
  1. Left: `TJ` SVG logo (`46×61`) → `/`
  2. Col 2: `FREELANCE CONSULTANT` / `CREATIVE DIRECTOR`
  3. Col 3: Vertical stack of rolling-hover links: `PROJECTS` (`/projects`), `ABOUT` (`/about`), `BLOG` (`/blog`), `CONTACT` (`/contact`)
  4. Right: `2026 ©`
- **Theme Variants**:
  - Light ink (`#dbdbd7`) on dark pages (`/`, `/projects`, `/blog`, `/projects/[slug]`, `/blog/[slug]`, `/404`).
  - Dark ink (`#0f0f0f`) on light/lime pages (`/about`, `/contact`).
- **Tablet / Mobile**: `TJ` logo left + `MENU` trigger right; opens `#d9ff1c` slide-in drawer from right.

### Footer (`<footer>`)
- **Surface**: `#dbdbd7`, text `#0f0f0f`, `padding: 32px 80px 20px` (desktop), `gap: 200px`, height `~641px`.
- **Top Row**: `TJ` logo | Role subtitle | Nav links (`PROJECTS`, `ABOUT`, `BLOG`, `CONTACT`) | Social links (`INSTAGRAM`, `TWITTER`, `TIKTOK`) | Direct contact (`INFO@TOMMY.STUDIO`, `0523999235`).
- **Bottom Row**: Full-width scaled `TOMMY JACOBSON` display wordmark.

---

## Route 1: `/` (Homepage)
1. **Hero Section (`#0f0f0f`)**: Full-viewport monochrome portrait (`rho2iJxmjId3hQNU4AJs2vYxeI.jpg`), 2-line `#d9ff1c` display headline (`WE EVOLOVE` / `BRANDS FORWARD`), bottom-left CTA (`PROJECTS 2022-2025 ↗` → `/projects`).
2. **Client Logo Marquee & Intro (`#dbdbd7`)**:
   - Ticker bar with `1px solid #5c5c5c` bottom border: `PROUDLY WROKED WITH` + 6–7 SVG client logos.
   - `INTRO` eyebrow (with `#d9ff1c` vertical bar) inside first-line indent of `80px` IBM Plex Sans statement.
   - Author bar below `1px solid #5c5c5c` divider: circular avatar + `TOMMY JACOBSON` / `CREATIVE DIRECTOR | LUMON` (left) + `#d9ff1c` closing quote SVG (right).
3. **Selected Projects (`#0f0f0f`)**:
   - `SELECTED` (left) / `PROJECTS` (right) `180px` heading.
   - 4 full-bleed padded project cards (`~787.5px` height): `FRINGE SPORTS`, `DRINK CO`, `SPREY ZEST`, `FAUXXX`. Tags top-left, year top-right, title + subtitle bottom-left.
4. **Services (`#0f0f0f`)**:
   - `SERVICES` eyebrow + `END TO END SOLUTIONS` (`180px`).
   - 4 stacked service blocks (`01 BRAND IDENTITY`, `02 DIGITAL DESIGN`, `03 CREATIVE DIRECTION`, `04 BRAND STRATEGY`): full-width portrait image, title + `#d9ff1c` underline, rectangular `#dbdbd7` tag pills, description, `STARTING FROM` + price bottom-left, oversized index `01`–`04` bottom-right.
5. **Process (`#2b2b2b`)**:
   - `PROCESS` eyebrow (left) + editorial paragraph (right).
   - 4 rows (`01 DISCOVERY`, `02 CONCEPT`, `03 EXECUTION`, `04 LAUNCH`): title + `#d9ff1c` underline + description (left), `01`–`04` index (right).
6. **Testimonials (`#dbdbd7`)**:
   - `TESTIMONIALS` eyebrow + `GOOD WORDS FROM MY CLIENTS` (`180px`).
   - Interactive 3-slide carousel with `←` / `→` square `#0f0f0f` buttons (`24×24` SVG arrows).
7. **Contact CTA / Form (`#0f0f0f` outer, `#d9ff1c` inner card)**:
   - Left: `HAVE A PROJECT IN MIND?` (`180px` `#0f0f0f`).
   - Right: helper copy + 4 fields (`NAME`, `COMPANY`, `EMAIL`, `MESSAGE`) + `BOOK A CALL` `#0f0f0f` submit button.
8. **Footer (`#dbdbd7`)**.

---

## Route 2: `/projects`
- Dark (`#0f0f0f`) canvas, light header.
- `SELECTED / PROJECTS` H1.
- Full list of `5` published project cards (includes `FORMULA VINTAGE` `2025` in addition to the 4 homepage projects).
- Contact CTA + Footer.

## Route 3: `/projects/[slug]`
- Full-bleed project hero image with project title (bottom-left) and white tag pills (bottom-right).
- Metadata bar: `INTRO`, `DELIVERABLES` (e.g., `BOOKING FLOW`, `MOBILE APP UI`, `ADMIN DASHBOARD`, `DESIGN TOKENS`), `TIMELINE` (e.g., `2 MONTHS, AUG 23`, `2024`), external CTA (`DOWNLOAD THE APP`).
- Editorial case-study sections (`2` content/media blocks).
- Client quote block (e.g., `DANA L / HEAD OF PRODUCT`).
- `YOU MIGHT ALSO LIKE` (4 other projects).
- Contact CTA + Footer.

## Route 4: `/about`
- Light (`#dbdbd7`) hero with dark header.
- `TOMMY / JACOBSON` display title (`mix-blend-mode: difference`) over monochrome portrait (`mjnO04DiymMWxKj9xBE79n0qM0A.jpg`), bottom-right tagline `SHAPING HOW BRANDS LOOK, SPEAK, AND EXIST`.
- Client Logo Marquee.
- `INTRO` + 4 key metrics (`350+ COMPLETED PROJECTS`, `20+ YEARS IN THE GAME`, `290+ HAPPY CLIENTS`, `25+ COUNTRIES SERVED`).
- `THE STORY` → `BUILT FOR CLARITY AND SCALE` (`01 AT THE BEGINING`, `02 HOW IT EVOLVED`).
- Testimonials Carousel.
- `BLOG` → `THOUGHTS FROM THE STUDIO` (4 post cards).
- Contact CTA + Footer.

## Route 5: `/blog`
- Dark (`#0f0f0f`) canvas, light header.
- `THOUGHTS FROM THE STUDIO` H1.
- 4 blog post cards linking to `/blog/[slug]`.
- Contact CTA + Footer.

## Route 6: `/blog/[slug]`
- Article title H1, author/meta (`GILL SANS.`, `PRODUCT DESIGNER.`), category tags (`BRANDING.`, `SOCIAL MEDIA.`, `TECH.`).
- Rich article body with headings, paragraphs, and bulleted lists.
- `YOU MIGHT ALSO LIKE` (3 other posts).
- Contact CTA + Footer.

## Route 7: `/contact`
- Full `#d9ff1c` acid-lime page with dark header.
- Direct contact info (`INFO@TOMMY.STUDIO`, `0523999235`).
- `HAVE A PROJECT IN MIND?` H1 + interactive contact form.
- `GOT A QUESTION?` 5-item interactive FAQ accordion.
- `THOUGHTS FROM THE STUDIO` blog section + Footer.

## Route 8: `/404`
- Dark (`#0f0f0f`) canvas, light header.
- `404` H1, `OOPS! LOOKS LIKE YOU’RE LOST. LET’S GET YOU BACK ON TRACK.`, `BACK HOME` CTA + Footer.
