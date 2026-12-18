"use client";

import { useEffect, useState } from "react";
import { Check, Smartphone, X } from "lucide-react";
import type { ImageSpec } from "@/components/admin/ImageUploadField";
import ResponsiveImagePair from "@/components/admin/ResponsiveImagePair";

const TWO_LINE_HEADING_SECTIONS = new Set([
  "hero",
  "about_hero",
  "projects",
  "projects_hero",
]);

function getSectionImageSpecs(sectionKey: string): {
  desktop: ImageSpec;
  mobile: ImageSpec;
} {
  switch (sectionKey) {
    case "hero":
      return {
        desktop: {
          dimensions: "1920 × 1080 px",
          ratio: "16:9 landscape",
          formats: "JPG / WebP",
          note: "Full-screen hero background & fluid effect. Keep subject centered with space for headline.",
        },
        mobile: {
          dimensions: "1080 × 1920 px",
          ratio: "9:16 or 3:5 portrait",
          formats: "JPG / WebP",
          note: "Full-screen vertical portrait for mobile (<1024px) & fluid effect.",
        },
      };
    case "intro":
      return {
        desktop: {
          dimensions: "512 × 512 px",
          ratio: "1:1 square",
          formats: "JPG / PNG / WebP",
          note: "Displayed as a circular grayscale author portrait (56×56px). Keep face centered.",
        },
        mobile: {
          dimensions: "256 × 256 px",
          ratio: "1:1 square",
          formats: "JPG / PNG / WebP",
          note: "Optional mobile portrait crop (auto-reuses desktop image if blank).",
        },
      };
    case "about_hero":
      return {
        desktop: {
          dimensions: "1080 × 1440 px",
          ratio: "3:4 or 3:5 portrait",
          formats: "PNG (transparent) / WebP / JPG",
          note: "Full-height centered grayscale portrait behind the difference-blend title. Use a vertical portrait (transparent cutout or dark close-up subject) so the title flips cleanly between black and white.",
        },
        mobile: {
          dimensions: "750 × 1250 px",
          ratio: "3:5 portrait",
          formats: "PNG (transparent) / WebP / JPG",
          note: "Optional tight vertical crop for mobile About hero (<1024px).",
        },
      };
    default:
      return {
        desktop: {
          dimensions: "1600 × 1000 px",
          ratio: "16:10 landscape",
          formats: "JPG / PNG / WebP",
          note: "Standard wide section artwork.",
        },
        mobile: {
          dimensions: "900 × 1200 px",
          ratio: "3:4 portrait",
          formats: "JPG / PNG / WebP",
          note: "Optional vertical artwork for mobile screens (<1024px).",
        },
      };
  }
}

interface PageRow {
  id: number;
  slug: string;
  title: string;
}

interface SectionRow {
  id: number;
  page_id: number;
  section_key: string;
  section_type: string;
  eyebrow: string | null;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  cta_label: string | null;
  cta_href: string | null;
  media_url: string | null;
  mobile_media_url: string | null;
  meta_json?: Record<string, unknown> | null;
  sort_order: number;
  is_enabled: number | boolean;
}

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [activePageId, setActivePageId] = useState<number | null>(null);
  const [editing, setEditing] = useState<SectionRow | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/pages");
    const data = await res.json();
    setPages(data.pages ?? []);
    setSections(data.sections ?? []);
    if (!activePageId && data.pages?.length) {
      setActivePageId(data.pages[0].id);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/pages")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setPages(data.pages ?? []);
        setSections(data.sections ?? []);
        if (data.pages?.length) {
          setActivePageId((prev) => prev ?? data.pages[0].id);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing]);

  async function saveSection(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    let normalizedMeta = editing.meta_json ?? null;
    if (
      editing.section_key === "marquee" &&
      normalizedMeta &&
      typeof normalizedMeta.marquee_texts === "string"
    ) {
      normalizedMeta = {
        ...normalizedMeta,
        marquee_texts: normalizedMeta.marquee_texts
          .split(/[|\n]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
    }
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editing,
        meta_json: normalizedMeta,
        is_enabled: Boolean(editing.is_enabled),
      }),
    });
    if (res.ok) {
      setFeedback(`Updated section "${editing.section_key}".`);
      setEditing(null);
      await load();
    } else {
      setFeedback("Failed to update section.");
    }
  }

  const pageSections = sections.filter((s) => s.page_id === activePageId);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          CMS Structure
        </p>
        <h1 className="text-2xl font-semibold tracking-tight mt-1">
          PAGES & SECTIONS
        </h1>
      </div>

      {feedback && (
        <div className="border border-[#d9ff1c] bg-[#d9ff1c]/10 text-[#d9ff1c] px-4 py-3 text-xs">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActivePageId(p.id)}
            className={`px-4 py-2 text-xs uppercase tracking-wider border cursor-pointer ${
              activePageId === p.id
                ? "bg-[#d9ff1c] text-[#0f0f0f] border-[#d9ff1c] font-semibold"
                : "border-[#5c5c5c] text-[#dbdbd7] hover:border-[#d9ff1c]"
            }`}
          >
            {p.title} ({p.slug})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {pageSections.map((sec) => (
          <div
            key={sec.id}
            className="border border-[#2b2b2b] bg-[#161616] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#d9ff1c]">
                  #{sec.sort_order}
                </span>
                <span className="text-sm font-semibold uppercase tracking-wider">
                  {sec.section_key}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 uppercase ${
                    sec.is_enabled
                      ? "bg-[#d9ff1c]/20 text-[#d9ff1c]"
                      : "bg-[#2b2b2b] text-[#dbdbd7]/50"
                  }`}
                >
                  {sec.is_enabled ? "Enabled" : "Hidden"}
                </span>
                {sec.mobile_media_url && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 uppercase border border-[#d9ff1c]/50 text-[#d9ff1c]">
                    <Smartphone className="w-3 h-3" />
                    Mobile Image
                  </span>
                )}
              </div>
              <p className="text-xs text-[#dbdbd7]/70 truncate max-w-xl">
                {sec.heading || sec.body || "(Configured via linked module)"}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditing({ ...sec, is_enabled: Boolean(sec.is_enabled) })
              }
              className="border border-[#5c5c5c] px-4 py-2 text-xs uppercase tracking-wider hover:border-[#d9ff1c] hover:text-[#d9ff1c] cursor-pointer self-start"
            >
              Edit Section
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditing(null);
          }}
        >
          <form
            onSubmit={saveSection}
            className="bg-[#161616] border border-[#5c5c5c] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#d9ff1c]">
                Edit Section: {editing.section_key}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="text-[#dbdbd7]/60 hover:text-[#dbdbd7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_enabled)}
                onChange={(e) =>
                  setEditing({ ...editing, is_enabled: e.target.checked })
                }
                className="accent-[#d9ff1c] w-4 h-4"
              />
              <span>Section Enabled</span>
            </label>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={editing.sort_order}
                onChange={(e) =>
                  setEditing({ ...editing, sort_order: Number(e.target.value) })
                }
                className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
              />
            </div>

            {TWO_LINE_HEADING_SECTIONS.has(editing.section_key) ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Heading Line 1 (Top)
                    </label>
                    <input
                      type="text"
                      value={(editing.heading ?? "").split("\n")[0] ?? ""}
                      onChange={(e) => {
                        const line2 = (editing.heading ?? "").split("\n").slice(1).join(" ");
                        setEditing({
                          ...editing,
                          heading: line2 ? `${e.target.value}\n${line2}` : e.target.value,
                        });
                      }}
                      placeholder={
                        editing.section_key === "about_hero"
                          ? "e.g. HELLO I'M"
                          : editing.section_key === "projects" ||
                              editing.section_key === "projects_hero"
                            ? "e.g. SELECTED"
                            : "e.g. WE EVOLVE"
                      }
                      className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Heading Line 2 (Bottom / Indented)
                    </label>
                    <input
                      type="text"
                      value={(editing.heading ?? "").split("\n").slice(1).join(" ")}
                      onChange={(e) => {
                        const line1 = (editing.heading ?? "").split("\n")[0] ?? "";
                        setEditing({
                          ...editing,
                          heading: e.target.value ? `${line1}\n${e.target.value}` : line1,
                        });
                      }}
                      placeholder={
                        editing.section_key === "about_hero"
                          ? "e.g. MANJESH KM"
                          : editing.section_key === "projects" ||
                              editing.section_key === "projects_hero"
                            ? "e.g. PROJECTS"
                            : "e.g. BRANDS FORWARD"
                      }
                      className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                {/* Fine-tune Heading Font Size Controller (Home Hero) */}
                {editing.section_key === "hero" &&
                  (() => {
                    const scale = Number(editing.meta_json?.heading_scale ?? 100);
                    const setScale = (next: number) => {
                      const clamped = Math.min(150, Math.max(50, Math.round(next)));
                      setEditing({
                        ...editing,
                        meta_json: {
                          ...(editing.meta_json ?? {}),
                          heading_scale: clamped,
                        },
                      });
                    };
                    return (
                      <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs uppercase tracking-wider text-[#dbdbd7]/70">
                            Heading Font Size:{" "}
                            <strong className="text-[#d9ff1c]">{scale}%</strong>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setScale(scale - 2)}
                              className="border border-[#5c5c5c] px-2.5 py-1 text-xs hover:border-[#d9ff1c] cursor-pointer"
                              aria-label="Decrease font size"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              onClick={() => setScale(scale + 2)}
                              className="border border-[#5c5c5c] px-2.5 py-1 text-xs hover:border-[#d9ff1c] cursor-pointer"
                              aria-label="Increase font size"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => setScale(100)}
                              className="border border-[#5c5c5c] px-2 py-1 text-[10px] uppercase tracking-wider text-[#dbdbd7]/70 hover:border-[#d9ff1c] cursor-pointer"
                            >
                              Reset
                            </button>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={50}
                          max={150}
                          step={1}
                          value={scale}
                          onChange={(e) => setScale(Number(e.target.value))}
                          className="w-full accent-[#d9ff1c] cursor-pointer"
                        />
                      </div>
                    );
                  })()}
              </div>
            ) : editing.section_key === "marquee" ? (
              (() => {
                const mode =
                  editing.meta_json?.display_mode === "logos" ? "logos" : "text";
                const showHeading =
                  typeof editing.meta_json?.show_heading === "boolean"
                    ? editing.meta_json.show_heading
                    : mode === "logos";
                const rawTexts = editing.meta_json?.marquee_texts;
                const textsValue = Array.isArray(rawTexts)
                  ? rawTexts.join(" | ")
                  : typeof rawTexts === "string"
                    ? rawTexts
                    : "";

                return (
                  <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-4 space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-2">
                        Marquee Display Mode
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            ["text", "Text / Titles Strip"],
                            ["logos", "Client Logos"],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                meta_json: {
                                  ...(editing.meta_json ?? {}),
                                  display_mode: value,
                                  show_heading: value === "logos",
                                },
                              })
                            }
                            className={`px-3 py-2 text-xs uppercase tracking-wider border cursor-pointer ${
                              mode === value
                                ? "bg-[#d9ff1c] text-[#0f0f0f] border-[#d9ff1c] font-semibold"
                                : "border-[#5c5c5c] text-[#dbdbd7] hover:border-[#d9ff1c]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#dbdbd7]/50 mt-1.5">
                        Switch between scrolling text titles and partner logos anytime without losing either list.
                      </p>
                    </div>

                    <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showHeading}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            meta_json: {
                              ...(editing.meta_json ?? {}),
                              show_heading: e.target.checked,
                            },
                          })
                        }
                        className="accent-[#d9ff1c] w-4 h-4"
                      />
                      <span>Show Heading Label Above Marquee</span>
                    </label>

                    {mode === "text" && (
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                          Marquee Text Items (separate with | or new lines)
                        </label>
                        <textarea
                          rows={4}
                          value={textsValue}
                          onChange={(e) => {
                            setEditing({
                              ...editing,
                              meta_json: {
                                ...(editing.meta_json ?? {}),
                                display_mode: "text",
                                marquee_texts: e.target.value,
                              },
                            });
                          }}
                          placeholder="Creative Thinker | Strategic Problem Solver | Creative Director"
                          className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                        />
                        <p className="text-[11px] text-[#dbdbd7]/50 mt-1">
                          Rendered with lime vertical separators (|) in the scrolling band.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : null}

            {(
              [
                ["eyebrow", "Eyebrow"],
                ...(TWO_LINE_HEADING_SECTIONS.has(editing.section_key)
                  ? []
                  : ([["heading", "Heading"]] as const)),
                ["subheading", "Subheading"],
                ["cta_label", "CTA Label"],
                ["cta_href", "CTA Link"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  value={String(editing[key] ?? "")}
                  onChange={(e) =>
                    setEditing({ ...editing, [key]: e.target.value })
                  }
                  className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
                />
              </div>
            ))}

            {(() => {
              const specs = getSectionImageSpecs(editing.section_key);
              return (
                <ResponsiveImagePair
                  label="Section Media Image"
                  desktopValue={String(editing.media_url ?? "")}
                  mobileValue={String(editing.mobile_media_url ?? "")}
                  desktopSpec={specs.desktop}
                  mobileSpec={specs.mobile}
                  onDesktopChange={(nextUrl) =>
                    setEditing((prev) =>
                      prev ? { ...prev, media_url: nextUrl } : prev
                    )
                  }
                  onMobileChange={(nextUrl) =>
                    setEditing((prev) =>
                      prev ? { ...prev, mobile_media_url: nextUrl } : prev
                    )
                  }
                  mobileHelpText={
                    editing.section_key === "hero"
                      ? "Portrait hero image shown on mobile (<1024px) including the fluid distortion background. Falls back to desktop image if blank."
                      : "Optional (<1024px). Automatically reuses the desktop image optimized for mobile if blank."
                  }
                />
              );
            })()}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                Body Copy
              </label>
              <textarea
                rows={4}
                value={editing.body ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, body: e.target.value })
                }
                className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="border border-[#5c5c5c] px-4 py-2 text-xs uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#d9ff1c] text-[#0f0f0f] px-5 py-2 text-xs font-semibold uppercase flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save Section
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
