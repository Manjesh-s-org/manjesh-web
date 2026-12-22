import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { blogPostSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const rows = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM blog_posts ORDER BY sort_order ASC, id DESC"
  );
  return NextResponse.json({
    items: rows.map((r) => ({
      ...r,
      tags: typeof r.tags_json === "string" ? JSON.parse(r.tags_json) : r.tags_json ?? [],
      is_published: Boolean(r.is_published),
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = blogPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const d = parsed.data;
  const baseSlug =
    d.slug ||
    d.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") ||
    `post-${Date.now()}`;
  const existingSlugRows = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM blog_posts WHERE slug = ? LIMIT 1",
    [baseSlug]
  );
  const resolvedSlug =
    existingSlugRows.length > 0 ? `${baseSlug}-${Date.now()}` : baseSlug;

  const res = await dbExecute(
    `INSERT INTO blog_posts (
      title, slug, excerpt, content_markdown, cover_image_url, mobile_cover_image_url,
      author_name, author_role, tags_json, published_at, is_published, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      d.title,
      resolvedSlug,
      d.excerpt,
      d.content_markdown,
      d.cover_image_url || null,
      d.mobile_cover_image_url || null,
      d.author_name,
      d.author_role,
      JSON.stringify(d.tags),
      d.published_at || null,
      d.is_published ? 1 : 0,
      d.sort_order,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.BLOG], ["/blog", "/about", "/contact", `/blog/${resolvedSlug}`]);
  return NextResponse.json({ ok: true, id: res.insertId });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const parsed = blogPostSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const d = parsed.data;

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT slug, cover_image_url, mobile_cover_image_url FROM blog_posts WHERE id = ? LIMIT 1",
    [d.id]
  );
  const resolvedSlug =
    d.slug ||
    (prevRows[0]?.slug ? String(prevRows[0].slug) : "") ||
    d.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") ||
    `post-${d.id}`;
  const prevUrl = prevRows[0]?.cover_image_url ? String(prevRows[0].cover_image_url) : null;
  const prevMobileUrl = prevRows[0]?.mobile_cover_image_url
    ? String(prevRows[0].mobile_cover_image_url)
    : null;

  await dbExecute(
    `UPDATE blog_posts SET
      title = ?, slug = ?, excerpt = ?, content_markdown = ?,
      cover_image_url = ?, mobile_cover_image_url = ?,
      author_name = ?, author_role = ?, tags_json = ?, published_at = ?, is_published = ?, sort_order = ?
    WHERE id = ?`,
    [
      d.title,
      resolvedSlug,
      d.excerpt,
      d.content_markdown,
      d.cover_image_url || null,
      d.mobile_cover_image_url || null,
      d.author_name,
      d.author_role,
      JSON.stringify(d.tags),
      d.published_at || null,
      d.is_published ? 1 : 0,
      d.sort_order,
      d.id,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.BLOG], ["/blog", "/about", "/contact", `/blog/${resolvedSlug}`]);
  await cleanupReplacedMedia(prevUrl, d.cover_image_url);
  await cleanupReplacedMedia(prevMobileUrl, d.mobile_cover_image_url);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT cover_image_url, mobile_cover_image_url FROM blog_posts WHERE id = ? LIMIT 1",
    [id]
  );
  await dbExecute("DELETE FROM blog_posts WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.BLOG], ["/blog", "/about", "/contact"]);
  await cleanupReplacedMedia(
    prevRows[0]?.cover_image_url ? String(prevRows[0].cover_image_url) : null,
    null
  );
  await cleanupReplacedMedia(
    prevRows[0]?.mobile_cover_image_url ? String(prevRows[0].mobile_cover_image_url) : null,
    null
  );
  return NextResponse.json({ ok: true });
}
