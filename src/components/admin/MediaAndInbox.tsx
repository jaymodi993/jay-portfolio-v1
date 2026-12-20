"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  Copy,
  FileText,
  Inbox,
  Loader2,
  Mail,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import type { ContactMessage, MediaAsset, MessageStatus } from "@/lib/types";

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibrary({
  onNotify,
}: {
  onNotify: (msg: string, ok?: boolean) => void;
}) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [mode, setMode] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; assets?: MediaAsset[]; mode?: string; error?: string };
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Failed to load media.", false);
        return;
      }
      setAssets(json.assets ?? []);
      setMode(json.mode ?? "");
    } catch {
      onNotify("Failed to fetch media library.", false);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as { ok?: boolean; assets?: MediaAsset[]; mode?: string; error?: string };
        if (!active) return;
        if (!res.ok || !json.ok) {
          onNotify(json.error || "Failed to load media.", false);
          return;
        }
        setAssets(json.assets ?? []);
        setMode(json.mode ?? "");
      })
      .catch(() => {
        if (active) onNotify("Failed to fetch media library.", false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", file.type === "application/pdf" ? "resume" : "general");
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: form });
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (res.ok && json.ok) uploaded += 1;
        else onNotify(json.error || `Failed to upload ${file.name}`, false);
      } catch {
        onNotify(`Network error uploading ${file.name}`, false);
      }
    }
    setUploading(false);
    if (uploaded > 0) {
      onNotify(`Uploaded ${uploaded} file${uploaded > 1 ? "s" : ""}.`, true);
      void load();
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function remove(asset: MediaAsset) {
    if (!window.confirm(`Delete ${asset.name}? Any section using this URL will break until updated.`)) return;
    const res = await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: asset.path }),
    });
    if (!res.ok) {
      onNotify("Could not delete file.", false);
      return;
    }
    setAssets((prev) => prev.filter((a) => a.path !== asset.path));
    onNotify("File deleted.", true);
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 1800);
    } catch {
      onNotify("Clipboard copy failed.", false);
    }
  }

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void uploadFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition ${
          dragOver
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-slate-700 bg-slate-900/40"
        }`}
      >
        <Upload size={26} className="text-emerald-400" />
        <p className="mt-3 text-sm font-medium text-slate-200">
          Drag & drop images or Resume PDF here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Stored in {mode === "supabase" ? "Supabase Storage (portfolio-media)" : "local public/uploads/"}
        </p>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
          className="hidden"
          onChange={(e) => void uploadFiles(e.target.files)}
        />
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploading ? "Uploading..." : "Choose files"}
          </button>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-slate-500"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-400">
          <Loader2 size={18} className="mr-2 animate-spin" /> Loading media...
        </div>
      ) : assets.length === 0 ? (
        <p className="rounded-xl border border-slate-800 bg-slate-900/30 p-8 text-center text-sm text-slate-500">
          No uploaded files yet. Existing default images live in <code className="font-mono text-slate-400">public/</code>.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => {
            const isPdf = asset.contentType === "application/pdf" || asset.name.endsWith(".pdf");
            return (
              <div
                key={asset.path}
                className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70"
              >
                <div className="flex h-36 items-center justify-center bg-slate-900">
                  {isPdf ? (
                    <div className="text-center text-slate-400">
                      <FileText size={36} className="mx-auto text-emerald-400" />
                      <p className="mt-2 font-mono text-[11px]">PDF Document</p>
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset.url} alt={asset.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate font-mono text-xs text-slate-200">{asset.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {asset.path.split("/")[0]} · {formatBytes(asset.size)}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void copy(asset.url)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60"
                    >
                      {copiedUrl === asset.url ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      {copiedUrl === asset.url ? "Copied" : "Copy URL"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(asset)}
                      aria-label={`Delete ${asset.name}`}
                      className="rounded-md border border-slate-800 p-1.5 text-slate-500 hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MessagesInbox({
  onNotify,
  onUnreadCount,
}: {
  onNotify: (msg: string, ok?: boolean) => void;
  onUnreadCount?: (count: number) => void;
}) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState<"all" | MessageStatus>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages", { cache: "no-store" });
      const json = (await res.json()) as { ok?: boolean; messages?: ContactMessage[]; error?: string };
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Failed to load inbox.", false);
        return;
      }
      const list = json.messages ?? [];
      setMessages(list);
      onUnreadCount?.(list.filter((m) => m.status === "unread").length);
    } catch {
      onNotify("Network error loading inbox.", false);
    } finally {
      setLoading(false);
    }
  }, [onNotify, onUnreadCount]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/messages", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as { ok?: boolean; messages?: ContactMessage[]; error?: string };
        if (!active) return;
        if (!res.ok || !json.ok) {
          onNotify(json.error || "Failed to load inbox.", false);
          return;
        }
        const list = json.messages ?? [];
        setMessages(list);
        onUnreadCount?.(list.filter((m) => m.status === "unread").length);
      })
      .catch(() => {
        if (active) onNotify("Network error loading inbox.", false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify, onUnreadCount]);

  async function setStatus(id: string, status: MessageStatus) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      onNotify("Failed to update status.", false);
      return;
    }
    setMessages((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, status } : m));
      onUnreadCount?.(next.filter((m) => m.status === "unread").length);
      return next;
    });
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this message permanently?")) return;
    const res = await fetch("/api/admin/messages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      onNotify("Failed to delete message.", false);
      return;
    }
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      onUnreadCount?.(next.filter((m) => m.status === "unread").length);
      return next;
    });
    onNotify("Message deleted.", true);
  }

  const counts = {
    all: messages.length,
    unread: messages.filter((m) => m.status === "unread").length,
    read: messages.filter((m) => m.status === "read").length,
    replied: messages.filter((m) => m.status === "replied").length,
  };

  const shown = messages.filter((m) => {
    if (filter !== "all" && m.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "unread", "read", "replied"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
                filter === f
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-800 text-slate-400 hover:border-slate-600"
              }`}
            >
              {f} <span className="ml-1 font-mono text-[10px] opacity-75">{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inquiries..."
            aria-label="Search contact inquiries"
            className="w-full min-w-0 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none sm:w-52"
          />
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
          >
            <RefreshCw size={13} /> <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-sm text-slate-400">
          <Loader2 size={18} className="mr-2 animate-spin" /> Loading messages...
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-500">
          <Inbox size={26} className="mx-auto mb-2 text-slate-600" />
          No contact inquiries match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((m) => (
            <div
              key={m.id}
              className={`overflow-hidden rounded-xl border p-4 sm:p-5 ${
                m.status === "unread"
                  ? "border-emerald-500/40 bg-emerald-500/[0.03]"
                  : "border-slate-800 bg-slate-900/40"
              }`}
            >
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-sm font-semibold text-slate-100">{m.name}</h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        m.status === "unread"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : m.status === "replied"
                          ? "border-sky-500/40 bg-sky-500/10 text-sky-300"
                          : "border-slate-700 text-slate-400"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-0.5 break-all font-mono text-xs text-slate-500">{m.email}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-500">
                  {new Date(m.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words rounded-lg border border-slate-800/70 bg-slate-950/60 p-3 text-sm leading-relaxed text-slate-300">
                {m.message}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: Portfolio inquiry`)}`}
                  onClick={() => void setStatus(m.id, "replied")}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 sm:flex-none sm:py-1.5"
                >
                  <Mail size={13} /> Reply via Email
                </a>
                {m.status === "unread" && (
                  <button
                    type="button"
                    onClick={() => void setStatus(m.id, "read")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:border-emerald-500/50 sm:py-1.5"
                  >
                    <CheckCheck size={13} /> Mark Read
                  </button>
                )}
                {m.status !== "unread" && (
                  <button
                    type="button"
                    onClick={() => void setStatus(m.id, "unread")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-slate-500 sm:py-1.5"
                  >
                    Mark Unread
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void remove(m.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 px-2.5 py-2 text-xs text-slate-500 hover:border-red-500/40 hover:text-red-400 sm:ml-auto sm:py-1.5"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
