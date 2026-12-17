import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { testimonialSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC"
  );
  return NextResponse.json({
    items: rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const d = parsed.data;

  const res = await dbExecute(
    "INSERT INTO testimonials (headline, quote, client_name, designation, avatar_url, mobile_avatar_url, sort_order, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      d.headline,
      d.quote,
      d.client_name,
      d.designation,
      d.avatar_url || null,
      d.mobile_avatar_url || null,
      d.sort_order,
      d.is_published ? 1 : 0,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.TESTIMONIALS], ["/", "/about"]);
  return NextResponse.json({ ok: true, id: res.insertId });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const d = parsed.data;

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT avatar_url, mobile_avatar_url FROM testimonials WHERE id = ? LIMIT 1",
    [d.id]
  );
  const prevUrl = prevRows[0]?.avatar_url ? String(prevRows[0].avatar_url) : null;
  const prevMobileUrl = prevRows[0]?.mobile_avatar_url
    ? String(prevRows[0].mobile_avatar_url)
    : null;

  await dbExecute(
    "UPDATE testimonials SET headline = ?, quote = ?, client_name = ?, designation = ?, avatar_url = ?, mobile_avatar_url = ?, sort_order = ?, is_published = ? WHERE id = ?",
    [
      d.headline,
      d.quote,
      d.client_name,
      d.designation,
      d.avatar_url || null,
      d.mobile_avatar_url || null,
      d.sort_order,
      d.is_published ? 1 : 0,
      d.id,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.TESTIMONIALS], ["/", "/about"]);
  await cleanupReplacedMedia(prevUrl, d.avatar_url);
  await cleanupReplacedMedia(prevMobileUrl, d.mobile_avatar_url);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT avatar_url, mobile_avatar_url FROM testimonials WHERE id = ? LIMIT 1",
    [id]
  );
  await dbExecute("DELETE FROM testimonials WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.TESTIMONIALS], ["/", "/about"]);
  await cleanupReplacedMedia(prevRows[0]?.avatar_url ? String(prevRows[0].avatar_url) : null, null);
  await cleanupReplacedMedia(
    prevRows[0]?.mobile_avatar_url ? String(prevRows[0].mobile_avatar_url) : null,
    null
  );
  return NextResponse.json({ ok: true });
}
