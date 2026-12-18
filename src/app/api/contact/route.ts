import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbExecute, dbQuery } from "@/lib/db/pool";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { contactSubmissionSchema } from "@/lib/validations/cms";

let phoneColumnReady: Promise<void> | null = null;

function ensurePhoneColumn(): Promise<void> {
  if (!phoneColumnReady) {
    phoneColumnReady = (async () => {
      const cols = await dbQuery<RowDataPacket[]>(
        `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'contact_submissions'
           AND COLUMN_NAME = 'phone'
         LIMIT 1`
      );
      if (cols.length === 0) {
        await dbExecute(
          "ALTER TABLE contact_submissions ADD COLUMN phone VARCHAR(64) NULL AFTER email"
        );
      }
    })().catch((err) => {
      phoneColumnReady = null;
      throw err;
    });
  }
  return phoneColumnReady;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  const rl = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    await ensurePhoneColumn();

    await dbExecute(
      `INSERT INTO contact_submissions (name, company, email, phone, message, status, ip_address)
       VALUES (?, ?, ?, ?, ?, 'unread', ?)`,
      [
        parsed.data.name,
        parsed.data.company,
        parsed.data.email,
        parsed.data.phone,
        parsed.data.message,
        ip,
      ]
    );

    return NextResponse.json({
      ok: true,
      message: "Thank you. Your inquiry has been received.",
    });
  } catch (err) {
    console.error("Contact submission error:", err);
    return NextResponse.json(
      { error: "Unable to save your message right now." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  await ensurePhoneColumn();

  const status = request.nextUrl.searchParams.get("status");
  const rows = status && ["unread", "read", "archived"].includes(status)
    ? await dbQuery<RowDataPacket[]>(
        "SELECT id, name, company, email, phone, message, status, created_at FROM contact_submissions WHERE status = ? ORDER BY created_at DESC LIMIT 200",
        [status]
      )
    : await dbQuery<RowDataPacket[]>(
        "SELECT id, name, company, email, phone, message, status, created_at FROM contact_submissions ORDER BY created_at DESC LIMIT 200"
      );

  return NextResponse.json({ items: rows });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const body = await request.json();
  const id = Number(body?.id);
  const status = body?.status;
  if (!id || !["unread", "read", "archived"].includes(status)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await dbExecute("UPDATE contact_submissions SET status = ? WHERE id = ?", [
    status,
    id,
  ]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await dbExecute("DELETE FROM contact_submissions WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
