import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { RowDataPacket } from "mysql2/promise";
import { dbQuery } from "@/lib/db/pool";

interface CountRow extends RowDataPacket {
  total: number;
}

async function AdminDashboardContent() {
  await connection();
  const [
    [totalProjects],
    [publishedProjects],
    [totalServices],
    [totalTestimonials],
    [totalBlogPosts],
    [unreadMessages],
  ] = await Promise.all([
    dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM projects"),
    dbQuery<CountRow[]>(
      "SELECT COUNT(*) AS total FROM projects WHERE is_published = 1"
    ),
    dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM services"),
    dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM testimonials"),
    dbQuery<CountRow[]>("SELECT COUNT(*) AS total FROM blog_posts"),
    dbQuery<CountRow[]>(
      "SELECT COUNT(*) AS total FROM contact_submissions WHERE status = 'unread'"
    ),
  ]);

  const metrics = [
    { label: "Total Projects", value: Number(totalProjects?.total ?? 0), href: "/admin/projects" },
    { label: "Published Projects", value: Number(publishedProjects?.total ?? 0), href: "/admin/projects" },
    { label: "Services", value: Number(totalServices?.total ?? 0), href: "/admin/services" },
    { label: "Testimonials", value: Number(totalTestimonials?.total ?? 0), href: "/admin/testimonials" },
    { label: "Blog Posts", value: Number(totalBlogPosts?.total ?? 0), href: "/admin/blog" },
    { label: "Unread Messages", value: Number(unreadMessages?.total ?? 0), href: "/admin/messages" },
  ];

  const quickActions = [
    { label: "Edit Homepage Sections", href: "/admin/pages" },
    { label: "Add New Project", href: "/admin/projects" },
    { label: "Manage Services", href: "/admin/services" },
    { label: "Upload Media", href: "/admin/media" },
    { label: "Design & Motion Settings", href: "/admin/settings" },
    { label: "View Contact Messages", href: "/admin/messages" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Overview
        </p>
        <h1 className="text-3xl font-semibold tracking-tight mt-1">
          CMS DASHBOARD
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <Link
            key={m.label}
            href={m.href}
            className="border border-[#2b2b2b] bg-[#161616] p-6 hover:border-[#d9ff1c] transition-colors"
          >
            <p className="text-xs uppercase tracking-wider text-[#dbdbd7]/60">
              {m.label}
            </p>
            <p className="text-4xl font-semibold text-[#d9ff1c] mt-3">
              {m.value}
            </p>
          </Link>
        ))}
      </div>

      <div>
        <h2 className="text-sm uppercase tracking-wider text-[#dbdbd7]/80 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickActions.map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className="border border-[#5c5c5c] px-4 py-3.5 text-xs uppercase tracking-wider hover:bg-[#d9ff1c] hover:text-[#0f0f0f] hover:border-[#d9ff1c] transition-colors font-medium"
            >
              {a.label} →
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="text-sm text-[#dbdbd7]/60">Loading dashboard...</div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
