import { v2 as cloudinary } from "cloudinary";
import { dbExecute } from "@/lib/db/pool";
import { isCloudinaryConfigured } from "@/lib/env";

export function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return cloudinary;
}

/**
 * Extracts `{ publicId, resourceType }` from a Cloudinary delivery URL.
 * Returns null for non-Cloudinary URLs (e.g. local `/media/...` paths).
 */
export function extractCloudinaryPublicId(
  url: string | null | undefined
): { publicId: string; resourceType: "image" | "video" } | null {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return null;
  }

  try {
    const parsed = new URL(url);
    const resourceType: "image" | "video" = parsed.pathname.includes("/video/upload/")
      ? "video"
      : "image";
    const afterUpload = parsed.pathname.split("/upload/")[1];
    if (!afterUpload) return null;

    // Strip optional transformation segments and version segment (`v1234567890`)
    const segments = afterUpload.split("/").filter(Boolean);
    const versionIdx = segments.findIndex((s) => /^v\d+$/.test(s));
    const publicSegments =
      versionIdx >= 0 ? segments.slice(versionIdx + 1) : segments.filter((s) => !s.includes(","));

    if (publicSegments.length === 0) return null;

    const joined = publicSegments.join("/");
    // Remove file extension from public_id
    const publicId = joined.replace(/\.[^/.]+$/, "");
    return publicId ? { publicId, resourceType } : null;
  } catch {
    return null;
  }
}

/**
 * Deletes an asset from Cloudinary by its public_id or delivery URL.
 * Safe no-op when Cloudinary is not configured or URL is local/external.
 */
export async function deleteFromCloudinary(params: {
  publicId?: string | null;
  url?: string | null;
  resourceType?: "image" | "video";
}): Promise<void> {
  if (!isCloudinaryConfigured()) return;

  const extracted = params.url ? extractCloudinaryPublicId(params.url) : null;
  const publicId = params.publicId || extracted?.publicId;
  if (!publicId) return;

  const resourceType = params.resourceType || extracted?.resourceType || "image";

  try {
    const cld = configureCloudinary();
    await cld.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  } catch (err) {
    console.warn("Cloudinary delete warning:", err);
  }
}

/**
 * Automatically removes an old image from Cloudinary and `media_assets`
 * whenever it is replaced or cleared in any CMS record.
 */
export async function cleanupReplacedMedia(
  oldUrl: string | null | undefined,
  newUrl: string | null | undefined
): Promise<void> {
  const prev = (oldUrl || "").trim();
  const next = (newUrl || "").trim();
  if (!prev || prev === next) return;

  await deleteFromCloudinary({ url: prev });
  try {
    await dbExecute("DELETE FROM media_assets WHERE url = ?", [prev]);
  } catch (err) {
    console.warn("media_assets cleanup warning:", err);
  }
}
