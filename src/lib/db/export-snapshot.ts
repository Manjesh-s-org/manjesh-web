import { writeFileSync } from "fs";
import { join } from "path";
import { RowDataPacket } from "mysql2/promise";
import { dbQuery, getPool } from "./pool";

/**
 * Tables ordered by foreign-key dependencies (parents before children).
 * `admin_users` is intentionally excluded so credentials are never written
 * to disk; the snapshot seed script provisions the admin user from `.env.local`.
 */
export const SNAPSHOT_TABLES = [
  "site_settings",
  "navigation_items",
  "social_links",
  "pages",
  "page_sections",
  "client_logos",
  "project_categories",
  "projects",
  "project_category_map",
  "project_media",
  "services",
  "service_features",
  "process_steps",
  "testimonials",
  "blog_categories",
  "blog_posts",
  "faqs",
  "about_stats",
  "media_assets",
  "contact_submissions",
  "seo_metadata",
] as const;

export type SnapshotTableName = (typeof SNAPSHOT_TABLES)[number];

export interface DatabaseSnapshot {
  exportedAt: string;
  tables: Record<SnapshotTableName, Record<string, unknown>[]>;
}

async function exportSnapshot(): Promise<void> {
  const tables = {} as Record<SnapshotTableName, Record<string, unknown>[]>;
  const counts: Record<string, number> = {};

  for (const table of SNAPSHOT_TABLES) {
    const rows = await dbQuery<RowDataPacket[]>(`SELECT * FROM \`${table}\``);
    tables[table] = rows.map((row) => ({ ...row }));
    counts[table] = rows.length;
  }

  const snapshot: DatabaseSnapshot = {
    exportedAt: new Date().toISOString(),
    tables,
  };

  const outPath = join(process.cwd(), "src", "lib", "db", "snapshot-data.json");
  writeFileSync(outPath, JSON.stringify(snapshot, null, 2), "utf-8");

  console.log(`Exported TiDB snapshot to ${outPath}`);
  console.table(counts);
}

if (require.main === module) {
  exportSnapshot()
    .then(async () => {
      await getPool().end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Snapshot export failed:", err);
      await getPool().end().catch(() => {});
      process.exit(1);
    });
}
