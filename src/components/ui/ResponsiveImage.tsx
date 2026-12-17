import { getResponsiveImageSources } from "@/lib/media";

export interface ResponsiveImageProps {
  desktopUrl?: string | null;
  mobileUrl?: string | null;
  alt: string;
  desktopWidth?: number;
  mobileWidth?: number;
  fallbackKey?: string;
  mobileFallbackKey?: string;
  desktopSizes?: string;
  mobileSizes?: string;
  className?: string;
  pictureClassName?: string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
  draggable?: boolean;
}

/**
 * Art-directed responsive image powered by native HTML5 `<picture>`.
 * - Viewports < 1024px (`max-width: 1023px`): loads only the mobile image (or
 *   a mobile-resized version of the desktop image when no mobile image is set).
 * - Viewports >= 1024px: loads only the desktop image.
 * - Zero double-downloading, zero hydration mismatch, and Cloudinary `f_auto,q_auto`
 *   responsive `srcSet` optimization built in.
 */
export default function ResponsiveImage({
  desktopUrl,
  mobileUrl,
  alt,
  desktopWidth = 1600,
  mobileWidth = 900,
  fallbackKey,
  mobileFallbackKey,
  desktopSizes = "100vw",
  mobileSizes = "100vw",
  className = "",
  pictureClassName = "contents",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  draggable,
}: ResponsiveImageProps) {
  const sources = getResponsiveImageSources({
    desktopUrl,
    mobileUrl,
    desktopWidth,
    mobileWidth,
    fallbackKey,
    mobileFallbackKey,
  });

  const fallbackImgSrc = sources.desktopSrc || sources.mobileSrc;
  if (!fallbackImgSrc) return null;

  return (
    <picture className={pictureClassName}>
      {sources.mobileSrc && (
        <source
          media="(max-width: 1023px)"
          srcSet={sources.mobileSrcSet || sources.mobileSrc}
          sizes={sources.mobileSrcSet ? mobileSizes : undefined}
        />
      )}
      <img
        src={fallbackImgSrc}
        srcSet={sources.desktopSrcSet || undefined}
        sizes={sources.desktopSrcSet ? desktopSizes : undefined}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={draggable}
        className={className}
      />
    </picture>
  );
}
