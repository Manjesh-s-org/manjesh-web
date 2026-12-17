"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";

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
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
  required?: boolean;
  variant?: "desktop" | "mobile";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionUploadsRef = useRef<Set<string>>(new Set());
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="space-y-2">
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
        <div className="relative inline-block border border-[#2b2b2b] p-1.5 bg-[#0f0f0f]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={`${variant} preview`}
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
      )}
    </div>
  );
}
