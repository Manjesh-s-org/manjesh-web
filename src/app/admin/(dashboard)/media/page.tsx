"use client";

import { useEffect, useState } from "react";
import { Upload, Link2, Trash2, Copy, Info } from "lucide-react";

interface MediaRow {
  id: number;
  title: string;
  url: string;
  mime_type: string;
  alt_text: string;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/media");
    const data = await res.json();
    setItems(data.items ?? []);
    setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setItems(data.items ?? []);
        setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAddUrl(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, url, alt_text: altText }),
    });
    const d = await res.json();
    if (!res.ok) {
      setFeedback(d.error || "Failed to register URL");
      return;
    }
    setTitle("");
    setUrl("");
    setAltText("");
    setFeedback("Media URL registered.");
    await load();
  }

  async function handleFileUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", title || file.name);
    fd.append("alt_text", altText);

    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const d = await res.json();
    setUploading(false);
    if (!res.ok) {
      setFeedback(d.error || "Upload failed");
      return;
    }
    setFile(null);
    setTitle("");
    setAltText("");
    setFeedback("Image uploaded and saved to Media Library.");
    await load();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/admin/media?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
          Assets
        </p>
        <h1 className="text-2xl font-semibold tracking-tight mt-1">
          MEDIA LIBRARY
        </h1>
        <p className="text-xs text-[#dbdbd7]/60 mt-1">
          Cloudinary status:{" "}
          <span className="text-[#d9ff1c]">
            {cloudinaryConfigured ? "Configured" : "Not configured (URL mode active)"}
          </span>
        </p>
      </div>

      {feedback && (
        <div className="border border-[#d9ff1c] bg-[#d9ff1c]/10 text-[#d9ff1c] px-4 py-3 text-xs">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleAddUrl}
          className="border border-[#2b2b2b] bg-[#161616] p-5 space-y-3"
        >
          <h2 className="text-xs uppercase tracking-wider font-semibold flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#d9ff1c]" />
            Register External HTTPS Media
          </h2>
          <input
            type="text"
            required
            placeholder="Asset title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
          />
          <input
            type="url"
            required
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Alt text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="bg-[#d9ff1c] text-[#0f0f0f] px-4 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Save Asset URL
          </button>
        </form>

        <form
          onSubmit={handleFileUpload}
          className="border border-[#2b2b2b] bg-[#161616] p-5 space-y-3"
        >
          <h2 className="text-xs uppercase tracking-wider font-semibold flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#d9ff1c]" />
            Upload Image
          </h2>
          <div className="border border-[#2b2b2b] bg-[#0f0f0f]/80 px-3 py-2 text-[11px] text-[#dbdbd7]/70 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[#d9ff1c] font-mono font-medium">
              <Info className="w-3 h-3 shrink-0" />
              Recommended Image Sizes (JPG / PNG / WebP / SVG · Max 10 MB)
            </p>
            <p className="text-[10.5px] leading-relaxed text-[#dbdbd7]/60">
              Hero: <strong className="text-[#dbdbd7]/85">1920×1080</strong> (Desktop) / <strong className="text-[#dbdbd7]/85">1080×1920</strong> (Mobile) ·
              Projects: <strong className="text-[#dbdbd7]/85">1920×1200</strong> / <strong className="text-[#dbdbd7]/85">900×1600</strong> ·
              Services: <strong className="text-[#dbdbd7]/85">900×1350</strong> / <strong className="text-[#dbdbd7]/85">900×1125</strong> ·
              Blog: <strong className="text-[#dbdbd7]/85">1200×1350</strong> ·
              OG: <strong className="text-[#dbdbd7]/85">1200×630</strong> ·
              Logos: <strong className="text-[#dbdbd7]/85">SVG / transparent PNG</strong>
            </p>
          </div>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) setFile(dropped);
            }}
            className="block border border-dashed border-[#5c5c5c] hover:border-[#d9ff1c]/70 bg-[#0f0f0f] px-4 py-4 text-center text-xs text-[#dbdbd7]/70 cursor-pointer"
          >
            <input
              type="file"
              accept="image/*,video/mp4,video/webm"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
            {file ? file.name : "Drop image here or click to select file"}
          </label>
          <button
            type="submit"
            disabled={!cloudinaryConfigured || !file || uploading}
            className="border border-[#d9ff1c] text-[#d9ff1c] px-4 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="border border-[#2b2b2b] bg-[#161616] flex flex-col"
          >
            <div className="aspect-video bg-[#0f0f0f] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.alt_text || item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold truncate">{item.title}</p>
                <p className="text-[11px] text-[#dbdbd7]/50 truncate">
                  {item.url}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#2b2b2b]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(item.url);
                    setFeedback(`Copied URL for "${item.title}"`);
                  }}
                  className="text-[11px] uppercase tracking-wider text-[#d9ff1c] flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-red-400 hover:text-red-300 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
