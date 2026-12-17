# Technical Architecture

## 1. Stack Overview
- **Framework**: Next.js (App Router) + React + TypeScript (strict)
- **Styling**: Tailwind CSS + CSS custom properties driven by DB `site_settings`
- **Animations**: Framer Motion + CSS Keyframes + optional smooth scroll (`lenis`)
- **Icons**: `lucide-react` + exact inline brand SVGs (`TJ`, quote mark)
- **Database**: TiDB Cloud (MySQL 8.0 compatible) via `mysql2/promise`
- **Media**: Cloudinary (`cloudinary` SDK) with URL & metadata stored in `media_assets`
- **Hosting**: Vercel (serverless-optimized)

## 2. Database Connection Strategy (TiDB Cloud + Vercel Free Tier)
- Singleton `mysql2/promise` pool stored on `globalThis.__tidbPool` to reuse connections across warm serverless invocations.
- Conservative `connectionLimit: 3`, `enableKeepAlive: true`, `ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }` for TiDB Cloud Serverless.
- All queries use parameterized placeholders (`?`) and explicit column projections.
- Multi-step writes (e.g., updating a service + its features, or reordering sections) use `pool.getConnection()` + `beginTransaction()` / `commit()` / `rollback()`.

## 3. Caching & Revalidation Strategy
- Public data fetchers in `src/lib/services/public-data.ts` are wrapped in `unstable_cache` with granular cache tags (`site-settings`, `pages`, `projects`, `services`, `process`, `testimonials`, `blog`, `faqs`, `navigation`).
- Every Admin mutation calls `revalidateTag(...)` and `revalidatePath(...)` so published changes appear immediately on the public site without rebuilding or hitting TiDB on every page view.
- **No hardcoded fallback content**: if TiDB is unreachable, log the error server-side and surface a clean database error boundary.

## 4. Security & Authentication
- **Password Hashing**: Node `crypto.scrypt` with per-user random salt (`timingSafeEqual` verification).
- **Sessions**: HTTP-only, `SameSite=Lax`, `Secure` (in prod) HMAC-SHA256 signed session tokens verified via `AUTH_SECRET` in middleware & server actions/route handlers.
- **Rate Limiting**: In-memory sliding-window rate limiter on `/api/auth/login` and `/api/contact` (with IP key).
- **Validation**: `zod` schemas on every API route & Server Action.
- **Admin Isolation**: `/admin/*` returns `X-Robots-Tag: noindex, nofollow` and `robots.txt` disallows `/admin` and `/api`.

## 5. Normalized Database Schema (19 Tables)
1. `admin_users`
2. `site_settings` (global brand, contact, design tokens, animation presets)
3. `navigation_items`
4. `social_links`
5. `pages`
6. `page_sections` (ordered, toggleable sections per page with structured content)
7. `client_logos`
8. `projects`
9. `project_categories`
10. `project_media`
11. `services`
12. `service_features`
13. `process_steps`
14. `testimonials`
15. `blog_categories`
16. `blog_posts`
17. `faqs`
18. `media_assets`
19. `contact_submissions`
20. `seo_metadata`
