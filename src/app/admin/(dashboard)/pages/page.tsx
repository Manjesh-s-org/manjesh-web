"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, Check, Eye, EyeOff, Smartphone, X } from "lucide-react";
import type { ImageSpec } from "@/components/admin/ImageUploadField";
import ResponsiveImagePair from "@/components/admin/ResponsiveImagePair";

const TWO_LINE_HEADING_SECTIONS = new Set([
  "hero",
  "about_hero",
  "projects",
  "projects_hero",
]);

function getSectionImageSpecs(sectionKey: string, sectionType?: string): {
  desktop: ImageSpec;
  mobile: ImageSpec;
} {
  if (sectionType === "story" || sectionKey.startsWith("about_story")) {
    return {
      desktop: {
        dimensions: "1000 × 1200 px",
        ratio: "5:6 portrait",
        formats: "JPG / PNG / WebP",
        note: "Tall vertical feature image displayed beside the Story heading on the About page (matching reference).",
      },
      mobile: {
        dimensions: "750 × 1000 px",
        ratio: "3:4 portrait",
        formats: "JPG / PNG / WebP",
        note: "Optional vertical portrait crop for mobile (<1024px).",
      },
    };
  }
  switch (sectionKey) {
    case "about_intro":
      return {
        desktop: {
          dimensions: "1600 × 1000 px",
          ratio: "16:10 landscape",
          formats: "JPG / PNG / WebP",
          note: "Full-width editorial banner image displayed below the About Intro & Stats section. Leave empty to hide.",
        },
        mobile: {
          dimensions: "900 × 1200 px",
          ratio: "3:4 portrait",
          formats: "JPG / PNG / WebP",
          note: "Optional vertical banner crop for mobile screens (<1024px).",
        },
      };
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

  async function toggleSectionVisibility(sec: SectionRow) {
    const nextEnabled = !Boolean(sec.is_enabled);
    const res = await fetch("/api/admin/pages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...sec,
        is_enabled: nextEnabled,
      }),
    });
    if (res.ok) {
      setFeedback(
        `${nextEnabled ? "Shown" : "Hidden"} section "${sec.section_key}".`
      );
      await load();
    } else {
      setFeedback("Failed to update section visibility.");
    }
  }

  const pageSections = sections.filter((s) => s.page_id === activePageId);
  const activePage = pages.find((p) => p.id === activePageId);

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

      {activePage?.slug === "/about" && (
        <div className="border border-[#2b2b2b] bg-[#161616] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-[#d9ff1c] shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#dbdbd7]">
                About Page Statistics (350+, 20+, 290+, 25+)
              </p>
              <p className="text-[11px] text-[#dbdbd7]/60">
                Add, edit, reorder, or hide the metric numbers displayed under the Intro section.
              </p>
            </div>
          </div>
          <Link
            href="/admin/stats"
            className="border border-[#d9ff1c] text-[#d9ff1c] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-[#d9ff1c] hover:text-[#0f0f0f] transition-colors self-start sm:self-auto"
          >
            Manage About Stats
          </Link>
        </div>
      )}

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
                  {sec.is_enabled ? "Visible" : "Hidden"}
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
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => void toggleSectionVisibility(sec)}
                title={sec.is_enabled ? "Hide this section" : "Show this section"}
                className="inline-flex items-center gap-1.5 border border-[#5c5c5c] px-3 py-2 text-xs uppercase tracking-wider hover:border-[#d9ff1c] hover:text-[#d9ff1c] cursor-pointer"
              >
                {sec.is_enabled ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Show
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditing({ ...sec, is_enabled: Boolean(sec.is_enabled) })
                }
                className="border border-[#5c5c5c] px-4 py-2 text-xs uppercase tracking-wider hover:border-[#d9ff1c] hover:text-[#d9ff1c] cursor-pointer"
              >
                Edit Section
              </button>
            </div>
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

                {/* Hero Bottom-Left CTA Link Editor */}
                {editing.section_key === "hero" && (
                  <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-3.5 space-y-3">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#d9ff1c]">
                      Hero Bottom-Left Link (CTA)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                          Link Text
                        </label>
                        <input
                          type="text"
                          value={String(editing.cta_label ?? "")}
                          onChange={(e) =>
                            setEditing({ ...editing, cta_label: e.target.value })
                          }
                          placeholder="e.g. VIEW PORTFOLIO"
                          className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                          Link URL
                        </label>
                        <input
                          type="text"
                          value={String(editing.cta_href ?? "")}
                          onChange={(e) =>
                            setEditing({ ...editing, cta_href: e.target.value })
                          }
                          placeholder="e.g. /projects or https://..."
                          className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          typeof editing.meta_json?.cta_new_tab === "boolean"
                            ? editing.meta_json.cta_new_tab
                            : /^https?:\/\//i.test(String(editing.cta_href ?? "").trim())
                        }
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            meta_json: {
                              ...(editing.meta_json ?? {}),
                              cta_new_tab: e.target.checked,
                            },
                          })
                        }
                        className="accent-[#d9ff1c] w-4 h-4"
                      />
                      <span>Open Link in New Tab</span>
                    </label>
                    <p className="text-[11px] text-[#dbdbd7]/50">
                      Supports internal paths (e.g. /projects, /about, /contact) or external URLs (https://...). Leave blank to hide.
                    </p>
                  </div>
                )}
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

            {(() => {
              const isStory =
                editing.section_type === "story" ||
                editing.section_key.startsWith("about_story");
              return (
                [
                  ["eyebrow", "Eyebrow"],
                  ...(TWO_LINE_HEADING_SECTIONS.has(editing.section_key)
                    ? []
                    : ([["heading", "Heading"]] as const)),
                  ...(isStory ? [] : ([["subheading", "Subheading"]] as const)),
                  ...(editing.section_key === "hero" || isStory
                    ? []
                    : ([
                        ["cta_label", "CTA Label"],
                        ["cta_href", "CTA Link"],
                      ] as const)),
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
              ));
            })()}

            {editing.section_key === "about_intro" && (
              <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#d9ff1c]">
                    About Intro Display Options
                  </span>
                  <Link
                    href="/admin/stats"
                    className="text-[11px] uppercase tracking-wider text-[#d9ff1c] hover:underline"
                  >
                    Edit Stat Numbers →
                  </Link>
                </div>
                <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.meta_json?.show_stats !== false}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        meta_json: {
                          ...(editing.meta_json ?? {}),
                          show_stats: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#d9ff1c] w-4 h-4"
                  />
                  <span>Show Statistics Bar (350+, 20+, etc.)</span>
                </label>
                <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.meta_json?.show_media !== false}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        meta_json: {
                          ...(editing.meta_json ?? {}),
                          show_media: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#d9ff1c] w-4 h-4"
                  />
                  <span>Show Intro Banner Image Below Stats</span>
                </label>
              </div>
            )}

            {(editing.section_type === "story" ||
              editing.section_key.startsWith("about_story")) && (
              <div className="space-y-4">
                <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#d9ff1c]">
                      Story Entry 1 (Top)
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#dbdbd7]/50">
                      Auto-numbered (01 / 03...)
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={String(editing.subheading ?? "")}
                      onChange={(e) =>
                        setEditing({ ...editing, subheading: e.target.value })
                      }
                      placeholder="e.g. MAA COMMUNICATIONS"
                      className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editing.body ?? ""}
                      onChange={(e) =>
                        setEditing({ ...editing, body: e.target.value })
                      }
                      placeholder="Describe the role, key work, and achievements..."
                      className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                    />
                  </div>
                </div>

                <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#d9ff1c]">
                      Story Entry 2 (Bottom — Optional)
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#dbdbd7]/50">
                      Auto-numbered (02 / 04...)
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={String(editing.meta_json?.secondary_title ?? "")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          meta_json: {
                            ...(editing.meta_json ?? {}),
                            secondary_title: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. SECOND ROLE OR COMPANY"
                      className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={String(editing.meta_json?.secondary_body ?? "")}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          meta_json: {
                            ...(editing.meta_json ?? {}),
                            secondary_body: e.target.value,
                          },
                        })
                      }
                      placeholder="Leave empty if this panel only needs one story entry."
                      className="w-full bg-[#161616] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7]"
                    />
                  </div>
                </div>

                <div className="border border-[#2b2b2b] bg-[#0f0f0f] p-4 space-y-2">
                  <label className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.meta_json?.show_story_image !== false}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          meta_json: {
                            ...(editing.meta_json ?? {}),
                            show_story_image: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#d9ff1c] w-4 h-4"
                    />
                    <span>Show Story Feature Image Panel</span>
                  </label>
                  <p className="text-[11px] text-[#dbdbd7]/50">
                    Displays the tall vertical image panel beside the Story section (upload below). Uncheck to hide the image.
                  </p>
                </div>
              </div>
            )}

            {(() => {
              const specs = getSectionImageSpecs(
                editing.section_key,
                editing.section_type
              );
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

            {!(
              editing.section_type === "story" ||
              editing.section_key.startsWith("about_story")
            ) && (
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
            )}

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
