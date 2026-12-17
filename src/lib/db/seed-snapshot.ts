import { readFileSync } from "fs";
import { join } from "path";
import { RowDataPacket } from "mysql2/promise";
import { hashPassword } from "@/lib/auth/password";
import { dbExecute, dbQuery, getPool, withTransaction } from "./pool";
import { DatabaseSnapshot, SNAPSHOT_TABLES } from "./export-snapshot";

const JSON_COLUMNS = new Set(["meta_json", "deliverables_json", "tags_json"]);
const TIMESTAMP_COLUMNS = new Set(["created_at", "updated_at", "last_login_at"]);
const DATE_COLUMNS = new Set(["published_at"]);

type SqlParam = string | number | boolean | Date | null;

function normalizeValue(column: string, value: unknown): SqlParam {
  if (value === null || value === undefined) return null;

  if (JSON_COLUMNS.has(column)) {
    return typeof value === "string" ? value : JSON.stringify(value);
  }

  if (DATE_COLUMNS.has(column)) {
    if (typeof value === "string") {
      return value.slice(0, 10);
    }
    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }
  }

  if (TIMESTAMP_COLUMNS.has(column)) {
    const parsed = new Date(String(value));
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean" ||
    value instanceof Date
  ) {
    return value;
  }

  return JSON.stringify(value);
}

async function seedAdminUser(): Promise<void> {
  const email = process.env.ADMIN_SEED_EMAIL?.trim() || "admin@tommy.studio";
  const password = process.env.ADMIN_SEED_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error(
      "ADMIN_SEED_PASSWORD environment variable (min 8 chars) is required to seed the admin account."
    );
  }

  const existing = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM admin_users WHERE email = ?",
    [email]
  );

  if (existing.length === 0) {
    const passwordHash = await hashPassword(password);
    await dbExecute(
      "INSERT INTO admin_users (email, name, password_hash, role, is_active) VALUES (?, ?, ?, 'super_admin', 1)",
      [email, "Tommy Jacobson", passwordHash]
    );
    console.log(`Seeded admin user: ${email}`);
  } else {
    console.log(`Admin user already exists: ${email}`);
  }
}

export async function seedFromSnapshot(options?: { force?: boolean }): Promise<void> {
  const snapshotPath = join(process.cwd(), "src", "lib", "db", "snapshot-data.json");
  const snapshot = JSON.parse(readFileSync(snapshotPath, "utf-8")) as DatabaseSnapshot;
  const force = Boolean(options?.force);

  await seedAdminUser();

  const existingSettings = await dbQuery<RowDataPacket[]>(
    "SELECT id FROM site_settings LIMIT 1"
  );
  if (existingSettings.length > 0 && !force) {
    console.log(
      "Target database already contains site_settings. Skipping snapshot import (pass --force to overwrite)."
    );
    return;
  }

  const insertedCounts: Record<string, number> = {};

  await withTransaction(async (conn) => {
    if (force) {
      for (const table of [...SNAPSHOT_TABLES].reverse()) {
        await conn.query(`DELETE FROM \`${table}\``);
      }
    }

    for (const table of SNAPSHOT_TABLES) {
      const rows = snapshot.tables[table] || [];
      insertedCounts[table] = rows.length;
      if (rows.length === 0) continue;

      const columns = Object.keys(rows[0]);
      const colList = columns.map((c) => `\`${c}\``).join(", ");
      const placeholders = columns.map(() => "?").join(", ");
      const sql = `INSERT INTO \`${table}\` (${colList}) VALUES (${placeholders})`;

      for (const row of rows) {
        const values = columns.map((col) => normalizeValue(col, row[col]));
        await conn.execute(sql, values);
      }
    }
  });

  console.log(`Seeded database from snapshot exported at ${snapshot.exportedAt}`);
  console.table(insertedCounts);
}

if (require.main === module) {
  const force = process.argv.includes("--force");
  seedFromSnapshot({ force })
    .then(async () => {
      await getPool().end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Snapshot seed failed:", err);
      await getPool().end().catch(() => {});
      process.exit(1);
    });
}
