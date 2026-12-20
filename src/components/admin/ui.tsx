"use client";

import { useRef, useState, type ReactNode } from "react";
import { Loader2, Plus, Upload, X } from "lucide-react";
import type { ProjectStatus } from "@/lib/types";

export const inputCls =
  "w-full rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none";

export function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">{title}</h2>
          {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs font-medium text-slate-300">
        <span>{label}</span>
        {hint && <span className="font-normal text-slate-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-left transition hover:border-slate-700"
      aria-pressed={checked}
    >
      <span>
        <span className="block text-sm font-medium text-slate-200">{label}</span>
        {description && <span className="block text-xs text-slate-500">{description}</span>}
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-emerald-500" : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export function TagsInput({
  values,
  onChange,
  placeholder = "Add item and press Enter",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  function add() {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) onChange([...values, clean]);
    setDraft("");
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span
            key={v}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300"
          >
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((item) => item !== v))}
              className="text-emerald-400/70 hover:text-emerald-200"
              aria-label={`Remove ${v}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className={inputCls}
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300"
        >
          <Plus size={14} /> Add
        </button>
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: ProjectStatus }) {
  const map: Record<ProjectStatus, { dot: string; cls: string }> = {
    Production: { dot: "bg-emerald-400", cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
    Preview: { dot: "bg-sky-400", cls: "border-sky-500/30 bg-sky-500/10 text-sky-300" },
    Building: { dot: "bg-amber-400 animate-pulse", cls: "border-amber-500/30 bg-amber-500/10 text-amber-300" },
    Archived: { dot: "bg-slate-500", cls: "border-slate-700 bg-slate-800/70 text-slate-400" },
  };
  const style = map[status] ?? map.Preview;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${style.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

export function MediaUploadField({
  label,
  value,
  onChange,
  folder,
  accept = "image/jpeg,image/png,image/webp,image/gif",
  kind = "image",
  onImageDimensions,
  onNotify,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: "profile" | "projects" | "certs" | "resume" | "general";
  accept?: string;
  kind?: "image" | "pdf";
  onImageDimensions?: (w: number, h: number) => void;
  onNotify?: (msg: string, ok?: boolean) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      if (kind === "image" && onImageDimensions) {
        await new Promise<void>((resolve) => {
          const objUrl = URL.createObjectURL(file);
          const img = new window.Image();
          img.onload = () => {
            onImageDimensions(img.naturalWidth || 1200, img.naturalHeight || 800);
            URL.revokeObjectURL(objUrl);
            resolve();
          };
          img.onerror = () => {
            URL.revokeObjectURL(objUrl);
            resolve();
          };
          img.src = objUrl;
        });
      }

      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const json = (await res.json()) as { ok?: boolean; asset?: { url: string }; error?: string };
      if (!res.ok || !json.ok || !json.asset) {
        onNotify?.(json.error || "Upload failed.", false);
        return;
      }
      onChange(json.asset.url);
      onNotify?.("Uploaded successfully! Remember to click Save Changes.", true);
    } catch {
      onNotify?.("Upload failed due to a network error.", false);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <span className="font-mono text-[11px] text-slate-500">{kind === "pdf" ? "PDF max 10MB" : "JPG/PNG/WEBP/GIF max 5MB"}</span>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {kind === "image" && value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            className="h-16 w-24 shrink-0 rounded-lg border border-slate-800 bg-slate-950 object-cover object-top"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={kind === "pdf" ? "/resume.pdf or https://..." : "/image.jpg or https://..."}
            className={inputCls}
          />
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}
