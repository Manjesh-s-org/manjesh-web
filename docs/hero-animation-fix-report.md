# Hero Animation Fix Report

## 1. Original Animation Technique Identified
From inspecting the live reference (`https://td-axis.framer.website/`) and the supplied screen recording (`reference-videos/Screen Recording 2026-12-15 162804.mp4`):
- **No `<video>`, GIF, or CSS zoom/parallax is used on the portrait.**
- **WebGL 1 2D Navier-Stokes Fluid Distortion (`xt` Framer code component)**: The hero portrait is rendered onto a `<canvas>` using raw WebGL 1 (`OES_texture_float` + `OES_texture_float_linear`) with a 6-program fluid pipeline (Gaussian `splat` → `divergence` → Jacobi `pressure` → `gradientSubtract` → `advection` → `output` cover-UV distortion). Pointer movement injects velocity splats that create a broad liquid/underwater ripple across the portrait (e.g., over the cap and silhouette in `Screen Recording 2026-12-15 162804.mp4` at `00:02`–`00:03`) before dissipating smoothly back to rest.
- **Stepped Film-Grain Overlay (`vt` Framer code component)**: Layered above the canvas is a `400% × 400%` noise layer animated with stepped keyframes over an `8s` infinite loop, giving the hero a subtle living grain texture even when the pointer is stationary.
- **Headline & CTA**: The lime-green headline (`WE EVOLOVE / BRANDS FORWARD`) remains stationary above the portrait.

## 2. Original Media Asset
- **Portrait image**: `https://framerusercontent.com/images/rho2iJxmjId3hQNU4AJs2vYxeI.jpg` (already configured in the database `page_sections` seed for `/` hero).

## 3. Previous Implementation and Its Problem
- Initially, the hero portrait was a static `<img>` with no WebGL fluid distortion and no film-grain overlay.
- An intermediate edit added a vertical roll hover effect on the `<img>`, which did not match the underwater/liquid ripple visible in the reference.

## 4. New Implementation
- **[HeroFluidCanvas.tsx](file:///c:/Users/USER/OneDrive/Desktop/manjesh/src/components/animations/HeroFluidCanvas.tsx)**:
  - Implements the 6-shader WebGL 1 2D Navier-Stokes fluid simulation (`splat`, `divergence`, `pressure`, `gradientSubtract`, `advection`, `output`) with `OES_texture_float` (and `OES_texture_half_float` fallback).
  - Uses `object-fit: cover` UV mapping with `1.06×` overscan to prevent edge clamping, matched Y-axis fluid direction (`vec2(fluid.x, -fluid.y)`), broad Gaussian splat radius (`cursorSize = 0.0075`), and smooth dissipation (`0.975` / `0.97`).
  - Listens to `pointermove` and `touchmove` on the hero `<section>` so moving over the headline or header also drives the fluid ripple.
  - Respects `isMotionEnabled(settings)` and `useReducedMotion()`, with the underlying `<img>` always rendered as an instant, zero-CLS fallback.
- **[globals.css](file:///c:/Users/USER/OneDrive/Desktop/manjesh/src/app/globals.css) & [HeroSection.tsx](file:///c:/Users/USER/OneDrive/Desktop/manjesh/src/components/sections/HeroSection.tsx)**:
  - Added `.hero-grain` (`400% × 400%`, `8s steps(1, end) infinite` stepped SVG fractal-noise overlay at `opacity: 0.06`, disabled under `prefers-reduced-motion: reduce` or when motion is disabled).
  - Preserved all headline typography, positioning, color, navigation, CTA, and database-driven content.

## 5. Files Modified / Created
- Created: `src/components/animations/HeroFluidCanvas.tsx`
- Modified: `src/components/sections/HeroSection.tsx`
- Modified: `src/app/globals.css`

## 6. Technical Verification
- `npx.cmd tsc --noEmit`: Passed (`exit code 0`, 0 errors).
- `npm.cmd run lint`: Passed (`exit code 0`, 0 errors, 0 warnings).
- `npm.cmd run build`: Passed (`exit code 0`, 43 routes).

## 7. Desktop & Mobile Browser Test Results
- **Blocked / Visually Unverified in Browser**: Automated browser verification on `http://localhost:3001` could not run because Chrome's remote-debugging approval (`chrome_devtools` `list_pages`) timed out after 60s.
- **Remaining Difference / Note**: The film-grain overlay uses an inline SVG `feTurbulence` noise data URI rather than the external `256×256` Framer PNG (`rR6HYXBrMmX4cRpXfXUOvpvpB0.png`) to avoid an extra external asset dependency. Visual tuning of the fluid ripple (`cursorSize`, `cursorPower`, `distortionPower`) should be confirmed interactively in a browser.
