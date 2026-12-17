import type { SiteSettings } from "@/types/cms";
import ResponsiveImage from "@/components/ui/ResponsiveImage";

/**
 * Renders the dynamic brand monogram (e.g. TJ, MJ, BJ, CJ) from site_settings.brand_mark,
 * or custom desktop/mobile logo images if configured in site_settings.
 */
export default function BrandMark({
  settings,
  className = "",
  variant = "default",
}: {
  settings: SiteSettings;
  className?: string;
  variant?: "default" | "header";
}) {
  if (settings.logo_url || settings.mobile_logo_url) {
    return (
      <ResponsiveImage
        desktopUrl={settings.logo_url}
        mobileUrl={settings.mobile_logo_url}
        desktopWidth={320}
        mobileWidth={240}
        desktopSizes="180px"
        mobileSizes="140px"
        alt={settings.site_name}
        loading="eager"
        pictureClassName="inline-flex items-center"
        className={`${
          variant === "header"
            ? "h-[44px] lg:h-[clamp(40px,3.63vw,53px)] lg:mt-[6px]"
            : "h-[48px] lg:h-[61px]"
        } w-auto object-contain ${className}`}
      />
    );
  }

  const mark = (settings.brand_mark || "TJ").trim().toUpperCase();

  return (
    <span
      className={`inline-flex items-start justify-start font-display font-bold uppercase tracking-[-0.08em] select-none ${
        variant === "header"
          ? "text-[44px] leading-[0.82] lg:text-[clamp(49px,4.48vw,65.3px)] lg:leading-[0.81]"
          : "text-[44px] lg:text-[58px] leading-[0.82]"
      } ${className}`}
      aria-hidden="true"
    >
      {mark}
    </span>
  );
}
