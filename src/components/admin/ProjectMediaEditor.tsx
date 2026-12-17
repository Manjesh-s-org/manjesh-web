"use client";

import { Plus, Trash2 } from "lucide-react";
import ResponsiveImagePair from "@/components/admin/ResponsiveImagePair";

export interface EditableProjectMediaItem {
  id?: number;
  media_url: string;
  mobile_media_url: string;
  caption: string;
  section_title: string;
  section_body: string;
  sort_order: number;
}

export default function ProjectMediaEditor({
  items,
  onChange,
}: {
  items: EditableProjectMediaItem[];
  onChange: (next: EditableProjectMediaItem[]) => void;
}) {
  function addSlide() {
    onChange([
      ...items,
      {
        media_url: "",
        mobile_media_url: "",
        caption: "",
        section_title: "",
        section_body: "",
        sort_order: items.length + 1,
      },
    ]);
  }

  function updateSlide(idx: number, patch: Partial<EditableProjectMediaItem>) {
    onChange(
      items.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  }

  function removeSlide(idx: number) {
    onChange(items.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3 border border-[#2b2b2b] bg-[#121212] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#dbdbd7]">
            Case Study Gallery Media
          </p>
          <p className="text-[11px] text-[#dbdbd7]/50 mt-0.5">
            Editorial sections &amp; images rendered on the project detail page (supports separate desktop &amp; mobile images).
          </p>
        </div>
        <button
          type="button"
          onClick={addSlide}
          className="border border-[#d9ff1c] text-[#d9ff1c] px-3 py-1.5 text-[11px] uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#d9ff1c] hover:text-[#0f0f0f] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Slide
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-[#dbdbd7]/50 py-3 text-center border border-dashed border-[#2b2b2b]">
          No gallery media items yet. Click &ldquo;Add Slide&rdquo; to add case study imagery.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((slide, idx) => (
            <div
              key={slide.id ?? `new-${idx}`}
              className="border border-[#2b2b2b] bg-[#161616] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase text-[#d9ff1c]">
                  Gallery Item #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeSlide(idx)}
                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                    Section Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={slide.section_title ?? ""}
                    onChange={(e) =>
                      updateSlide(idx, { section_title: e.target.value })
                    }
                    placeholder="e.g. DIRECTION & SYSTEM"
                    className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                    Image Alt / Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={slide.caption ?? ""}
                    onChange={(e) =>
                      updateSlide(idx, { caption: e.target.value })
                    }
                    placeholder="Short image description"
                    className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#dbdbd7]/70 mb-1">
                  Section Body (Optional)
                </label>
                <textarea
                  rows={2}
                  value={slide.section_body ?? ""}
                  onChange={(e) =>
                    updateSlide(idx, { section_body: e.target.value })
                  }
                  className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                />
              </div>

              <ResponsiveImagePair
                label={`Slide #${idx + 1} Artwork`}
                desktopValue={slide.media_url ?? ""}
                mobileValue={slide.mobile_media_url ?? ""}
                desktopSpec={{
                  dimensions: "1600 × 1000 px",
                  ratio: "16:10 landscape",
                  formats: "JPG / PNG / WebP",
                  note: "Full-width editorial showcase frame on the case study page.",
                }}
                mobileSpec={{
                  dimensions: "900 × 1125 px",
                  ratio: "4:5 or 1:1",
                  formats: "JPG / PNG / WebP",
                  note: "Compact mobile frame for gallery showcase (<1024px).",
                }}
                onDesktopChange={(nextUrl) =>
                  updateSlide(idx, { media_url: nextUrl })
                }
                onMobileChange={(nextUrl) =>
                  updateSlide(idx, { mobile_media_url: nextUrl })
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
