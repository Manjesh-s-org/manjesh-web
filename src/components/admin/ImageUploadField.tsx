"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2, Info } from "lucide-react";

export interface ImageSpec {
  dimensions: string;
  ratio?: string;
  formats?: string;
  maxSize?: string;
  note?: string;
}

/**
 * Reusable drag-and-drop + file-picker image upload field for the Admin Studio.
 * Uploads to `/api/admin/media` (Cloudinary in the background) and updates `value`.
 *
 * Cloud cleanup behavior:
 * - Saved URLs replaced or cleared are automatically deleted from Cloudinary
 *   by the server API when the form is saved (so Cancel never destroys live media).
 * - Unsaved temporary uploads from the current editing session are immediately
 *   deleted from Cloudinary if replaced or cleared before saving.
 */
export default function ImageUploadField({
  value,
  onChange,
  placeholder = "/media/... or https://...",
  required = false,
  variant = "desktop",
  spec,
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
  required?: boolean;
  variant?: "desktop" | "mobile";
  spec?: ImageSpec;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionUploadsRef = useRef<Set<string>>(new Set());
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewDims, setPreviewDims] = useState<{
    src: string;
    width: number;
    height: number;
  } | null>(null);

  async function cleanupIfUnsavedSessionUpload(urlToCheck: string) {
    const trimmed = urlToCheck.trim();
    if (!trimmed || !sessionUploadsRef.current.has(trimmed)) return;
    sessionUploadsRef.current.delete(trimmed);
    try {
      await fetch(`/api/admin/media?url=${encodeURIComponent(trimmed)}`, {
        method: "DELETE",
      });
    } catch {
      // Non-fatal: server will ignore if already cleaned up
    }
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    const previousValue = value;
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append(
        "title",
        variant === "mobile" ? `[Mobile] ${file.name}` : file.name
      );
      fd.append("variant", variant);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      if (data.url) {
        const nextUrl = String(data.url);
        sessionUploadsRef.current.add(nextUrl);
        onChange(nextUrl);
        if (previousValue && previousValue !== nextUrl) {
          void cleanupIfUnsavedSessionUpload(previousValue);
        }
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  function handleClear() {
    const prev = value;
    onChange("");
    if (prev) {
      void cleanupIfUnsavedSessionUpload(prev);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  }

  const activeDims =
    previewDims && previewDims.src === value ? previewDims : null;

  const orientationWarning = (() => {
    if (!activeDims || !spec?.ratio) return null;
    const actualRatio = activeDims.width / activeDims.height;
    const lower = spec.ratio.toLowerCase();
    if (lower.includes("portrait") && actualRatio > 0.92) {
      return `Current image is ${actualRatio >= 1.08 ? "landscape" : "square"} (${activeDims.width}×${activeDims.height}) — recommended is portrait (${spec.dimensions}). Sides may be cropped to fit.`;
    }
    if (lower.includes("landscape") && actualRatio < 1.05) {
      return `Current image is ${actualRatio <= 0.92 ? "portrait" : "square"} (${activeDims.width}×${activeDims.height}) — recommended is landscape (${spec.dimensions}).`;
    }
    return null;
  })();

  return (
    <div className="space-y-2">
      {spec && (
        <div className="border border-[#2b2b2b] bg-[#0f0f0f]/80 px-2.5 py-2 text-[11px] leading-snug space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#dbdbd7]/85">
            <span className="inline-flex items-center gap-1 text-[#d9ff1c] font-mono font-medium">
              <Info className="w-3 h-3 shrink-0" />
              {spec.dimensions}
            </span>
            {spec.ratio && (
              <span className="text-[#dbdbd7]/60">({spec.ratio})</span>
            )}
            <span className="text-[#dbdbd7]/45">
              · {spec.formats || "JPG / PNG / WebP"} ·{" "}
              {spec.maxSize || "Max 10 MB"}
            </span>
          </div>
          {spec.note && (
            <p className="text-[#dbdbd7]/55 text-[10.5px]">{spec.note}</p>
          )}
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`border border-dashed px-3 py-3.5 text-center transition-colors cursor-pointer ${
          dragging
            ? "border-[#d9ff1c] bg-[#d9ff1c]/10"
            : "border-[#5c5c5c] bg-[#0f0f0f] hover:border-[#d9ff1c]/70"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
            e.target.value = "";
          }}
        />
        <div className="flex items-center justify-center gap-2 text-xs text-[#dbdbd7]/80">
          {uploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 text-[#d9ff1c] animate-spin shrink-0" />
              <span>Uploading {variant} image...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5 text-[#d9ff1c] shrink-0" />
              <span>
                {variant === "mobile"
                  ? "Drop mobile image or click to upload"
                  : "Drop desktop image or click to upload"}
              </span>
            </>
          )}
        </div>
      </div>

      {error && <p className="text-[11px] text-red-400">{error}</p>}

      <input
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
      />

      {value && (
        <div className="flex items-end gap-3">
          <div className="relative inline-block border border-[#2b2b2b] p-1.5 bg-[#0f0f0f]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={`${variant} preview`}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  setPreviewDims({
                    src: value,
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                  });
                }
              }}
              className="h-20 w-auto max-w-[180px] object-cover"
            />
            <button
              type="button"
              title={`Remove ${variant} image`}
              onClick={handleClear}
              className="absolute -top-2 -right-2 bg-[#0f0f0f] border border-[#5c5c5c] text-[#dbdbd7] hover:text-red-400 hover:border-red-400 p-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          {activeDims && (
            <div className="space-y-0.5 pb-1">
              <span className="block text-[10.5px] font-mono text-[#dbdbd7]/55">
                Current: {activeDims.width} × {activeDims.height} px
              </span>
              {orientationWarning && (
                <span className="block text-[10.5px] text-amber-300/90 leading-snug">
                  {orientationWarning}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
