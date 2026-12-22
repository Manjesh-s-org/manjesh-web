import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { isCloudinaryConfigured } from "@/lib/env";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import {
  clearMediaUrlReferences,
  configureCloudinary,
  deleteFromCloudinary,
  isMediaUrlReferenced,
} from "@/lib/cloudinary";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const items = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 200"
  );
  return NextResponse.json({
    items,
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const contentType = request.headers.get("content-type") || "";

    // External URL registration
    if (contentType.includes("application/json")) {
      const body = await request.json();
      const url = String(body?.url || "").trim();
      const title =
        String(body?.title || "").trim() ||
        url.split("/").pop()?.split("?")[0] ||
        "";
      const altText = String(body?.alt_text || "").trim();

      if (!url.startsWith("https://")) {
        return NextResponse.json(
          { error: "Valid https:// URL is required" },
          { status: 400 }
        );
      }

      const res = await dbExecute(
        "INSERT INTO media_assets (title, url, mime_type, alt_text) VALUES (?, ?, ?, ?)",
        [title, url, String(body?.mime_type || "image/jpeg"), altText]
      );
      return NextResponse.json({ ok: true, id: res.insertId });
    }

    // Multipart upload to Cloudinary
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error:
            "Cloudinary credentials are not configured. Register an HTTPS media URL instead.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const altText = String(formData.get("alt_text") || "").trim();
    const variant = String(formData.get("variant") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}` },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10MB upload limit" },
        { status: 400 }
      );
    }

    const cld = configureCloudinary();
    const folder = variant === "mobile" ? "td-axis-cms/mobile" : "td-axis-cms";

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await new Promise<{
      secure_url: string;
      public_id: string;
      width?: number;
      height?: number;
      bytes?: number;
    }>((resolve, reject) => {
      const stream = cld.uploader.upload_stream(
        {
          folder,
          resource_type: file.type.startsWith("video/") ? "video" : "image",
        },
        (err, result) => {
          if (err || !result) reject(err || new Error("Upload failed"));
          else resolve(result);
        }
      );
      stream.end(buffer);
    });

    const assetTitle =
      title || (variant === "mobile" ? `[Mobile] ${file.name}` : file.name);

    const res = await dbExecute(
      `INSERT INTO media_assets (title, url, public_id, mime_type, width, height, bytes, alt_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        assetTitle,
        uploaded.secure_url,
        uploaded.public_id,
        file.type,
        uploaded.width ?? null,
        uploaded.height ?? null,
        uploaded.bytes ?? file.size,
        altText,
      ]
    );

    return NextResponse.json({ ok: true, id: res.insertId, url: uploaded.secure_url });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json({ error: "Media upload failed" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  const urlParam = request.nextUrl.searchParams.get("url");

  if (id) {
    const rows = await dbQuery<RowDataPacket[]>(
      "SELECT url, public_id, mime_type FROM media_assets WHERE id = ? LIMIT 1",
      [id]
    );
    if (rows[0]) {
      const mime = String(rows[0].mime_type || "");
      const assetUrl = rows[0].url ? String(rows[0].url) : "";
      await deleteFromCloudinary({
        publicId: rows[0].public_id ? String(rows[0].public_id) : null,
        url: assetUrl || null,
        resourceType: mime.startsWith("video/") ? "video" : "image",
      });
      if (assetUrl) {
        await clearMediaUrlReferences(assetUrl);
        invalidatePublicTags(
          [
            CACHE_TAGS.SITE_SETTINGS,
            CACHE_TAGS.PAGES,
            CACHE_TAGS.CLIENT_LOGOS,
            CACHE_TAGS.PROJECTS,
            CACHE_TAGS.SERVICES,
            CACHE_TAGS.TESTIMONIALS,
            CACHE_TAGS.BLOG,
            CACHE_TAGS.SEO,
          ],
          ["/", "/about", "/projects", "/blog", "/contact"]
        );
      }
    }
    await dbExecute("DELETE FROM media_assets WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  }

  if (urlParam) {
    // Only delete unreferenced temporary uploads so saved CMS records are never broken
    if (!(await isMediaUrlReferenced(urlParam))) {
      await deleteFromCloudinary({ url: urlParam });
      await dbExecute("DELETE FROM media_assets WHERE url = ?", [urlParam]);
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Missing id or url" }, { status: 400 });
}
