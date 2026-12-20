"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Lock,
  Search,
  Terminal,
} from "lucide-react";
import type { SiteData } from "@/lib/types";

type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  action: () => void;
  Icon: typeof ArrowRight;
};

export default function CommandPalette({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: SiteData;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (hash: string) => () => {
      onClose();
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    };
    const list: PaletteItem[] = [
      { id: "nav-about", group: "Navigate", label: "About me", Icon: ArrowRight, action: go("#about") },
      ...(data.sections.showServices
        ? [{ id: "nav-services", group: "Navigate", label: "Services", Icon: ArrowRight, action: go("#services") }]
        : []),
      { id: "nav-projects", group: "Navigate", label: "Projects (Vercel View)", Icon: ArrowRight, action: go("#projects") },
      { id: "nav-skills", group: "Navigate", label: "Skills", Icon: ArrowRight, action: go("#skills") },
      { id: "nav-exp", group: "Navigate", label: "Experience", Icon: ArrowRight, action: go("#experience") },
      ...(data.sections.showQaLab
        ? [{ id: "nav-qa", group: "Navigate", label: "QA Lab: Bug Report Builder", Icon: Terminal, action: go("#qa-lab") }]
        : []),
      ...(data.sections.showCertificates
        ? [{ id: "nav-certs", group: "Navigate", label: "Certificates & Awards", Icon: ArrowRight, action: go("#certificates") }]
        : []),
      { id: "nav-contact", group: "Navigate", label: "Contact", Icon: ArrowRight, action: go("#contact") },
      ...data.projects.map((p) => ({
        id: `prj-${p.id}`,
        group: "Projects",
        label: p.title,
        hint: p.status,
        Icon: p.live ? ExternalLink : FolderGit2,
        action: () => {
          onClose();
          if (p.live) {
            window.open(p.live, "_blank", "noopener,noreferrer");
          } else {
            document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
          }
        },
      })),
      {
        id: "act-email",
        group: "Actions",
        label: `Copy email (${data.links.email})`,
        Icon: Copy,
        action: () => {
          void navigator.clipboard?.writeText(data.links.email);
          onClose();
        },
      },
      ...(data.profile.resumeUrl
        ? [
            {
              id: "act-resume",
              group: "Actions",
              label: "Download Resume PDF",
              Icon: Download,
              action: () => {
                window.open(data.profile.resumeUrl, "_blank", "noopener,noreferrer");
                onClose();
              },
            },
          ]
        : []),
      {
        id: "act-admin",
        group: "Actions",
        label: "Open Admin Studio",
        hint: "/admin",
        Icon: Lock,
        action: () => {
          onClose();
          router.push("/admin");
        },
      },
    ];
    return list;
  }, [data, onClose, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q) || (i.hint ?? "").toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setSelected(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => (filtered.length ? (s - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[selected]) {
        e.preventDefault();
        filtered[selected].action();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, selected, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-slate-950/80 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl shadow-emerald-500/10"
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search size={16} className="text-slate-500" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, project, or action..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No commands match &ldquo;{query}&rdquo;</p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.Icon;
              const active = idx === selected;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelected(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    active ? "bg-emerald-500/15 text-emerald-300" : "text-slate-300 hover:bg-slate-900"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon size={15} className={active ? "text-emerald-400" : "text-slate-500"} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">{item.hint || item.group}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
