"use client";

import { useEffect, useState } from "react";
import { Trash2, MailOpen, Archive } from "lucide-react";

interface MessageRow {
  id: number;
  name: string;
  company: string;
  email: string;
  phone?: string | null;
  message: string;
  status: "unread" | "read" | "archived";
  created_at: string;
}

export default function AdminMessagesPage() {
  const [items, setItems] = useState<MessageRow[]>([]);
  const [filter, setFilter] = useState<string>("all");

  async function load() {
    const q = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/contact${q}`);
    const data = await res.json();
    setItems(data.items ?? []);
  }

  useEffect(() => {
    let active = true;
    const q = filter !== "all" ? `?status=${filter}` : "";
    fetch(`/api/contact${q}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setItems(data.items ?? []);
      });
    return () => {
      active = false;
    };
  }, [filter]);

  async function setStatus(id: number, status: "unread" | "read" | "archived") {
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  async function remove(id: number) {
    await fetch(`/api/contact?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
            Inbox
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">
            CONTACT SUBMISSIONS
          </h1>
        </div>
        <div className="flex gap-2">
          {["all", "unread", "read", "archived"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider border cursor-pointer ${
                filter === s
                  ? "bg-[#d9ff1c] text-[#0f0f0f] border-[#d9ff1c] font-semibold"
                  : "border-[#5c5c5c]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="border border-[#2b2b2b] bg-[#161616] p-8 text-center text-xs text-[#dbdbd7]/50">
            No contact submissions in this view.
          </div>
        ) : (
          items.map((m) => (
            <div
              key={m.id}
              className="border border-[#2b2b2b] bg-[#161616] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-sm font-semibold">{m.name}</span>
                  <span className="text-xs text-[#dbdbd7]/60">
                    ({m.company}) — {m.email}
                  </span>
                  {m.phone && (
                    <a
                      href={`tel:${m.phone}`}
                      className="text-xs text-[#d9ff1c] hover:underline"
                    >
                      · {m.phone}
                    </a>
                  )}
                </div>
                <span className="text-[11px] uppercase px-2 py-0.5 bg-[#d9ff1c]/15 text-[#d9ff1c]">
                  {m.status}
                </span>
              </div>
              <p className="text-xs text-[#dbdbd7]/85 whitespace-pre-wrap">
                {m.message}
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-[#2b2b2b]">
                <button
                  type="button"
                  onClick={() => setStatus(m.id, "read")}
                  className="text-xs flex items-center gap-1 hover:text-[#d9ff1c] cursor-pointer"
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  Mark Read
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(m.id, "archived")}
                  className="text-xs flex items-center gap-1 hover:text-[#d9ff1c] cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  Archive
                </button>
                <button
                  type="button"
                  onClick={() => remove(m.id)}
                  className="text-xs flex items-center gap-1 text-red-400 hover:text-red-300 ml-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
