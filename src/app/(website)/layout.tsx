import { Suspense } from "react";
import { connection } from "next/server";
import SmoothScroll from "@/components/animations/SmoothScroll";
import PageLoader from "@/components/animations/PageLoader";
import PageTransition from "@/components/animations/PageTransition";
import CustomCursor from "@/components/animations/CustomCursor";
import { isMotionEnabled } from "@/lib/motion";
import { getSiteSettings } from "@/lib/services/public-data";

async function WebsiteThemeWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const settings = await getSiteSettings();
  const motionOn = isMotionEnabled(settings);

  const customCharcoal =
    settings.color_surface_charcoal &&
    settings.color_surface_charcoal.toLowerCase() !== "#2b2b2b"
      ? settings.color_surface_charcoal
      : undefined;
  const customLime =
    settings.color_accent_lime &&
    !["#d9ff1c", "#d4ff00"].includes(settings.color_accent_lime.toLowerCase())
      ? settings.color_accent_lime
      : undefined;

  return (
    <div
      style={
        {
          "--canvas-dark": settings.color_canvas_dark,
          ...(customCharcoal ? { "--surface-charcoal": customCharcoal } : {}),
          "--surface-light": settings.color_surface_light,
          ...(customLime ? { "--accent-lime": customLime } : {}),
          "--border-muted": settings.color_border_muted,
        } as React.CSSProperties
      }
      className="min-h-screen flex flex-col"
    >
      {motionOn && <PageLoader durationMs={settings.hero_reveal_duration_ms} />}
      {motionOn && <PageTransition />}
      <CustomCursor enabled={motionOn} />
      <SmoothScroll enabled={motionOn} />
      {children}
    </div>
  );
}

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex items-center justify-center font-display text-xl uppercase tracking-widest">
          Loading...
        </div>
      }
    >
      <WebsiteThemeWrapper>{children}</WebsiteThemeWrapper>
    </Suspense>
  );
}
