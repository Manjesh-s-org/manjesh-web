"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Briefcase,
  Layers,
  GitBranch,
  MessageSquareQuote,
  Building2,
  BookOpen,
  HelpCircle,
  Image as ImageIcon,
  Navigation,
  Settings,
  Search,
  Mail,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Pages & Sections", href: "/admin/pages", icon: FileText },
  { label: "About Stats", href: "/admin/stats", icon: BarChart3 },
  { label: "Projects", href: "/admin/projects", icon: Briefcase },
  { label: "Services", href: "/admin/services", icon: Layers },
  { label: "Process", href: "/admin/process", icon: GitBranch },
  { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote },
  { label: "Client Logos", href: "/admin/clients", icon: Building2 },
  { label: "Blog Posts", href: "/admin/blog", icon: BookOpen },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Navigation & Socials", href: "/admin/navigation", icon: Navigation },
  { label: "Site, Design & Motion", href: "/admin/settings", icon: Settings },
  { label: "SEO Metadata", href: "/admin/seo", icon: Search },
  { label: "Messages", href: "/admin/messages", icon: Mail },
];

export default function AdminShell({
  userEmail,
  userName,
  children,
}: {
  userEmail: string;
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#141414] border-r border-[#2b2b2b] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-[#2b2b2b] flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#d9ff1c] block">
              TD_AXIS CMS
            </span>
            <span className="text-base font-semibold tracking-tight">
              ADMIN STUDIO
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-[#dbdbd7]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[#d9ff1c] text-[#0f0f0f] font-semibold"
                    : "text-[#dbdbd7]/80 hover:bg-[#1f1f1f] hover:text-[#dbdbd7]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#2b2b2b] space-y-3">
          <div className="text-xs">
            <p className="font-medium text-[#dbdbd7] truncate">{userName}</p>
            <p className="text-[#dbdbd7]/60 truncate">{userEmail}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 flex items-center justify-center gap-1.5 border border-[#5c5c5c] py-2 text-xs uppercase tracking-wider hover:border-[#d9ff1c] hover:text-[#d9ff1c] transition-colors"
            >
              <span>Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-1.5 border border-[#5c5c5c] py-2 text-xs uppercase tracking-wider hover:border-red-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[#2b2b2b] bg-[#141414] px-4 lg:px-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden flex items-center gap-2 text-xs uppercase tracking-wider text-[#dbdbd7]"
          >
            <Menu className="w-5 h-5" />
            <span>Menu</span>
          </button>
          <div className="hidden lg:block text-xs uppercase tracking-wider text-[#dbdbd7]/60">
            Database-Driven Content Management System
          </div>
          <Link
            href="/"
            target="_blank"
            className="text-xs uppercase tracking-wider text-[#d9ff1c] hover:underline flex items-center gap-1"
          >
            View Live Website
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-auto">{children}</main>
      </div>
    </div>
  );
}
