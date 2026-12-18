import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { aboutStatSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM about_stats ORDER BY sort_order ASC, id ASC"
  );
  return NextResponse.json({
    items: rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = aboutStatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid stat payload" },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const res = await dbExecute(
    "INSERT INTO about_stats (metric_value, metric_label, sort_order, is_published) VALUES (?, ?, ?, ?)",
    [d.metric_value, d.metric_label, d.sort_order, d.is_published ? 1 : 0]
  );
  invalidatePublicTags([CACHE_TAGS.ABOUT_STATS], ["/about"]);
  return NextResponse.json({ ok: true, id: res.insertId });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = aboutStatSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const d = parsed.data;

  await dbExecute(
    "UPDATE about_stats SET metric_value = ?, metric_label = ?, sort_order = ?, is_published = ? WHERE id = ?",
    [d.metric_value, d.metric_label, d.sort_order, d.is_published ? 1 : 0, d.id]
  );
  invalidatePublicTags([CACHE_TAGS.ABOUT_STATS], ["/about"]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await dbExecute("DELETE FROM about_stats WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.ABOUT_STATS], ["/about"]);
  return NextResponse.json({ ok: true });
}
