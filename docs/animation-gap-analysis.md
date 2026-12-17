# Animation Gap Analysis

Evidence: four reference recordings, extracted with FFmpeg (bundled `imageio-ffmpeg` binary) into chronological contact sheets (1 fps full runs, 2–5 fps on key sequences) and inspected. The live Framer site could **not** be inspected in a browser (the Chrome DevTools remote-debugging approval timed out), so no DOM/computed-style data was read. Every number below is an estimate from video frames.

| File | Content | Size / Duration |
|---|---|---|
| `manjes 1.mp4` | Mobile: menu open/close, Projects, About, Blog, Contact pages | 576×1280, 65 s |
| `manjesh2.mp4` | Mobile: page load, hero → projects → services | 576×1280, 28 s |
| `Screen Recording …124808.mp4` | Desktop: home page top to bottom | 1918×1078, 65 s |
| `Screen Recording …125207.mp4` | Desktop: nav hover, page transitions, /projects, /about, /blog, /contact FAQ | 1912×1078, 104 s |

## 1. Existing implementation (before this task)

| Area | What existed |
|---|---|
| Smooth scroll | `SmoothScroll.tsx` – Lenis, global |
| Hero | `HeroSection.tsx` – `motion.span` slide-up + fade per headline line on mount |
| Nav | `RollingText.tsx` (CSS per-character roll on hover); mobile drawer with `AnimatePresence` slide-in |
| Marquee | CSS `animate-marquee` keyframes (`translate3d(-50%)`, hover pauses) |
| Text blocks | `TextStagger.tsx` – `whileInView` fade + slide + `clip-path` on intro/headings/process/testimonials/contact |
| Projects | `SelectedProjectsSection.tsx` – plain vertical list; `ParallaxImage.tsx` (`useScroll`, y ±6 %, scale 1.08) |
| Services / Process | Static vertical lists |
| Testimonials | `AnimatePresence` slide on arrows |
| FAQ | `AnimatePresence` height; **single-open** |
| Page load / route transitions | None |

## 2. Gaps

### Missing (visible in recordings, not implemented)
1. **Page-load lime block wipe** (black → lime → stepped block reveal bottom-left → top-right, ~0.8 s; desktop and mobile).
2. **Cross-page fade transition** (page dims to near-black ≈0.3 s, new page fades in ≈0.5 s). Also fires when a menu link is tapped.
3. **Projects pinned scrub**: "SELECTED / PROJECTS" is pinned; the two lines slide apart (left/right) while the first project card grows from a small centred rectangle to full-bleed.
4. **Projects sticky stack**: each following full-viewport card is pinned and the next slides over it.
5. **Services horizontal scroll**: pinned section; vertical scroll drives a horizontal track (heading panel, then one 100vw panel per service, image left + text right) on desktop.
6. **Process stair-step layout** (each step indented ~10 vw further than the previous).
7. FAQ answers should be **independently toggleable** (several open at once).
8. Project-card arrow turns ↗ → → on hover.

### Incorrect
| Item | Problem | Fix |
|---|---|---|
| Hero headline slide-up | Original headline is static and sits under the loader; the invented slide-up conflicted with the loader reveal | Removed; `hero_reveal_duration_ms` now drives loader wipe duration |
| `TextStagger` everywhere | No such entrance is visible in the recordings (intro, headings and process text are fully visible when they scroll in). It also rendered content invisible (`clip-path:100%`, `opacity:0`) until hydration, which is a flash/SEO/no-JS risk | Removed from the home page sections |
| Project hover | Title colour change + image zoom 1.05 not observed | Replaced with arrow rotation |
| Project cards | Static list with parallax | Replaced by the pinned/stacked layout |
| Process numbers | Large, bottom-right | Small, top-right as observed |

### Working and kept
Lenis, `RollingText` hover, marquee (26 s default ≈ observed ~70 px/s), mobile drawer (slide ≈0.35 s, observed), input focus shadow, testimonial slider.

## 3. Desktop vs mobile
| Effect | Desktop | Mobile |
|---|---|---|
| Menu | inline links with roll hover | lime panel (~84 % wide) slides in from right, ≈0.35 s |
| Projects pin start card | landscape ≈ 20 vw × 8.5 vw | portrait ≈ 20 vw × 36 vw |
| Services | horizontal pinned track | vertical: image on top, text below |
| Process | stair-step indent | no indent |

## 4. Conflicts identified
- `TextStagger` hides content via inline styles before hydration.
- `ParallaxImage` forced `scale:1.08` on every card, which would fight the card-grow effect.
- Sticky stacking requires no ancestor with `overflow` ≠ visible; `HeroSection` uses `overflow-hidden` only on the hero (OK), the new projects section must not.
- Two rAF loops are avoided: Lenis is the only rAF loop; all scroll-linked motion uses Framer's `useScroll` (single shared scroll observer).

## 5. Required fixes (implemented)
See `animation-implementation-report.md`.
