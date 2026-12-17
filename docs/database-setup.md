# Database Setup & Schema Guide (TiDB Cloud)

1. Create a free-tier **TiDB Cloud Serverless** cluster and create database `td_axis_cms` (or use `test`).
2. Add your cluster host, port (`4000`), user, password, and `DB_SSL=true` to `.env.local`.
3. Set `AUTH_SECRET` (at least 32 random characters) and `ADMIN_SEED_PASSWORD` (min 8 chars).
4. Run migrations and seed:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
5. Full SQL DDL is located in [src/lib/db/schema.sql](../src/lib/db/schema.sql) and covers 20 normalized tables (`admin_users`, `site_settings`, `navigation_items`, `social_links`, `pages`, `page_sections`, `client_logos`, `project_categories`, `projects`, `project_category_map`, `project_media`, `services`, `service_features`, `process_steps`, `testimonials`, `blog_categories`, `blog_posts`, `faqs`, `about_stats`, `media_assets`, `contact_submissions`, `seo_metadata`).
