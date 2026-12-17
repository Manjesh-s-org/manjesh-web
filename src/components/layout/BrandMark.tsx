import type { SiteSettings } from "@/types/cms";
import { getOptimizedImageUrl } from "@/lib/media";

/**
 * Renders the dynamic brand monogram (e.g. TJ, MJ, BJ, CJ) from site_settings.brand_mark,
 * or a custom logo image if site_settings.logo_url is set.
 */
export default function BrandMark({
  settings,
  className = "",
}: {
  settings: SiteSettings;
  className?: string;
}) {
  if (settings.logo_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={getOptimizedImageUrl(settings.logo_url, { width: 240 })}
        alt={settings.site_name}
        className={`h-[48px] lg:h-[61px] w-auto object-contain ${className}`}
      />
    );
  }

  const mark = (settings.brand_mark || "TJ").trim().toUpperCase();

  return (
    <span
      className={`inline-flex items-center justify-start font-display font-bold uppercase tracking-[-0.08em] leading-[0.82] select-none text-[44px] lg:text-[58px] ${className}`}
      aria-hidden="true"
    >
      {mark}
    </span>
  );
}
