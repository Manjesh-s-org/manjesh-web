import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery, withTransaction } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { projectSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const projects = await dbQuery<RowDataPacket[]>(
    "SELECT * FROM projects ORDER BY sort_order ASC, id DESC"
  );
  const catMaps = await dbQuery<RowDataPacket[]>(
    `SELECT pcm.project_id, pc.name
     FROM project_category_map pcm
     JOIN project_categories pc ON pc.id = pcm.category_id
     ORDER BY pcm.sort_order ASC`
  );

  const catsByProject = new Map<number, string[]>();
  for (const row of catMaps) {
    const pid = Number(row.project_id);
    const list = catsByProject.get(pid) ?? [];
    list.push(String(row.name));
    catsByProject.set(pid, list);
  }

  const items = projects.map((p) => ({
    ...p,
    deliverables:
      typeof p.deliverables_json === "string"
        ? JSON.parse(p.deliverables_json)
        : p.deliverables_json ?? [],
    categories: catsByProject.get(Number(p.id)) ?? [],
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

    const projectId = await withTransaction(async (conn) => {
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO projects (
          title, slug, subtitle, description, year, thumbnail_url, hero_image_url,
          deliverables_json, timeline_text, external_cta_label, external_cta_url,
          client_quote, client_quote_author, is_featured, is_published, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          d.title,
          d.slug,
          d.subtitle,
          d.description,
          d.year,
          d.thumbnail_url,
          d.hero_image_url || d.thumbnail_url,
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

      return pid;
    });

    invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects", `/projects/${d.slug}`]);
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

    const prevRows = await dbQuery<RowDataPacket[]>(
      "SELECT thumbnail_url, hero_image_url FROM projects WHERE id = ? LIMIT 1",
      [projectId]
    );
    const prevThumb = prevRows[0]?.thumbnail_url ? String(prevRows[0].thumbnail_url) : null;
    const prevHero = prevRows[0]?.hero_image_url ? String(prevRows[0].hero_image_url) : null;

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE projects SET
          title = ?, slug = ?, subtitle = ?, description = ?, year = ?,
          thumbnail_url = ?, hero_image_url = ?, deliverables_json = ?,
          timeline_text = ?, external_cta_label = ?, external_cta_url = ?,
          client_quote = ?, client_quote_author = ?, is_featured = ?,
          is_published = ?, sort_order = ?
        WHERE id = ?`,
        [
          d.title,
          d.slug,
          d.subtitle,
          d.description,
          d.year,
          d.thumbnail_url,
          d.hero_image_url || d.thumbnail_url,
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
    });

    invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects", `/projects/${d.slug}`]);
    await cleanupReplacedMedia(prevThumb, d.thumbnail_url);
    await cleanupReplacedMedia(prevHero, d.hero_image_url || d.thumbnail_url);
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

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT thumbnail_url, hero_image_url FROM projects WHERE id = ? LIMIT 1",
    [id]
  );
  await dbExecute("DELETE FROM projects WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.PROJECTS], ["/", "/projects"]);
  await cleanupReplacedMedia(prevRows[0]?.thumbnail_url ? String(prevRows[0].thumbnail_url) : null, null);
  await cleanupReplacedMedia(prevRows[0]?.hero_image_url ? String(prevRows[0].hero_image_url) : null, null);
  return NextResponse.json({ ok: true });
}
