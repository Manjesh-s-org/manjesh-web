# Typography Audit

## 1. Font Families
Confirmed from Google Fonts network requests and computed styles:
1. **Display / Condensed Headings & UI Labels**: `Antonio` (weights `400`, `600`, Google Fonts `antonio/v22`)
   - OpenType features: `font-feature-settings: "blwf", "cv03", "cv04", "cv09", "cv11"`
   - Transform: `text-transform: uppercase`
2. **Editorial Body & Form Inputs**: `IBM Plex Sans` (variable weight `400`–`500`, Google Fonts `ibmplexsans/v23`)
3. **Supporting Fonts**: `Instrument Sans` (`instrumentsans/v4`), `Inter` (fallback)

Loaded via `next/font/google` (`Antonio`, `IBM_Plex_Sans`, `Instrument_Sans`) with CSS variables (`--font-antonio`, `--font-ibm-plex-sans`) for zero-CLS rendering.

## 2. Type Scale (Desktop `1440px`)

| Role | Font | Weight | Size | Line Height | Letter Spacing | Transform | Color |
|---|---|---|---|---|---|---|---|
| Hero Display (`WE EVOLOVE / BRANDS FORWARD`) | `Antonio` | `600` | `190px` | `0.9em` (`171px`) | `-0.07em` (`-13.3px`) | `uppercase` | `#d9ff1c` |
| Section Mega Heading (`SELECTED / PROJECTS`, `END TO END SOLUTIONS`, `GOOD WORDS...`, `HAVE A PROJECT...`) | `Antonio` | `600` | `180px` | `1em` (`180px`) | `-0.06em` (`-10.8px`) | `uppercase` | `#dbdbd7` / `#0f0f0f` |
| Process Step Title (`DISCOVERY`, `CONCEPT`, `EXECUTION`, `LAUNCH`) | `Antonio` | `600` | `108px` | `1em` (`108px`) | `-0.05em` (`-5.4px`) | `uppercase` | `#dbdbd7` |
| Editorial Statement (Intro, Process lead) | `IBM Plex Sans` | `500` | `80px` | `1.16em` (`92.8px`) | `-0.04em` (`-3.2px`) | `none` | `#0f0f0f` / `#dbdbd7` |
| Header / Nav / Meta H3 | `Antonio` | `600` | `28px` | `1.1em` (`30.8px`) | `-0.04em` (`-1.12px`) | `uppercase` | `#dbdbd7` / `#0f0f0f` |
| Form Inputs & Labels | `IBM Plex Sans` | `400` | `18px` | `1.2em` (`21.6px`) | `0em` | `none` | `#0f0f0f` |
| Eyebrow Labels (`INTRO`, `SERVICES`, `PROCESS`, `TESTIMONIALS`) | `Antonio` | `400` | `16px` | `1.1em` (`17.6px`) | `0em` | `uppercase` | `#0f0f0f` / `#dbdbd7` |

## 3. Special Typography Treatments
- **Text Fit (`Text_fit`)**: Hero display and Footer `TOMMY JACOBSON` wordmark scale fluidly to container width using `clamp()` / `vw` sizing on smaller viewports.
- **First-Line Indent**: Intro editorial statement (`80px` IBM Plex Sans) leaves space on the first line for the `INTRO` eyebrow badge.
- **Text Wrap**: Mega headings use `text-wrap: balance`.
