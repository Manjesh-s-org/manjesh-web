"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ResponsiveImagePair from "@/components/admin/ResponsiveImagePair";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.item) {
          setForm({
            ...d.item,
            animations_enabled: Boolean(d.item.animations_enabled),
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setFeedback(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    setFeedback(
      res.ok
        ? "Settings saved and live cache updated."
        : data.error || "Failed to save settings."
    );
  }

  if (!form) return <div className="text-xs text-[#dbdbd7]/60">Loading settings...</div>;

  const textField = (key: string, label: string) => (
    <div>
      <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={String(form[key] ?? "")}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
      />
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Global Configuration
        </p>
        <h1 className="text-2xl font-semibold tracking-tight mt-1">
          SITE, DESIGN & MOTION SETTINGS
        </h1>
      </div>

      {feedback && (
        <div className="border border-[#d9ff1c] bg-[#d9ff1c]/10 text-[#d9ff1c] px-4 py-3 text-xs">
          {feedback}
        </div>
      )}

      <section className="border border-[#2b2b2b] bg-[#161616] p-6 space-y-4">
        <h2 className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Brand & Contact
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {textField("site_name", "Site Name")}
          {textField("brand_mark", "Header Monogram (TJ)")}
          {textField("role_line_1", "Header Role Line 1")}
          {textField("role_line_2", "Header Role Line 2")}
          {textField("contact_email", "Contact Email")}
          {textField("contact_phone", "Contact Phone")}
          {textField("copyright_text", "Copyright Text")}
          {textField("footer_wordmark", "Footer Giant Wordmark")}
        </div>
        <div className="space-y-4 pt-2">
          <ResponsiveImagePair
            label="Custom Brand Logo (Optional, overrides monogram)"
            desktopValue={String(form.logo_url ?? "")}
            mobileValue={String(form.mobile_logo_url ?? "")}
            desktopSpec={{
              dimensions: "320 × 106 px",
              ratio: "approx 3:1 or vector",
              formats: "SVG / transparent PNG",
              note: "Rendered at ~53px height in desktop header & footer. Use transparent background.",
            }}
            mobileSpec={{
              dimensions: "240 × 88 px",
              ratio: "compact mark",
              formats: "SVG / transparent PNG",
              note: "Rendered at ~44px height in mobile header & menu drawer.",
            }}
            onDesktopChange={(nextUrl) =>
              setForm((prev) => (prev ? { ...prev, logo_url: nextUrl } : prev))
            }
            onMobileChange={(nextUrl) =>
              setForm((prev) =>
                prev ? { ...prev, mobile_logo_url: nextUrl } : prev
              )
            }
            mobileHelpText="Optional mobile logo (<1024px) shown in mobile header/drawer/footer. Falls back to desktop logo if blank."
          />
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1.5">
              Favicon Image (Optional)
            </label>
            <ImageUploadField
              value={String(form.favicon_url ?? "")}
              spec={{
                dimensions: "512 × 512 px",
                ratio: "1:1 square",
                formats: "PNG / SVG",
                note: "Square icon used in browser tabs, bookmarks, and mobile shortcuts.",
              }}
              onChange={(nextUrl) =>
                setForm((prev) =>
                  prev ? { ...prev, favicon_url: nextUrl } : prev
                )
              }
            />
          </div>
        </div>
      </section>

      <section className="border border-[#2b2b2b] bg-[#161616] p-6 space-y-4">
        <h2 className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Validated Design System Tokens
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {textField("color_canvas_dark", "Canvas Dark (#0f0f0f)")}
          {textField("color_surface_charcoal", "Process Charcoal (#2b2b2b)")}
          {textField("color_surface_light", "Surface Light (#dbdbd7)")}
          {textField("color_accent_lime", "Accent Lime (#d9ff1c)")}
          {textField("color_border_muted", "Border Muted (#5c5c5c)")}
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1.5">
              Display Font
            </label>
            <select
              value={String(form.display_font ?? "Antonio")}
              onChange={(e) => setForm({ ...form, display_font: e.target.value })}
              className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
            >
              <option value="Antonio">Antonio</option>
              <option value="IBM Plex Sans">IBM Plex Sans</option>
              <option value="Instrument Sans">Instrument Sans</option>
            </select>
          </div>
        </div>
      </section>

      <section className="border border-[#2b2b2b] bg-[#161616] p-6 space-y-4">
        <h2 className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Animation Controls
        </h2>
        <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(form.animations_enabled)}
            onChange={(e) =>
              setForm({ ...form, animations_enabled: e.target.checked })
            }
            className="accent-[#d9ff1c] w-4 h-4"
          />
          <span>Enable Animations Globally</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1.5">
              Animation Preset
            </label>
            <select
              value={String(form.animation_preset ?? "standard")}
              onChange={(e) =>
                setForm({ ...form, animation_preset: e.target.value })
              }
              className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
            >
              <option value="standard">Standard</option>
              <option value="subtle">Subtle</option>
              <option value="none">None</option>
            </select>
          </div>
          {textField("marquee_speed_seconds", "Marquee Duration (10–60s)")}
          {textField("hero_reveal_duration_ms", "Hero Reveal Duration (ms)")}
        </div>
      </section>

      <button
        type="submit"
        disabled={saving}
        className="bg-[#d9ff1c] text-[#0f0f0f] px-6 py-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e7ff63] cursor-pointer"
      >
        <Check className="w-4 h-4" />
        {saving ? "Saving..." : "Save Global Settings"}
      </button>
    </form>
  );
}
