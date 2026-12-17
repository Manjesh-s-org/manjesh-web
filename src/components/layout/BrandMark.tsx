import type { SiteSettings } from "@/types/cms";
import { getOptimizedImageUrl } from "@/lib/media";

/**
 * Renders the dynamic brand monogram (e.g. TJ, MJ, BJ, CJ) from site_settings.brand_mark,
 * or a custom logo image if site_settings.logo_url is set.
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
  if (settings.logo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={getOptimizedImageUrl(settings.logo_url, { width: 240 })}
        alt={settings.site_name}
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
