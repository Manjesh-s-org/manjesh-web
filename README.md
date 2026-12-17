# TD_Axis / Tommy Jacobson — Database-Driven Portfolio & CMS

Pixel-accurate Next.js App Router replication of `https://td-axis.framer.website/` backed by a normalized **TiDB Cloud (MySQL-compatible)** database and a full-featured **Admin CMS**.

## Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lenis, Lucide React
- **Backend & Database**: Next.js Route Handlers + Server Components, TiDB Cloud (`mysql2/promise` singleton pool)
- **Media**: Cloudinary (optional multipart upload) + HTTPS URL Media Library
- **Hosting**: Vercel + TiDB Cloud Serverless

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your TiDB Cloud credentials, `AUTH_SECRET` (32+ chars), `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and optional Cloudinary keys.

3. **Run database migrations & seed**:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Start local development**:
   ```bash
   npm run dev
   ```
   - Public website: `http://localhost:3000`
   - Admin CMS: `http://localhost:3000/admin/login`

5. **Quality checks**:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

## Documentation
- [Reference Audit](docs/reference-audit.md)
- [Page Structure](docs/page-structure.md)
- [Design System](docs/design-system.md)
- [Typography Audit](docs/typography-audit.md)
- [Animation Inventory](docs/animation-inventory.md)
- [Responsive Audit](docs/responsive-audit.md)
- [Asset Inventory](docs/asset-inventory.md)
- [Content Inventory](docs/content-inventory.md)
- [Technical Architecture](docs/technical-architecture.md)
- [Database Schema & Setup](docs/database-setup.md)
- [Admin Guide](docs/admin-guide.md)
- [Deployment Guide](docs/deployment-guide.md)
- [Testing Report](docs/testing-report.md)
