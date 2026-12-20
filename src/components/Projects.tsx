"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Github,
  Globe,
  Hotel,
  Layers,
  LayoutGrid,
  List,
  Search,
  Star,
  X,
  type LucideIcon,
} from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import type { ProjectItem, ProjectStatus } from "@/lib/types";

const kindIcon: Record<string, LucideIcon> = {
  ERP: Building2,
  Frontend: Hotel,
  Portfolio: Globe,
};

const statusStyle: Record<ProjectStatus, { dot: string; badge: string }> = {
  Production: {
    dot: "bg-emerald-400",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
  Preview: {
    dot: "bg-sky-400",
    badge: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  },
  Building: {
    dot: "bg-amber-400 animate-pulse",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  Archived: {
    dot: "bg-slate-500",
    badge: "border-slate-700 bg-slate-800/70 text-slate-400",
  },
};

const STATUS_OPTIONS: Array<"All" | ProjectStatus> = [
  "All",
  "Production",
  "Preview",
  "Building",
  "Archived",
];

function getDomainText(p: ProjectItem): string {
  if (p.domainLabel) return p.domainLabel;
  if (p.live) return p.live.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  return `${p.slug || "project"}.local`;
}

export default function Projects({
  projects,
  title,
  intro,
}: {
  projects: ProjectItem[];
  title: string;
  intro: string;
}) {
  const kinds = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.kind).filter(Boolean)))],
    [projects],
  );
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (kindFilter !== "All" && p.kind !== kindFilter) return false;
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.kind.toLowerCase().includes(q) ||
        getDomainText(p).toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, query, kindFilter, statusFilter]);

  const selected = projects.find((p) => p.id === openId) ?? null;

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  async function copyUrl(p: ProjectItem) {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    const target = p.live || p.github || getDomainText(p);
    try {
      await navigator.clipboard.writeText(target);
      setCopiedId(p.id);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="projects-title" title={title} intro={intro} />
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1.5 font-mono text-xs text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {projects.filter((p) => p.status === "Production").length} Live · {projects.length} Total
        </div>
      </div>

      {/* Vercel Dashboard Toolbar */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-3.5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, domains, or tech stack..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-slate-800 bg-slate-950/80 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | ProjectStatus)}
            aria-label="Filter projects by deployment status"
            className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Statuses" : s}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-0.5">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              className={`rounded-md p-1.5 transition ${
                view === "grid" ? "bg-slate-800 text-emerald-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
              className={`rounded-md p-1.5 transition ${
                view === "list" ? "bg-slate-800 text-emerald-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kindFilter === k}
            aria-controls="projects-panel"
            onClick={() => setKindFilter(k)}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
              kindFilter === k
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                : "border-slate-800 text-slate-400 hover:border-emerald-500/50"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div id="projects-panel" role="tabpanel">
        {shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-12 text-center text-sm text-slate-500">
            No projects match your current filters.{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setKindFilter("All");
                setStatusFilter("All");
              }}
              className="text-emerald-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : view === "grid" ? (
          <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((p) => {
                const Icon = kindIcon[p.kind] ?? Layers;
                const st = statusStyle[p.status] ?? statusStyle.Preview;
                const domain = getDomainText(p);
                return (
                  <motion.article
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70 transition-all hover:-translate-y-0.5 hover:border-slate-600 hover:shadow-xl hover:shadow-emerald-500/5"
                  >
                    {/* Vercel Card Header */}
                    <div className="flex items-start justify-between gap-2 px-5 pt-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-950 text-emerald-400">
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate text-sm font-semibold text-slate-100">{p.title}</h3>
                            {p.featured && (
                              <Star
                                size={12}
                                className="shrink-0 fill-amber-400 text-amber-400"
                                aria-label="Featured project"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void copyUrl(p)}
                            title="Copy project URL"
                            className="flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-slate-500 transition hover:text-emerald-400"
                          >
                            <span className="truncate">{domain}</span>
                            {copiedId === p.id ? (
                              <Check size={10} className="shrink-0 text-emerald-400" />
                            ) : (
                              <Copy size={10} className="shrink-0 opacity-0 transition group-hover:opacity-100" />
                            )}
                          </button>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {p.status}
                      </span>
                    </div>

                    {/* Preview Frame */}
                    <button
                      type="button"
                      onClick={() => setOpenId(p.id)}
                      className="mx-5 mt-4 overflow-hidden rounded-lg border border-slate-800/90 bg-slate-900/70 text-left transition group-hover:border-slate-700"
                    >
                      {p.previewImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.previewImage}
                          alt={`${p.title} preview`}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[16/9] w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex aspect-[16/9] flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/30 p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-slate-700" />
                            <span className="h-2 w-2 rounded-full bg-slate-700" />
                            <span className="h-2 w-2 rounded-full bg-slate-700" />
                            <span className="ml-1 truncate rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                              {domain}
                            </span>
                          </div>
                          <div className="flex items-end justify-between">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400/80">
                              {p.kind}
                            </span>
                            <Icon size={24} className="text-slate-700 transition group-hover:text-emerald-500/70" />
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5 pt-4">
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">{p.description}</p>

                      <ul className="mt-3.5 flex flex-wrap gap-1.5">
                        {p.tech.slice(0, 4).map((t) => (
                          <li
                            key={t}
                            className="rounded border border-slate-800 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {t}
                          </li>
                        ))}
                        {p.tech.length > 4 && (
                          <li className="rounded border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                            +{p.tech.length - 4}
                          </li>
                        )}
                      </ul>

                      {/* Vercel Deployment Meta Footer */}
                      <div className="mt-auto pt-4">
                        <div className="flex items-center gap-2 border-t border-slate-800/80 pt-3 font-mono text-[11px] text-slate-500">
                          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-900 px-1.5 py-0.5 text-slate-400">
                            <GitBranch size={11} /> {p.branch || "main"}
                          </span>
                          <span className="truncate">{p.commitMessage || "Initial release"}</span>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setOpenId(p.id)}
                            className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:underline"
                          >
                            Inspect <ArrowUpRight size={13} />
                          </button>
                          <div className="flex items-center gap-3 text-slate-400">
                            <span className="font-mono text-[10px] text-slate-500">{p.updatedAt}</span>
                            {p.github && (
                              <a
                                href={p.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${p.title} source code`}
                                className="hover:text-white"
                              >
                                <Github size={14} />
                              </a>
                            )}
                            {p.live && (
                              <a
                                href={p.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${p.title} live demo`}
                                className="hover:text-emerald-400"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
            {shown.map((p) => {
              const Icon = kindIcon[p.kind] ?? Layers;
              const st = statusStyle[p.status] ?? statusStyle.Preview;
              return (
                <div
                  key={p.id}
                  className="flex flex-col gap-3 p-4 transition hover:bg-slate-900/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-emerald-400">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenId(p.id)}
                          className="truncate text-sm font-semibold text-slate-100 hover:text-emerald-400"
                        >
                          {p.title}
                        </button>
                        {p.featured && <Star size={12} className="fill-amber-400 text-amber-400" />}
                      </div>
                      <p className="truncate font-mono text-[11px] text-slate-500">
                        {getDomainText(p)} · {p.branch || "main"} · {p.commitMessage}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] ${st.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                      {p.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{p.updatedAt}</span>
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label="Source code" className="text-slate-400 hover:text-white">
                        <Github size={15} />
                      </a>
                    )}
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label="Live demo" className="text-slate-400 hover:text-emerald-400">
                        <ExternalLink size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenId(p.id)}
                      className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
            onClick={() => setOpenId(null)}
          >
            <motion.div
              initial={{ y: 20, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950 p-6 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpenId(null)}
                className="absolute right-4 top-4 rounded-md p-1.5 text-slate-400 hover:bg-slate-900 hover:text-emerald-400"
              >
                <X size={20} />
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-emerald-400">{selected.kind}</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    statusStyle[selected.status].badge
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusStyle[selected.status].dot}`} />
                  {selected.status}
                </span>
              </div>

              <h3 className="mt-2 pr-8 text-2xl font-bold">{selected.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{selected.role}</p>

              {selected.previewImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.previewImage}
                  alt={`${selected.title} screenshot`}
                  decoding="async"
                  className="mt-4 w-full rounded-xl border border-slate-800 object-cover"
                />
              )}

              <p className="mt-4 text-sm leading-relaxed text-slate-300">{selected.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 font-mono text-xs text-slate-400">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <GitBranch size={13} className="text-emerald-400" /> {selected.branch || "main"}
                </span>
                <span className="truncate">{selected.commitMessage}</span>
                <span className="ml-auto text-slate-500">{selected.updatedAt}</span>
              </div>

              {selected.highlights.length > 0 && (
                <>
                  <h4 className="mt-6 text-sm font-semibold text-slate-200">Highlights</h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-400 marker:text-emerald-500">
                    {selected.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </>
              )}

              <ul className="mt-5 flex flex-wrap gap-2">
                {selected.tech.map((t) => (
                  <li key={t} className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-400">
                    {t}
                  </li>
                ))}
              </ul>

              {(selected.live || selected.github) && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
                  {selected.live && (
                    <a
                      href={selected.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      <ExternalLink size={14} /> Visit Live Deployment
                    </a>
                  )}
                  {selected.github && (
                    <a
                      href={selected.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-200 hover:border-emerald-500/60"
                    >
                      <Github size={14} /> View Source Code
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
