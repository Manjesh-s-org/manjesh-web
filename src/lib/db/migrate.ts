import { readFileSync } from "fs";
import { join } from "path";
import mysql, { RowDataPacket } from "mysql2/promise";
import { getServerEnv } from "@/lib/env";
import { getPool } from "./pool";

const COLUMN_MIGRATIONS: Array<{
  table: string;
  column: string;
  definition: string;
}> = [
  { table: "site_settings", column: "mobile_logo_url", definition: "TEXT NULL AFTER logo_url" },
  { table: "page_sections", column: "mobile_media_url", definition: "TEXT NULL AFTER media_url" },
  { table: "client_logos", column: "mobile_logo_url", definition: "TEXT NULL AFTER logo_url" },
  { table: "projects", column: "mobile_thumbnail_url", definition: "TEXT NULL AFTER thumbnail_url" },
  { table: "projects", column: "mobile_hero_image_url", definition: "TEXT NULL AFTER hero_image_url" },
  { table: "project_media", column: "mobile_media_url", definition: "TEXT NULL AFTER media_url" },
  { table: "services", column: "mobile_image_url", definition: "TEXT NULL AFTER image_url" },
  { table: "testimonials", column: "mobile_avatar_url", definition: "TEXT NULL AFTER avatar_url" },
  { table: "blog_posts", column: "mobile_cover_image_url", definition: "TEXT NULL AFTER cover_image_url" },
  { table: "contact_submissions", column: "phone", definition: "VARCHAR(64) NULL AFTER email" },
];

export async function runMigrations(): Promise<void> {
  const env = getServerEnv();

  // Ensure the target database exists before opening the pooled connection
  const bootstrapConn = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: env.DB_SSL
      ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
      : undefined,
  });
  try {
    const safeDbName = env.DB_NAME.replace(/[^a-zA-Z0-9_]/g, "");
    await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${safeDbName}\``);
  } finally {
    await bootstrapConn.end();
  }

  const schemaPath = join(process.cwd(), "src", "lib", "db", "schema.sql");
  const sql = readFileSync(schemaPath, "utf-8");

  const statements = sql
    .split(";")
    .map((s) => s.replace(/^--.*$/gm, "").trim())
    .filter((s) => s.length > 0);

  const pool = getPool();
  for (const stmt of statements) {
    await pool.query(stmt);
  }

  // Idempotently apply additive column migrations for existing databases
  for (const m of COLUMN_MIGRATIONS) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?
       LIMIT 1`,
      [m.table, m.column]
    );
    if (rows.length === 0) {
      await pool.query(
        `ALTER TABLE \`${m.table}\` ADD COLUMN \`${m.column}\` ${m.definition}`
      );
      console.log(`Added column ${m.table}.${m.column}`);
    }
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("Database migrations completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
