import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery, withTransaction } from "@/lib/db/pool";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { serviceSchema } from "@/lib/validations/cms";
import { CACHE_TAGS, invalidatePublicTags } from "@/lib/cache-tags";
import { cleanupReplacedMedia } from "@/lib/cloudinary";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const [services, features] = await Promise.all([
    dbQuery<RowDataPacket[]>("SELECT * FROM services ORDER BY sort_order ASC, id ASC"),
    dbQuery<RowDataPacket[]>(
      "SELECT service_id, label FROM service_features ORDER BY sort_order ASC"
    ),
  ]);

  const featMap = new Map<number, string[]>();
  for (const f of features) {
    const sid = Number(f.service_id);
    const list = featMap.get(sid) ?? [];
    list.push(String(f.label));
    featMap.set(sid, list);
  }

  return NextResponse.json({
    items: services.map((s) => ({
      ...s,
      features: featMap.get(Number(s.id)) ?? [],
      is_published: Boolean(s.is_published),
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service data" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const id = await withTransaction(async (conn) => {
      const [res] = await conn.execute<ResultSetHeader>(
        `INSERT INTO services (
          sequence_number, title, description, price_amount, price_label, image_url, mobile_image_url, sort_order, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          d.sequence_number,
          d.title,
          d.description,
          d.price_amount,
          d.price_label,
          d.image_url,
          d.mobile_image_url || null,
          d.sort_order,
          d.is_published ? 1 : 0,
        ]
      );
      for (let i = 0; i < d.features.length; i++) {
        await conn.execute(
          "INSERT INTO service_features (service_id, label, sort_order) VALUES (?, ?, ?)",
          [res.insertId, d.features[i], i + 1]
        );
      }
      return res.insertId;
    });

    invalidatePublicTags([CACHE_TAGS.SERVICES], ["/"]);
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("Service create error:", err);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: parsed.success ? "Missing service id" : parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const serviceId = d.id!;

    const prevRows = await dbQuery<RowDataPacket[]>(
      "SELECT image_url, mobile_image_url FROM services WHERE id = ? LIMIT 1",
      [serviceId]
    );
    const prevUrl = prevRows[0]?.image_url ? String(prevRows[0].image_url) : null;
    const prevMobileUrl = prevRows[0]?.mobile_image_url
      ? String(prevRows[0].mobile_image_url)
      : null;

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE services SET
          sequence_number = ?, title = ?, description = ?, price_amount = ?,
          price_label = ?, image_url = ?, mobile_image_url = ?, sort_order = ?, is_published = ?
        WHERE id = ?`,
        [
          d.sequence_number,
          d.title,
          d.description,
          d.price_amount,
          d.price_label,
          d.image_url,
          d.mobile_image_url || null,
          d.sort_order,
          d.is_published ? 1 : 0,
          serviceId,
        ]
      );
      await conn.execute("DELETE FROM service_features WHERE service_id = ?", [serviceId]);
      for (let i = 0; i < d.features.length; i++) {
        await conn.execute(
          "INSERT INTO service_features (service_id, label, sort_order) VALUES (?, ?, ?)",
          [serviceId, d.features[i], i + 1]
        );
      }
    });

    invalidatePublicTags([CACHE_TAGS.SERVICES], ["/"]);
    await cleanupReplacedMedia(prevUrl, d.image_url);
    await cleanupReplacedMedia(prevMobileUrl, d.mobile_image_url);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Service update error:", err);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const prevRows = await dbQuery<RowDataPacket[]>(
    "SELECT image_url, mobile_image_url FROM services WHERE id = ? LIMIT 1",
    [id]
  );
  await dbExecute("DELETE FROM services WHERE id = ?", [id]);
  invalidatePublicTags([CACHE_TAGS.SERVICES], ["/"]);
  await cleanupReplacedMedia(prevRows[0]?.image_url ? String(prevRows[0].image_url) : null, null);
  await cleanupReplacedMedia(
    prevRows[0]?.mobile_image_url ? String(prevRows[0].mobile_image_url) : null,
    null
  );
  return NextResponse.json({ ok: true });
}
