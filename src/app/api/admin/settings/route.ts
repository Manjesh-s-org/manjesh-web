import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { siteSettingsSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM site_settings LIMIT 1"
  );
  return NextResponse.json({ item: rows[0] ?? null });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const prevRows = await dbQuery<RowDataPacket[]>(
      "SELECT logo_url, mobile_logo_url, favicon_url FROM site_settings LIMIT 1"
    );
    const prevLogo = prevRows[0]?.logo_url ? String(prevRows[0].logo_url) : null;
    const prevMobileLogo = prevRows[0]?.mobile_logo_url
      ? String(prevRows[0].mobile_logo_url)
      : null;
    const prevFavicon = prevRows[0]?.favicon_url ? String(prevRows[0].favicon_url) : null;

    await dbExecute(
      `UPDATE site_settings SET
        site_name = ?, brand_mark = ?, role_line_1 = ?, role_line_2 = ?,
        copyright_text = ?, contact_email = ?, contact_phone = ?, footer_wordmark = ?,
        logo_url = ?, mobile_logo_url = ?, favicon_url = ?,
        color_canvas_dark = ?, color_surface_charcoal = ?, color_surface_light = ?,
        color_accent_lime = ?, color_border_muted = ?,
        display_font = ?, body_font = ?,
        animations_enabled = ?, animation_preset = ?, marquee_speed_seconds = ?, hero_reveal_duration_ms = ?
      WHERE id = (SELECT id FROM (SELECT id FROM site_settings LIMIT 1) AS t)`,
      [
        d.site_name,
        d.brand_mark,
        d.role_line_1,
        d.role_line_2,
        d.copyright_text,
        d.contact_email,
        d.contact_phone,
        d.footer_wordmark,
        d.logo_url || null,
        d.mobile_logo_url || null,
        d.favicon_url || null,
        d.color_canvas_dark,
        d.color_surface_charcoal,
        d.color_surface_light,
        d.color_accent_lime,
        d.color_border_muted,
        d.display_font,
        d.body_font,
        d.animations_enabled ? 1 : 0,
        d.animation_preset,
        d.marquee_speed_seconds,
        d.hero_reveal_duration_ms,
      ]
    );

    invalidatePublicTags([CACHE_TAGS.SITE_SETTINGS], ["/", "/about", "/projects", "/blog", "/contact"]);
    await cleanupReplacedMedia(prevLogo, d.logo_url);
    await cleanupReplacedMedia(prevMobileLogo, d.mobile_logo_url);
    await cleanupReplacedMedia(prevFavicon, d.favicon_url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Settings update error:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
