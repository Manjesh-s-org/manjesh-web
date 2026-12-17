import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { navigationItemSchema, socialLinkSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [navItems, socialLinks] = await Promise.all([
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM navigation_items ORDER BY location ASC, sort_order ASC"
    ),
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM social_links ORDER BY sort_order ASC"
    ),
  ]);

  return NextResponse.json({
    navItems: navItems.map((n) => ({
      ...n,
      is_published: Boolean(n.is_published),
      open_in_new_tab: Boolean(n.open_in_new_tab),
    })),
    socialLinks: socialLinks.map((s) => ({
      ...s,
      is_published: Boolean(s.is_published),
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const kind = body?.kind as "nav" | "social";

  if (kind === "social") {
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }
    const d = parsed.data;
    const res = await dbExecute(
      "INSERT INTO social_links (platform, label, url, sort_order, is_published) VALUES (?, ?, ?, ?, ?)",
      [d.platform, d.label, d.url, d.sort_order, d.is_published ? 1 : 0]
    );
    invalidatePublicTags([CACHE_TAGS.SOCIALS], ["/", "/about", "/projects", "/blog", "/contact"]);
    return NextResponse.json({ ok: true, id: res.insertId });
  }

  const parsed = navigationItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const d = parsed.data;
  const res = await dbExecute(
    "INSERT INTO navigation_items (label, href, location, sort_order, is_published, open_in_new_tab) VALUES (?, ?, ?, ?, ?, ?)",
    [
      d.label,
      d.href,
      d.location,
      d.sort_order,
      d.is_published ? 1 : 0,
      d.open_in_new_tab ? 1 : 0,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.NAVIGATION], ["/", "/about", "/projects", "/blog", "/contact"]);
  return NextResponse.json({ ok: true, id: res.insertId });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const kind = body?.kind as "nav" | "social";

  if (kind === "social") {
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const d = parsed.data;
    await dbExecute(
      "UPDATE social_links SET platform = ?, label = ?, url = ?, sort_order = ?, is_published = ? WHERE id = ?",
      [d.platform, d.label, d.url, d.sort_order, d.is_published ? 1 : 0, d.id]
    );
    invalidatePublicTags([CACHE_TAGS.SOCIALS], ["/", "/about", "/projects", "/blog", "/contact"]);
    return NextResponse.json({ ok: true });
  }

  const parsed = navigationItemSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const d = parsed.data;
  await dbExecute(
    "UPDATE navigation_items SET label = ?, href = ?, location = ?, sort_order = ?, is_published = ?, open_in_new_tab = ? WHERE id = ?",
    [
      d.label,
      d.href,
      d.location,
      d.sort_order,
      d.is_published ? 1 : 0,
      d.open_in_new_tab ? 1 : 0,
      d.id,
    ]
  );
  invalidatePublicTags([CACHE_TAGS.NAVIGATION], ["/", "/about", "/projects", "/blog", "/contact"]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  const kind = request.nextUrl.searchParams.get("kind") || "nav";
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  if (kind === "social") {
    await dbExecute("DELETE FROM social_links WHERE id = ?", [id]);
    invalidatePublicTags([CACHE_TAGS.SOCIALS], ["/"]);
  } else {
    await dbExecute("DELETE FROM navigation_items WHERE id = ?", [id]);
    invalidatePublicTags([CACHE_TAGS.NAVIGATION], ["/"]);
  }
  return NextResponse.json({ ok: true });
}
