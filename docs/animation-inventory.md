# Animation Inventory (observed from the four reference recordings)

Source: FFmpeg contact sheets (1 fps full runs; 2–5 fps on the load, menu and projects sequences). Times are read from frame spacing, so durations are ±0.1–0.2 s and easings are best-fit, not measured from CSS. The live Framer DOM could not be inspected (browser approval timed out), so no values come from computed styles. "Trigger" classes: **Load**, **Viewport**, **Scroll-progress**, **Sticky**, **Hover**, **Click**, **Continuous**.

| # | Section | Effect | Trigger | Initial → Final | Duration / ease / stagger | Repeat | Desktop vs mobile |
|---|---|---|---|---|---|---|---|
| 1 | Load | Black → solid lime screen → **lime block wipe** reveals hero | Load | Full-screen lime → no lime. Blocks vanish in steps (no fade) from bottom-left to top-right | ≈1 s black/lime hold, ≈0.8 s stepped wipe, jittered per-block delays | Once per hard load | Same effect; mobile blocks are narrower portrait cells |
| 2 | Hero | Headline, portrait, nav, "PROJECTS 2022-2025" | — | **Static** (visible under the wipe; no slide/fade on the text) | — | — | — |
| 3 | Header | Desktop nav links: per-character vertical roll | Hover | Text at y=0 → rolls up, duplicate rolls in | ≈0.3 s, per-char stagger ≈15 ms | Each hover | Desktop only |
| 4 | Header | Menu drawer: lime panel (~84 % wide) slides in from right, page behind dims; MENU ↔ CLOSE | Click | x:100 % → 0 | ≈0.35 s, ease-out; no item stagger | Open/close | Mobile/tablet only |
| 5 | Marquee | Client logos scroll right→left, seamless | Continuous | translateX 0 → −50 % | ≈26 s linear (≈70 px/s) | Infinite | Same |
| 6 | Intro | Paragraph, author row | — | **No entrance observed** (fully visible when it scrolls in) | — | — | — |
| 7 | Projects | Heading "SELECTED / PROJECTS" rises with scroll, **pins** centred | Sticky | — | ≈1 viewport of scroll | — | — |
| 8 | Projects | Words slide apart (left word → left, right word → right) while the first card appears at centre and **grows to full-bleed** | Scroll-progress (reverses when scrolling back) | Card ≈14 vw×6 vw (desktop) / ≈20 vw×36 vw (mobile) → 100 vw×100 vh; words 0 → off-screen | ≈1.6 viewports of scroll, ≈linear | Reversible | Different start size/aspect |
| 9 | Projects | **Sticky stack**: each full-viewport card pins, next card slides up over it | Sticky | — | Natural scroll | Reversible | Same on mobile |
| 10 | Projects | Arrow icon ↗ → → | Hover | 0° → 45° rotation | ≈0.35 s | Each hover | Desktop |
| 11 | /projects | Same pinned heading+grow, then **2-column grid** (1 col mobile) | Scroll-progress | — | — | — | Grid → 1 col |
| 12 | Services | Section pins; vertical scroll → **horizontal track**: heading panel (≈56 vw) then one 100 vw panel per service (image 39 vw left, text right: title, lime bar, tags top-right, description, "starting from", big number bottom-right) | Sticky + scroll-progress | translateX 0 → −(100·n−44) vw | Linear with scroll | Reversible | **Mobile: plain vertical stack** (image top, text below) |
| 13 | Process | Steps stair-stepped (each ≈10.6 vw further right), small step number top-right, lime bar under title | Static layout | — | — | — | No indent on mobile |
| 14 | Testimonials | Arrow buttons switch slide | Click | Opacity 0 → 1 in-place swap (headline, quote, author) | ≈0.22 s, ease-out-expo | Click | Same |
| 15 | Contact | Lime card inset on black (≈32 px margin); fields focus shadow | Focus | box-shadow none → 2px 2px 0 | ≈0.15 s | Each focus | Same |
| 16 | FAQ | **Independent** toggles (several open), first open by default; "+" → "–"; answer text is muted dark on lime | Click | height 0 → auto | ≈0.3 s | Click | Same |
| 17 | Footer | Static wordmark; nav, social, email & phone links roll on hover | Hover | — | as #3 | — | — |
| 18 | Route change | **Fade through dark**: page dims to near-black, new page fades in (also when a menu link is tapped) | Click (link) | opacity 1 → 0 → 1 | ≈0.32 s out, ≈0.52 s in | Every internal navigation | Same |
| 19 | About | "THE STORY / BUILT FOR CLARITY AND SCALE" horizontal story panels | Sticky + scroll-progress | translateX 0 → −(85·n+56−100) vw | Linear with scroll | Reversible | **Mobile: plain vertical stack** |

## Not observed / uncertainty
- Hero parallax or scroll-linked hero image changes: none visible.
- Entrance reveals on headings/paragraphs: none visible at 1–3 fps; very fast (<0.2 s) fades could be hidden by the sampling rate.
- Footer wordmark movement: none visible.
- Exact eases: approximated with `cubic-bezier(0.22,1,0.36,1)` (out-expo-like) for UI motion and linear for scroll-linked motion.
