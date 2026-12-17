import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminShell userEmail={session.email} userName={session.name}>
      {children}
    </AdminShell>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex items-center justify-center text-xs uppercase tracking-widest">
          Authenticating...
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}
