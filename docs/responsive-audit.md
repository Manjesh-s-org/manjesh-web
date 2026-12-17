# Responsive Behavior Audit

Inspected across 5 reference viewports:
1. **Desktop (`1440×900`)**
2. **Laptop (`1280×800`)**
3. **Tablet (`768×1024`)**
4. **Mobile (`390×844`)**
5. **Small Mobile (`360×800`)**

## Breakpoint Comparison Matrix

| Element | Desktop (`1440px`) & Laptop (`1280px`) | Tablet (`768px`) | Mobile (`390px`) & Small Mobile (`360px`) |
|---|---|---|---|
| **Navigation** | 4-column relative `<nav>` (`TJ`, Role, Vertical Links, `2026 ©`) | Compact 2-item bar: `TJ` (left) + `MENU` (right) | Compact 2-item bar: `TJ` (left) + `MENU` (right); opens `#d9ff1c` slide-in drawer (`~87%` width) |
| **Hero Display** | 2 lines (`WE EVOLOVE` / indented `BRANDS FORWARD`), `190px` | Wraps onto 4 lines (`WE / EVOLOVE / BRANDS / FORWARD`), scaled fluidly | 4-line stacked display text, `PROJECTS 2022-2025 ↗` pinned bottom-left, zero horizontal overflow |
| **Intro Statement** | `80px` IBM Plex Sans with first-line indent for `INTRO` eyebrow | Scaled fluidly (`~44px`–`56px`), eyebrow above or inline | Scaled (`~28px`–`34px`), `INTRO` eyebrow stacked cleanly above paragraph |
| **Project Cards** | Full-bleed `~787.5px` height, tags top-left, year top-right | Reduced height (`~520px`), proportional padding | Compact aspect (`~420px`–`480px`), readable title/tags, touch-friendly tap area |
| **Services** | Large portrait image + title + tag pills + description + bottom price/`01`–`04` | Stacked vertical layout, reduced image height | Single column, wrapped `#dbdbd7` tag pills, price & `01`–`04` legible |
| **Process** | Left eyebrow + right editorial lead; 2-column rows (`title + desc` vs `01`–`04`) | Stacked lead, compact row padding | Single-column rows with `01`–`04` badge aligned top-right or inline |
| **Testimonials** | `180px` heading + quote + author + `←` `→` buttons bottom-right | Stacked quote + `←` `→` controls | `~44px` heading, comfortable `44px+` touch targets for `←` `→` buttons |
| **Contact Card** | 2-column `#d9ff1c` card (Heading left, form right) | Stacked 1-column inside `#d9ff1c` card | Full-width `#d9ff1c` card, `16px+` inputs (prevents iOS zoom), `56px` `BOOK A CALL` button |
| **Footer** | 5-col top row (`padding: 32px 80px 20px`, `gap: 200px`) + giant `TOMMY JACOBSON` | Stacked link groups + scaled wordmark | Vertical link groups, `24px`–`32px` padding, fluid `TOMMY JACOBSON` wordmark |

## Mobile-First Engineering Rules
- `overflow-x: clip` on `main` / wrappers (never `overflow: hidden` on sticky ancestors).
- Minimum `44×44px` touch targets on `MENU`, `CLOSE`, carousel arrows, FAQ rows, and `BOOK A CALL`.
- Disable heavy scroll-parallax offsets on `< 768px` or `prefers-reduced-motion: reduce` to preserve 60fps scrolling.
