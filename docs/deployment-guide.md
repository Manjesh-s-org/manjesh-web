# Vercel & TiDB Cloud Deployment Guide

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project into **Vercel**.
3. Configure **Environment Variables** in Vercel Project Settings (matching `.env.example`):
   - `DB_HOST`, `DB_PORT=4000`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`
   - `AUTH_SECRET` (32+ char random string)
   - `APP_URL` (your production `https://...` URL)
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Run `npm run db:migrate` and `npm run db:seed` against your production TiDB Cloud database from your local machine or CI before first traffic.
5. Deploy on Vercel. All public routes use `connection()` + `'use cache'` with `cacheTag` invalidation on admin edits.
