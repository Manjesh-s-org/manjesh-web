/**
 * Local media fallbacks stored in `public/media/` so the site works cleanly
 * without seeding image URLs into the database or requiring Cloudinary upfront.
 */
export const LOCAL_MEDIA_FALLBACKS: Record<string, string> = {
  // Page sections
  "section:hero": "/media/rho2iJxmjId3hQNU4AJs2vYxeI.jpg",
  "section:hero:mobile": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",
  "section:intro": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",
  "section:about_hero": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",
  "section:about_story": "/media/mjnO04DiymMWxKj9xBE79n0qM0A.jpg",

  // Client logos
  "client:Goipsum": "/media/PKgjZhXrUMJ9mIQd3VBbuz3cp9w.svg",
  "client:Amara": "/media/X7SRcS2kCuB6raVPZOIcIOUwzCA.svg",
  "client:Liva": "/media/ZgbEvoQ78n6uLlKdONkdgsQvI.svg",
  "client:Kyan": "/media/LnreWnHO7wuQohWoyxakIBrvSw0.svg",
  "client:LGPSM": "/media/nXtiMPAq35jvmMg1vdq5TCS5Crg.svg",
  "client:Logoipsum": "/media/PknVJkUX7FzaohRL4qJ8mHFliw.svg",

  // Projects
  "project:fringe-sports": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",
  "project:drink-co": "/media/qPkudtqW3QUB5V7Pac8xJo22A.jpg",
  "project:sprey-zest": "/media/9ZQUATqYK8Kanq7tqQjV3szSLM.jpg",
  "project:fauxxx": "/media/4jCHxxaEgl9hD3dfOiYKjiLPh4.jpg",
  "project:formula-vintage": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",

  // Services
  "service:01": "/media/h2odWMGfala5pRxKzdXKoR8x8.png",
  "service:02": "/media/2o4B1xwRh8TCG6qcjoef2R999VA.png",
  "service:03": "/media/vyXkAemG1ZqF3HvVswQrEAT3m4.png",
  "service:04": "/media/CxYZVT0QzVbUKsFoPXCFlDVeINo.png",

  // Testimonials
  "testimonial:0": "/media/6qZGSKq9vol5yMLVhkaptucBWW4.png",

  // Blog posts
  "blog:the-anatomy-of-a-strong-brand-launch": "/media/cSox48DJKnYGp94pDZLZr4eK8.jpg",
  "blog:the-power-of-product-design-that-gets-out-of-the-way": "/media/qPkudtqW3QUB5V7Pac8xJo22A.jpg",
  "blog:don-t-just-post-campaign": "/media/9ZQUATqYK8Kanq7tqQjV3szSLM.jpg",
  "blog:why-your-brand-isn-t-just-a-logo": "/media/4jCHxxaEgl9hD3dfOiYKjiLPh4.jpg",
};

function isSvgUrl(url: string): boolean {
  return /\.svg($|\?)/i.test(url);
}

function isCloudinaryImageUrl(url: string): boolean {
  return (
    url.includes("res.cloudinary.com") &&
    url.includes("/image/upload/") &&
    !isSvgUrl(url)
  );
}

/**
 * Resolves an image URL (falling back to local `/media/...` if empty) and
 * applies Cloudinary automatic format & quality optimization (`f_auto,q_auto`)
 * whenever the URL is a raster image hosted on Cloudinary.
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options?: { width?: number; fallbackKey?: string }
): string {
  const raw = (url || "").trim();
  const resolved =
    raw || (options?.fallbackKey ? LOCAL_MEDIA_FALLBACKS[options.fallbackKey] || "" : "");

  if (!resolved) return "";

  if (isCloudinaryImageUrl(resolved)) {
    const [prefix, rest] = resolved.split("/upload/");
    if (rest && !rest.startsWith("f_auto")) {
      const transforms = ["f_auto", "q_auto"];
      if (options?.width) transforms.push(`w_${options.width}`, "c_limit");
      return `${prefix}/upload/${transforms.join(",")}/${rest}`;
    }
  }

  return resolved;
}

/**
 * Generates a responsive `srcSet` string for Cloudinary raster images so browsers
 * download the smallest appropriate width for the device DPR and viewport.
 * Returns undefined for SVGs or non-Cloudinary assets.
 */
export function getResponsiveSrcSet(
  url: string | null | undefined,
  widths: ReadonlyArray<number>
): string | undefined {
  const raw = (url || "").trim();
  if (!raw || !isCloudinaryImageUrl(raw)) return undefined;

  const uniqueWidths = Array.from(new Set(widths.filter((w) => w > 0))).sort(
    (a, b) => a - b
  );
  if (uniqueWidths.length === 0) return undefined;

  return uniqueWidths
    .map((w) => `${getOptimizedImageUrl(raw, { width: w })} ${w}w`)
    .join(", ");
}

export interface ResponsiveImageSources {
  desktopSrc: string;
  desktopSrcSet?: string;
  mobileSrc: string;
  mobileSrcSet?: string;
  hasSeparateMobile: boolean;
}

/**
 * Resolves desktop & mobile image sources with clean fallback logic:
 * - If admin uploaded a custom mobile image -> mobile uses it (at mobile widths).
 * - If admin uploaded a custom desktop image but NO mobile image -> mobile reuses
 *   the desktop image resized down to mobile widths (never leaks a stale local fallback).
 * - If neither is set -> desktop uses `fallbackKey` and mobile uses `mobileFallbackKey`
 *   (or `fallbackKey`).
 */
export function getResponsiveImageSources(params: {
  desktopUrl?: string | null;
  mobileUrl?: string | null;
  desktopWidth?: number;
  mobileWidth?: number;
  fallbackKey?: string;
  mobileFallbackKey?: string;
}): ResponsiveImageSources {
  const desktopWidth = params.desktopWidth ?? 1600;
  const mobileWidth = params.mobileWidth ?? 900;

  const customDesktop = (params.desktopUrl || "").trim();
  const customMobile = (params.mobileUrl || "").trim();

  const fallbackDesktop = params.fallbackKey
    ? LOCAL_MEDIA_FALLBACKS[params.fallbackKey] || ""
    : "";
  const fallbackMobile = params.mobileFallbackKey
    ? LOCAL_MEDIA_FALLBACKS[params.mobileFallbackKey] || fallbackDesktop
    : fallbackDesktop;

  const resolvedDesktopRaw = customDesktop || fallbackDesktop;
  const resolvedMobileRaw =
    customMobile || (customDesktop ? customDesktop : fallbackMobile);

  const desktopWidths = [
    Math.min(768, desktopWidth),
    Math.min(1280, desktopWidth),
    desktopWidth,
  ];
  const mobileWidths = [
    Math.min(480, mobileWidth),
    Math.min(720, mobileWidth),
    mobileWidth,
  ];

  const desktopSrc = getOptimizedImageUrl(resolvedDesktopRaw, {
    width: desktopWidth,
  });
  const mobileSrc = getOptimizedImageUrl(resolvedMobileRaw, {
    width: mobileWidth,
  });

  return {
    desktopSrc,
    desktopSrcSet: getResponsiveSrcSet(resolvedDesktopRaw, desktopWidths),
    mobileSrc,
    mobileSrcSet: getResponsiveSrcSet(resolvedMobileRaw, mobileWidths),
    hasSeparateMobile: Boolean(resolvedMobileRaw && resolvedMobileRaw !== resolvedDesktopRaw),
  };
}
