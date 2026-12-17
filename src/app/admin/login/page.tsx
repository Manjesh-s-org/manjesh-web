"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#dbdbd7] flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-[#5c5c5c] bg-[#161616] p-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#5c5c5c]">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
              CMS ADMIN
            </p>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">
              STUDIO CONTROL
            </h1>
          </div>
          <Lock className="w-5 h-5 text-[#d9ff1c]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block text-xs uppercase tracking-wider text-[#dbdbd7]/80 mb-2"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tommy.studio"
              className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-3 text-sm text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs uppercase tracking-wider text-[#dbdbd7]/80 mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-3 text-sm text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
            />
          </div>

          {error && (
            <div className="border border-red-500/70 bg-red-950/40 text-red-200 px-3 py-2 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#d9ff1c] text-[#0f0f0f] font-semibold uppercase tracking-wider text-sm py-3.5 px-4 flex items-center justify-center gap-2 hover:bg-[#e5ff54] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing In..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
