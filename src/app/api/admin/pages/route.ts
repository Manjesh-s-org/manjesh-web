import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { pageSectionSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [pages, sections] = await Promise.all([
    dbQuery<RowDataPacket[]>("SELECT * FROM pages ORDER BY id ASC"),
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM page_sections ORDER BY page_id ASC, sort_order ASC"
    ),
  ]);

  return NextResponse.json({
    pages,
    sections: sections.map((s) => ({
      ...s,
      meta_json:
        typeof s.meta_json === "string" ? JSON.parse(s.meta_json) : s.meta_json ?? null,
    })),
  });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = pageSectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid section data" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const prevRows = await dbQuery<RowDataPacket[]>(
      "SELECT media_url, mobile_media_url, secondary_media_url FROM page_sections WHERE id = ? LIMIT 1",
      [d.id]
    );
    const prevMedia = prevRows[0]?.media_url ? String(prevRows[0].media_url) : null;
    const prevMobileMedia = prevRows[0]?.mobile_media_url
      ? String(prevRows[0].mobile_media_url)
      : null;
    const prevSecondary = prevRows[0]?.secondary_media_url
      ? String(prevRows[0].secondary_media_url)
      : null;

    await dbExecute(
      `UPDATE page_sections SET
        eyebrow = ?, heading = ?, subheading = ?, body = ?,
        cta_label = ?, cta_href = ?, media_url = ?, mobile_media_url = ?, secondary_media_url = ?,
        meta_json = ?, sort_order = ?, is_enabled = ?
      WHERE id = ?`,
      [
        d.eyebrow || null,
        d.heading || null,
        d.subheading || null,
        d.body || null,
        d.cta_label || null,
        d.cta_href || null,
        d.media_url || null,
        d.mobile_media_url || null,
        d.secondary_media_url || null,
        d.meta_json ? JSON.stringify(d.meta_json) : null,
        d.sort_order,
        d.is_enabled ? 1 : 0,
        d.id,
      ]
    );

    invalidatePublicTags([CACHE_TAGS.PAGES], ["/", "/about", "/projects", "/blog", "/contact"]);
    await cleanupReplacedMedia(prevMedia, d.media_url);
    await cleanupReplacedMedia(prevMobileMedia, d.mobile_media_url);
    await cleanupReplacedMedia(prevSecondary, d.secondary_media_url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Section update error:", err);
    return NextResponse.json({ error: "Failed to update section" }, { status: 500 });
  }
}
