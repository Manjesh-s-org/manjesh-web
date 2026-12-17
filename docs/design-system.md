# Design System Audit

## 1. Color Palette & Tokens

| Token Name | Hex / Value | Usage |
|---|---|---|
| `--color-canvas-dark` | `#0f0f0f` (`rgb(15, 15, 15)`) | Primary dark background (Hero, Projects, Services, Contact outer, `/projects`, `/blog`, `/404`), primary dark ink on light/lime surfaces, text selection bg |
| `--color-surface-charcoal` | `#2b2b2b` / `#262626` | Process section background |
| `--color-surface-light` | `#dbdbd7` (`rgb(219, 219, 215)`) | Stone off-white surface (Marquee, Intro, Testimonials, Footer, `/about`), light ink on dark surfaces, service tag pill bg |
| `--color-accent-lime` | `#d9ff1c` | Acid lime / chartreuse: Hero display text, Hero CTA, eyebrow vertical bars, closing quote mark, service/process underlines, Contact card & `/contact` bg, mobile drawer bg, text selection ink |
| `--color-border-muted` | `#5c5c5c` | `1px` horizontal dividers (marquee bottom, intro author bar) |
| `--color-ink-muted` | `#7a7a7a` / `#6e6e6e` | Secondary metadata, oversized `01`–`04` indices, project year |

## 2. Layout & Container Geometry
- **Desktop Viewport Reference**: `1440px` wide.
- **Header**: `height: 144px`, `padding: 32px 48px 0`, `gap: 8px`, transparent bg, no border, no backdrop-filter.
- **Footer**: `padding: 32px 80px 20px`, `gap: 200px` between top nav row and bottom wordmark, `~641px` height.
- **Project Cards**: Full-bleed padded cards (`~787.5px` height at `1440px` desktop), dark gradient/scrim overlay for legible white/stone typography.
- **Section Spacing**: Generous vertical rhythm (`120px`–`180px` section padding on desktop, scaling down on tablet/mobile).

## 3. Borders, Radii & Shadows
- **Border Radius**: `0px` across buttons (`BOOK A CALL`), form inputs, service tag pills, testimonial nav buttons (`←` / `→`), and project cards.
- **Circular Elements**: Author avatar (`6qZGSKq9vol5yMLVhkaptucBWW4.png`) and testimonial avatars (`rounded-full`).
- **Form Inputs**:
  - Border: `1px solid #0f0f0f`
  - Background: `transparent`
  - Padding: `12px`
  - Focus state: `box-shadow: 2px 2px 0px 0px #0f0f0f` (brutalist offset shadow), `outline: none`.
- **Submit Button (`BOOK A CALL`)**:
  - Background: `#0f0f0f`, Text: `#dbdbd7` (or `#d9ff1c` on hover), `height: 56px`, `padding: 10px 0 13px`, `border-radius: 0px`.

## 4. Eyebrow & Accent Patterns
- **Section Eyebrow**: `16px` uppercase `Antonio` (`line-height: 1.1em`), paired with a `2px`–`3px` wide vertical `#d9ff1c` bar on its left.
- **Service & Process Title Accent**: Short horizontal `#d9ff1c` underline bar directly beneath the title (`BRAND IDENTITY`, `DISCOVERY`, etc.).
- **Blend Mode**: `/about` hero uses `mix-blend-mode: difference` on the `TOMMY / JACOBSON` display heading over the monochrome portrait.
