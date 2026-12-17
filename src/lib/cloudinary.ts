import { v2 as cloudinary } from "cloudinary";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { isCloudinaryConfigured } from "@/lib/env";

const MEDIA_REFERENCE_COLUMNS: ReadonlyArray<{
  table: string;
  column: string;
  nullable: boolean;
}> = [
  { table: "site_settings", column: "logo_url", nullable: true },
  { table: "site_settings", column: "mobile_logo_url", nullable: true },
  { table: "site_settings", column: "favicon_url", nullable: true },
  { table: "page_sections", column: "media_url", nullable: true },
  { table: "page_sections", column: "mobile_media_url", nullable: true },
  { table: "page_sections", column: "secondary_media_url", nullable: true },
  { table: "client_logos", column: "logo_url", nullable: false },
  { table: "client_logos", column: "mobile_logo_url", nullable: true },
  { table: "projects", column: "thumbnail_url", nullable: false },
  { table: "projects", column: "mobile_thumbnail_url", nullable: true },
  { table: "projects", column: "hero_image_url", nullable: true },
  { table: "projects", column: "mobile_hero_image_url", nullable: true },
  { table: "project_media", column: "media_url", nullable: false },
  { table: "project_media", column: "mobile_media_url", nullable: true },
  { table: "services", column: "image_url", nullable: false },
  { table: "services", column: "mobile_image_url", nullable: true },
  { table: "testimonials", column: "avatar_url", nullable: true },
  { table: "testimonials", column: "mobile_avatar_url", nullable: true },
  { table: "blog_posts", column: "cover_image_url", nullable: true },
  { table: "blog_posts", column: "mobile_cover_image_url", nullable: true },
  { table: "seo_metadata", column: "og_image_url", nullable: true },
];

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
 * Checks whether a media URL is still referenced in any CMS table column
 * (desktop or mobile) so shared assets are never deleted prematurely.
 */
export async function isMediaUrlReferenced(url: string): Promise<boolean> {
  const target = url.trim();
  if (!target) return false;

  try {
    const checks = MEDIA_REFERENCE_COLUMNS.map(
      ({ table, column }) =>
        `SELECT 1 FROM \`${table}\` WHERE \`${column}\` = ? LIMIT 1`
    );
    const sql = `SELECT 1 AS found FROM (${checks.join(" UNION ALL ")}) AS refs LIMIT 1`;
    const params = MEDIA_REFERENCE_COLUMNS.map(() => target);
    const rows = await dbQuery<RowDataPacket[]>(sql, params);
    return rows.length > 0;
  } catch (err) {
    console.warn("isMediaUrlReferenced warning:", err);
    // Fail safe: if DB check errors, do not delete from cloud
    return true;
  }
}

/**
 * Clears dangling references to a URL across all CMS tables when an admin
 * explicitly deletes the asset from the Media Library.
 */
export async function clearMediaUrlReferences(url: string): Promise<void> {
  const target = url.trim();
  if (!target) return;

  for (const { table, column, nullable } of MEDIA_REFERENCE_COLUMNS) {
    try {
      const replacement = nullable ? null : "";
      await dbExecute(
        `UPDATE \`${table}\` SET \`${column}\` = ? WHERE \`${column}\` = ?`,
        [replacement, target]
      );
    } catch (err) {
      console.warn(`clearMediaUrlReferences warning (${table}.${column}):`, err);
    }
  }
}

/**
 * Automatically removes an old image from Cloudinary and `media_assets`
 * whenever it is replaced or cleared in any CMS record (only if no other
 * CMS record or desktop/mobile slot still references the same URL).
 */
export async function cleanupReplacedMedia(
  oldUrl: string | null | undefined,
  newUrl: string | null | undefined
): Promise<void> {
  const prev = (oldUrl || "").trim();
  const next = (newUrl || "").trim();
  if (!prev || prev === next) return;

  if (await isMediaUrlReferenced(prev)) return;

  await deleteFromCloudinary({ url: prev });
  try {
    await dbExecute("DELETE FROM media_assets WHERE url = ?", [prev]);
  } catch (err) {
    console.warn("media_assets cleanup warning:", err);
  }
}

/**
 * Deduplicates and cleans up a batch of removed or replaced URLs after
 * DB writes have already committed.
 */
export async function cleanupRemovedMediaBatch(
  urls: ReadonlyArray<string | null | undefined>
): Promise<void> {
  const unique = new Set<string>();
  for (const u of urls) {
    const trimmed = (u || "").trim();
    if (trimmed) unique.add(trimmed);
  }
  for (const u of unique) {
    await cleanupReplacedMedia(u, null);
  }
}
