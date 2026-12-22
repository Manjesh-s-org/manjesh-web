import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery, withTransaction } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { projectSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupRemovedMediaBatch, cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [projects, catMaps, mediaRows] = await Promise.all([
    dbQuery<RowDataPacket[]>("SELECT * FROM projects ORDER BY sort_order ASC, id DESC"),
    dbQuery<RowDataPacket[]>(
      `SELECT pcm.project_id, pc.name
       FROM project_category_map pcm
       JOIN project_categories pc ON pc.id = pcm.category_id
       ORDER BY pcm.sort_order ASC`
    ),
    dbQuery<RowDataPacket[]>(
      "SELECT * FROM project_media ORDER BY sort_order ASC, id ASC"
    ),
  ]);

  const catsByProject = new Map<number, string[]>();
  for (const row of catMaps) {
    const pid = Number(row.project_id);
    const list = catsByProject.get(pid) ?? [];
    list.push(String(row.name));
    catsByProject.set(pid, list);
  }

  const mediaByProject = new Map<
    number,
    Array<{
      id: number;
      media_url: string;
      mobile_media_url: string;
      caption: string;
      section_title: string;
      section_body: string;
      sort_order: number;
    }>
  >();
  for (const m of mediaRows) {
    const pid = Number(m.project_id);
    const list = mediaByProject.get(pid) ?? [];
    list.push({
      id: Number(m.id),
      media_url: String(m.media_url ?? ""),
      mobile_media_url: m.mobile_media_url ? String(m.mobile_media_url) : "",
      caption: m.caption ? String(m.caption) : "",
      section_title: m.section_title ? String(m.section_title) : "",
      section_body: m.section_body ? String(m.section_body) : "",
      sort_order: Number(m.sort_order ?? 0),
    });
    mediaByProject.set(pid, list);
  }

  const items = projects.map((p) => ({
    ...p,
    mobile_thumbnail_url: p.mobile_thumbnail_url ? String(p.mobile_thumbnail_url) : "",
    hero_image_url: p.hero_image_url ? String(p.hero_image_url) : "",
    mobile_hero_image_url: p.mobile_hero_image_url ? String(p.mobile_hero_image_url) : "",
    deliverables:
      typeof p.deliverables_json === "string"
        ? JSON.parse(p.deliverables_json)
        : p.deliverables_json ?? [],
    categories: catsByProject.get(Number(p.id)) ?? [],
    media: mediaByProject.get(Number(p.id)) ?? [],
    is_featured: Boolean(p.is_featured),
    is_published: Boolean(p.is_published),
  }));

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const baseSlug =
      d.slug ||
      d.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") ||
      `project-${Date.now()}`;
    const existingSlugRows = await dbQuery<RowDataPacket[]>(
      "SELECT id FROM projects WHERE slug = ? LIMIT 1",
      [baseSlug]
    );
    const resolvedSlug =
      existingSlugRows.length > 0 ? `${baseSlug}-${Date.now()}` : baseSlug;

    const projectId = await withTransaction(async (conn) => {
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO projects (
          title, slug, subtitle, description, year,
          thumbnail_url, mobile_thumbnail_url, hero_image_url, mobile_hero_image_url,
          deliverables_json, timeline_text, external_cta_label, external_cta_url,
          client_quote, client_quote_author, is_featured, is_published, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          d.title,
          resolvedSlug,
          d.subtitle,
          d.description,
          d.year,
          d.thumbnail_url,
          d.mobile_thumbnail_url || null,
          d.hero_image_url || null,
          d.mobile_hero_image_url || null,
          JSON.stringify(d.deliverables),
          d.timeline_text || null,
          d.external_cta_label || null,
          d.external_cta_url || null,
          d.client_quote || null,
          d.client_quote_author || null,
          d.is_featured ? 1 : 0,
          d.is_published ? 1 : 0,
          d.sort_order,
        ]
      );
      const pid = res.insertId;

      for (let i = 0; i < d.categories.length; i++) {
        const name = d.categories[i].toUpperCase();
        const catSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        await conn.execute(
          "INSERT IGNORE INTO project_categories (name, slug) VALUES (?, ?)",
          [name, catSlug]
        );
        const [rows] = await conn.execute<RowDataPacket[]>(
          "SELECT id FROM project_categories WHERE name = ?",
          [name]
        );
        await conn.execute(
          "INSERT INTO project_category_map (project_id, category_id, sort_order) VALUES (?, ?, ?)",
          [pid, rows[0].id, i + 1]
        );
      }

      if (Array.isArray(d.media)) {
        for (let i = 0; i < d.media.length; i++) {
          const m = d.media[i];
          if (!m.media_url && !m.mobile_media_url && !m.section_title && !m.section_body) {
            continue;
          }
          await conn.execute(
            `INSERT INTO project_media (
              project_id, media_url, mobile_media_url, caption, section_title, section_body, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              pid,
              m.media_url || "",
              m.mobile_media_url || null,
              m.caption || null,
              m.section_title || null,
              m.section_body || null,
              i + 1,
            ]
          );
        }
      }

      return pid;
    });

    invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects", `/projects/${resolvedSlug}`]);
    return NextResponse.json({ ok: true, id: projectId });
  } catch (err) {
    console.error("Project create error:", err);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: parsed.success ? "Missing project id" : parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const projectId = d.id!;

    const [prevRows, prevMediaRows] = await Promise.all([
      dbQuery<RowDataPacket[]>(
        "SELECT slug, thumbnail_url, mobile_thumbnail_url, hero_image_url, mobile_hero_image_url FROM projects WHERE id = ? LIMIT 1",
        [projectId]
      ),
      dbQuery<RowDataPacket[]>(
        "SELECT media_url, mobile_media_url FROM project_media WHERE project_id = ?",
        [projectId]
      ),
    ]);

    const resolvedSlug =
      d.slug ||
      (prevRows[0]?.slug ? String(prevRows[0].slug) : "") ||
      d.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") ||
      `project-${projectId}`;

    const prevThumb = prevRows[0]?.thumbnail_url ? String(prevRows[0].thumbnail_url) : null;
    const prevMobileThumb = prevRows[0]?.mobile_thumbnail_url
      ? String(prevRows[0].mobile_thumbnail_url)
      : null;
    const prevHero = prevRows[0]?.hero_image_url ? String(prevRows[0].hero_image_url) : null;
    const prevMobileHero = prevRows[0]?.mobile_hero_image_url
      ? String(prevRows[0].mobile_hero_image_url)
      : null;

    const prevGalleryUrls: string[] = [];
    for (const r of prevMediaRows) {
      if (r.media_url) prevGalleryUrls.push(String(r.media_url));
      if (r.mobile_media_url) prevGalleryUrls.push(String(r.mobile_media_url));
    }

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE projects SET
          title = ?, slug = ?, subtitle = ?, description = ?, year = ?,
          thumbnail_url = ?, mobile_thumbnail_url = ?,
          hero_image_url = ?, mobile_hero_image_url = ?,
          deliverables_json = ?, timeline_text = ?,
          external_cta_label = ?, external_cta_url = ?,
          client_quote = ?, client_quote_author = ?,
          is_featured = ?, is_published = ?, sort_order = ?
        WHERE id = ?`,
        [
          d.title,
          resolvedSlug,
          d.subtitle,
          d.description,
          d.year,
          d.thumbnail_url,
          d.mobile_thumbnail_url || null,
          d.hero_image_url || null,
          d.mobile_hero_image_url || null,
          JSON.stringify(d.deliverables),
          d.timeline_text || null,
          d.external_cta_label || null,
          d.external_cta_url || null,
          d.client_quote || null,
          d.client_quote_author || null,
          d.is_featured ? 1 : 0,
          d.is_published ? 1 : 0,
          d.sort_order,
          projectId,
        ]
      );

      await conn.execute("DELETE FROM project_category_map WHERE project_id = ?", [projectId]);
      for (let i = 0; i < d.categories.length; i++) {
        const name = d.categories[i].toUpperCase();
        const catSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        await conn.execute(
          "INSERT IGNORE INTO project_categories (name, slug) VALUES (?, ?)",
          [name, catSlug]
        );
        const [rows] = await conn.execute<RowDataPacket[]>(
          "SELECT id FROM project_categories WHERE name = ?",
          [name]
        );
        await conn.execute(
          "INSERT INTO project_category_map (project_id, category_id, sort_order) VALUES (?, ?, ?)",
          [projectId, rows[0].id, i + 1]
        );
      }

      if (Array.isArray(d.media)) {
        await conn.execute("DELETE FROM project_media WHERE project_id = ?", [projectId]);
        for (let i = 0; i < d.media.length; i++) {
          const m = d.media[i];
          if (!m.media_url && !m.mobile_media_url && !m.section_title && !m.section_body) {
            continue;
          }
          await conn.execute(
            `INSERT INTO project_media (
              project_id, media_url, mobile_media_url, caption, section_title, section_body, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              projectId,
              m.media_url || "",
              m.mobile_media_url || null,
              m.caption || null,
              m.section_title || null,
              m.section_body || null,
              i + 1,
            ]
          );
        }
      }
    });

    invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects", `/projects/${resolvedSlug}`]);
    await cleanupReplacedMedia(prevThumb, d.thumbnail_url);
    await cleanupReplacedMedia(prevMobileThumb, d.mobile_thumbnail_url);
    await cleanupReplacedMedia(prevHero, d.hero_image_url);
    await cleanupReplacedMedia(prevMobileHero, d.mobile_hero_image_url);
    if (Array.isArray(d.media)) {
      await cleanupRemovedMediaBatch(prevGalleryUrls);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Project update error:", err);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const [prevRows, prevMediaRows] = await Promise.all([
    dbQuery<RowDataPacket[]>(
      "SELECT thumbnail_url, mobile_thumbnail_url, hero_image_url, mobile_hero_image_url FROM projects WHERE id = ? LIMIT 1",
      [id]
    ),
    dbQuery<RowDataPacket[]>(
      "SELECT media_url, mobile_media_url FROM project_media WHERE project_id = ?",
      [id]
    ),
  ]);

  await dbExecute("DELETE FROM projects WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects"]);

  const urlsToClean: Array<string | null> = [
    prevRows[0]?.thumbnail_url ? String(prevRows[0].thumbnail_url) : null,
    prevRows[0]?.mobile_thumbnail_url ? String(prevRows[0].mobile_thumbnail_url) : null,
    prevRows[0]?.hero_image_url ? String(prevRows[0].hero_image_url) : null,
    prevRows[0]?.mobile_hero_image_url ? String(prevRows[0].mobile_hero_image_url) : null,
  ];
  for (const m of prevMediaRows) {
    if (m.media_url) urlsToClean.push(String(m.media_url));
    if (m.mobile_media_url) urlsToClean.push(String(m.mobile_media_url));
  }
  await cleanupRemovedMediaBatch(urlsToClean);

  return NextResponse.json({ ok: true });
}
