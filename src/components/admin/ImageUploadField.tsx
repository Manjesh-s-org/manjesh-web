"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";

/**
 * Reusable drag-and-drop + file-picker image upload field for the Admin Studio.
 * Uploads to `/api/admin/media` (Cloudinary in the background) and updates `value`.
 * Note: Old Cloudinary assets are automatically deleted on save/replace by the API.
 */
export default function ImageUploadField({
  value,
  onChange,
  placeholder = "/media/... or https://...",
  required = false,
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      if (data.url) {
        onChange(String(data.url));
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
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
        className={`border border-dashed px-4 py-4 text-center transition-colors cursor-pointer ${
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
              <Loader2 className="w-4 h-4 text-[#d9ff1c] animate-spin" />
              <span>Uploading image...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 text-[#d9ff1c]" />
              <span>Drop image here or click to upload</span>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="text-[11px] text-red-400">{error}</p>
      )}

      <input
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
      />

      {value && (
        <div className="relative inline-block border border-[#2b2b2b] p-2 bg-[#0f0f0f]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview"
            className="h-20 w-auto object-cover"
          />
          <button
            type="button"
            title="Remove image"
            onClick={() => onChange("")}
            className="absolute -top-2 -right-2 bg-[#0f0f0f] border border-[#5c5c5c] text-[#dbdbd7] hover:text-red-400 hover:border-red-400 p-1 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
