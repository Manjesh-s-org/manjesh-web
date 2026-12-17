import { readFileSync } from "fs";
import { join } from "path";
import mysql from "mysql2/promise";
import { getServerEnv } from "@/lib/env";
import { getPool } from "./pool";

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
