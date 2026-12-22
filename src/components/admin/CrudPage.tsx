"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, Search } from "lucide-react";
import ImageUploadField, { type ImageSpec } from "@/components/admin/ImageUploadField";
import ResponsiveImagePair from "@/components/admin/ResponsiveImagePair";
import ProjectMediaEditor, {
  type EditableProjectMediaItem,
} from "@/components/admin/ProjectMediaEditor";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "tags"
  | "image"
  | "project-media";

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  helpText?: string;
  mobileKey?: string;
  mobileHelpText?: string;
  spec?: ImageSpec;
  mobileSpec?: ImageSpec;
}

export interface ColumnConfig<T = Record<string, unknown>> {
  key: keyof T | string;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (row: any) => React.ReactNode;
}

export default function CrudPage<T extends { id?: number }>({
  title,
  subtitle,
  endpoint,
  fields,
  columns,
  defaultValues,
  allowCreate = true,
  allowDelete = true,
  extraBody,
  responseKey = "items",
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  fields: FieldConfig[];
  columns: ColumnConfig<T>[];
  defaultValues: Record<string, unknown>;
  allowCreate?: boolean;
  allowDelete?: boolean;
  extraBody?: Record<string, unknown>;
  responseKey?: string;
}) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      setItems(data[responseKey] ?? []);
    } catch {
      setFeedback({ type: "error", text: "Failed to load records." });
    } finally {
      setLoading(false);
    }
  }, [endpoint, responseKey]);

  useEffect(() => {
    let active = true;
    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setItems(data[responseKey] ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setFeedback({ type: "error", text: "Failed to load records." });
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, responseKey]);

  useEffect(() => {
    if (!editing && confirmDeleteId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (confirmDeleteId !== null) setConfirmDeleteId(null);
      else if (editing && !saving) setEditing(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing, confirmDeleteId, saving]);

  function openCreate() {
    setIsNew(true);
    setEditing({ ...defaultValues });
    setFeedback(null);
  }

  function openEdit(item: T) {
    setIsNew(false);
    const copy: Record<string, unknown> = { ...item };
    for (const f of fields) {
      if (f.type === "tags" && Array.isArray(copy[f.key])) {
        copy[f.key] = (copy[f.key] as string[]).join(", ");
      }
    }
    setEditing(copy);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    const payload: Record<string, unknown> = { ...editing, ...extraBody };
    for (const f of fields) {
      if (f.type === "tags") {
        const raw = String(payload[f.key] ?? "");
        payload[f.key] = raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    try {
      const res = await fetch(endpoint, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Save failed." });
        setSaving(false);
        return;
      }
      setEditing(null);
      setFeedback({
        type: "success",
        text: isNew ? "Created successfully." : "Updated successfully.",
      });
      await loadItems();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      const sep = endpoint.includes("?") ? "&" : "?";
      const res = await fetch(`${endpoint}${sep}id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Delete failed." });
        return;
      }
      setConfirmDeleteId(null);
      setFeedback({ type: "success", text: "Deleted successfully." });
      await loadItems();
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting." });
    }
  }

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    return JSON.stringify(item).toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#d9ff1c]">
            CMS Module
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">{title}</h1>
          <p className="text-xs text-[#dbdbd7]/60 mt-1">{subtitle}</p>
        </div>
        {allowCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="bg-[#d9ff1c] text-[#0f0f0f] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e7ff63] transition-colors cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            Add New
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 text-xs border ${
            feedback.type === "success"
              ? "border-[#d9ff1c] bg-[#d9ff1c]/10 text-[#d9ff1c]"
              : "border-red-500 bg-red-950/40 text-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#dbdbd7]/40" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="w-full bg-[#161616] border border-[#2b2b2b] pl-9 pr-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
        />
      </div>

      {/* Table */}
      <div className="border border-[#2b2b2b] bg-[#161616] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#2b2b2b] bg-[#121212] text-[#dbdbd7]/60 uppercase tracking-wider">
            <tr>
              {columns.map((c) => (
                <th key={String(c.key)} className="px-4 py-3 font-medium">
                  {c.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b2b2b]">
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-4 py-8 text-center text-[#dbdbd7]/50"
                >
                  Loading records...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-4 py-8 text-center text-[#dbdbd7]/50"
                >
                  No records found.
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={row.id ?? idx} className="hover:bg-[#1c1c1c]">
                  {columns.map((c) => (
                    <td key={String(c.key)} className="px-4 py-3 align-middle">
                      {c.render
                        ? c.render(row)
                        : String((row as Record<string, unknown>)[String(c.key)] ?? "")}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="p-1.5 border border-[#5c5c5c] hover:border-[#d9ff1c] hover:text-[#d9ff1c] cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {allowDelete && row.id && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(row.id!)}
                          className="p-1.5 border border-[#5c5c5c] hover:border-red-400 hover:text-red-300 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit / Create Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setEditing(null);
          }}
        >
          <div className="bg-[#161616] border border-[#5c5c5c] w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#2b2b2b] flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider">
                {isNew ? `Create ${title}` : `Edit ${title}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-[#dbdbd7]/60 hover:text-[#dbdbd7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              noValidate
              className="p-6 overflow-y-auto space-y-4 flex-1"
            >
              {fields.map((f) => {
                const val = editing[f.key];
                if (f.type === "boolean") {
                  return (
                    <label
                      key={f.key}
                      className="flex items-center gap-3 text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setEditing({ ...editing, [f.key]: e.target.checked })
                        }
                        className="accent-[#d9ff1c] w-4 h-4"
                      />
                      <span>{f.label}</span>
                    </label>
                  );
                }

                if (f.type === "project-media") {
                  const mediaItems = Array.isArray(val)
                    ? (val as EditableProjectMediaItem[])
                    : [];
                  return (
                    <ProjectMediaEditor
                      key={f.key}
                      items={mediaItems}
                      onChange={(next) =>
                        setEditing({ ...editing, [f.key]: next })
                      }
                    />
                  );
                }

                if (f.type === "image" && f.mobileKey) {
                  const mobileKey = f.mobileKey;
                  return (
                    <ResponsiveImagePair
                      key={f.key}
                      label={f.label}
                      desktopValue={String(val ?? "")}
                      mobileValue={String(editing[mobileKey] ?? "")}
                      desktopRequired={f.required}
                      desktopPlaceholder={f.placeholder}
                      desktopHelpText={f.helpText}
                      mobileHelpText={f.mobileHelpText}
                      desktopSpec={f.spec}
                      mobileSpec={f.mobileSpec}
                      onDesktopChange={(nextUrl) =>
                        setEditing((prev) =>
                          prev ? { ...prev, [f.key]: nextUrl } : prev
                        )
                      }
                      onMobileChange={(nextUrl) =>
                        setEditing((prev) =>
                          prev ? { ...prev, [mobileKey]: nextUrl } : prev
                        )
                      }
                    />
                  );
                }

                return (
                  <div key={f.key}>
                    <label className="block text-xs uppercase tracking-wider text-[#dbdbd7]/70 mb-1.5">
                      {f.label}
                      {f.required && <span className="text-[#d9ff1c] ml-1">*</span>}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea
                        rows={4}
                        required={f.required}
                        value={String(val ?? "")}
                        placeholder={f.placeholder}
                        onChange={(e) =>
                          setEditing({ ...editing, [f.key]: e.target.value })
                        }
                        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                      />
                    ) : f.type === "select" ? (
                      <select
                        value={String(val ?? "")}
                        onChange={(e) =>
                          setEditing({ ...editing, [f.key]: e.target.value })
                        }
                        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                      >
                        {f.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : f.type === "image" ? (
                      <ImageUploadField
                        value={String(val ?? "")}
                        required={f.required}
                        placeholder={f.placeholder}
                        spec={f.spec}
                        onChange={(nextUrl) =>
                          setEditing((prev) =>
                            prev ? { ...prev, [f.key]: nextUrl } : prev
                          )
                        }
                      />
                    ) : (
                      <input
                        type={f.type === "number" ? "number" : "text"}
                        required={f.required}
                        value={String(val ?? "")}
                        placeholder={f.placeholder}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            [f.key]:
                              f.type === "number"
                                ? Number(e.target.value)
                                : e.target.value,
                          })
                        }
                        className="w-full bg-[#0f0f0f] border border-[#5c5c5c] px-3 py-2 text-xs text-[#dbdbd7] focus:outline-none focus:border-[#d9ff1c]"
                      />
                    )}
                    {f.helpText && (
                      <p className="text-[11px] text-[#dbdbd7]/50 mt-1">
                        {f.helpText}
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 border-t border-[#2b2b2b] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="border border-[#5c5c5c] px-4 py-2 text-xs uppercase tracking-wider hover:border-[#dbdbd7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#d9ff1c] text-[#0f0f0f] px-5 py-2 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 hover:bg-[#e7ff63] disabled:opacity-50 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {confirmDeleteId !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteId(null);
          }}
        >
          <div className="bg-[#161616] border border-[#5c5c5c] max-w-sm w-full p-6 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-red-300">
              Confirm Deletion
            </h3>
            <p className="text-xs text-[#dbdbd7]/80">
              Are you sure you want to permanently delete this item? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="border border-[#5c5c5c] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDeleteId)}
                className="bg-red-600 text-white px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-red-500 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
