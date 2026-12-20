"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  GitBranch,
  Github,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { slugify } from "@/lib/default-data";
import type { ProjectItem, ProjectStatus } from "@/lib/types";
import { Field, inputCls, MediaUploadField, StatusPill, TagsInput, Toggle } from "@/components/admin/ui";

const STATUSES: ProjectStatus[] = ["Production", "Preview", "Building", "Archived"];

function makeEmptyProject(): ProjectItem {
  const id = `prj-${Date.now()}`;
  return {
    id,
    title: "New Project",
    slug: "new-project",
    description: "",
    kind: "Web App",
    role: "Developer",
    status: "Preview",
    featured: false,
    branch: "main",
    commitMessage: "feat: initial release",
    updatedAt: "Just now",
    domainLabel: "",
    previewImage: "",
    tech: [],
    highlights: [],
    github: "",
    live: "",
  };
}

export default function ProjectsManager({
  projects,
  onChange,
  onNotify,
}: {
  projects: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
  onNotify: (msg: string, ok?: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.kind.toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q)) ||
        (p.domainLabel ?? "").toLowerCase().includes(q)
      );
    });
  }, [projects, query, statusFilter]);

  const editing = projects.find((p) => p.id === editingId) ?? null;

  function addProject() {
    const next = makeEmptyProject();
    onChange([next, ...projects]);
    setEditingId(next.id);
  }

  function updateProject(id: string, patch: Partial<ProjectItem>) {
    onChange(projects.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function duplicateProject(p: ProjectItem) {
    const copy: ProjectItem = {
      ...p,
      id: `prj-${Date.now()}`,
      title: `${p.title} (Copy)`,
      slug: `${p.slug}-copy`,
      updatedAt: "Just now",
    };
    onChange([copy, ...projects]);
    onNotify("Project duplicated. Click Save Changes to persist.", true);
  }

  function deleteProject(id: string) {
    if (!window.confirm("Delete this project? Remember to click Save Changes after.")) return;
    onChange(projects.filter((p) => p.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function moveProject(id: string, dir: -1 | 1) {
    const idx = projects.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  return (
    <div className="space-y-5">
      {/* Vercel-style Dashboard Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, domains, or tech..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | ProjectStatus)}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-0.5">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              className={`rounded-md p-1.5 ${view === "grid" ? "bg-slate-800 text-emerald-400" : "text-slate-500 hover:text-slate-300"}`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              className={`rounded-md p-1.5 ${view === "list" ? "bg-slate-800 text-emerald-400" : "text-slate-500 hover:text-slate-300"}`}
            >
              <List size={15} />
            </button>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-white"
          >
            <Plus size={14} /> Add New...
          </button>
        </div>
      </div>

      {/* Vercel-style Project Cards / List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-500">
          No matching projects. Try clearing the search or click <strong className="text-slate-300">Add New...</strong>
        </div>
      ) : view === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const idx = projects.findIndex((item) => item.id === p.id);
            return (
              <div
                key={p.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70 transition hover:border-slate-600"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-gradient-to-br from-emerald-500/20 to-slate-900 font-mono text-xs font-bold text-emerald-300">
                        {p.title.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-sm font-semibold text-slate-100">{p.title}</h3>
                          {p.featured && <Star size={12} className="shrink-0 fill-amber-400 text-amber-400" />}
                        </div>
                        <p className="truncate font-mono text-xs text-slate-500">
                          {p.domainLabel || p.live?.replace(/^https?:\/\//i, "") || `${p.slug}.local`}
                        </p>
                      </div>
                    </div>
                    <StatusPill status={p.status} />
                  </div>

                  {p.previewImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.previewImage}
                      alt={p.title}
                      loading="lazy"
                      decoding="async"
                      className="mt-4 h-32 w-full rounded-lg border border-slate-800/90 object-cover object-top"
                    />
                  )}

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {p.description || "No description yet."}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5">
                      <GitBranch size={11} className="text-slate-500" /> {p.branch || "main"}
                    </span>
                    <span className="truncate text-slate-500">{p.commitMessage || "No commit message"}</span>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-800/80 bg-slate-900/40 px-4 py-2.5">
                  <span className="font-mono text-[11px] text-slate-500">{p.updatedAt || "—"}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveProject(p.id, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProject(p.id, 1)}
                      disabled={idx === projects.length - 1}
                      title="Move down"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateProject(p)}
                      title="Duplicate"
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                    >
                      <Copy size={13} />
                    </button>
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open live URL"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-emerald-400"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingId(p.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(p.id)}
                      title="Delete project"
                      className="rounded p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
          {filtered.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-900/50">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-900 font-mono text-[11px] font-bold text-emerald-300">
                  {p.title.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{p.title}</p>
                  <p className="truncate font-mono text-[11px] text-slate-500">
                    {p.domainLabel || p.slug} · {p.branch || "main"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={p.status} />
                {p.github && (
                  <a href={p.github} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-slate-200">
                    <Github size={14} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setEditingId(p.id)}
                  className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteProject(p.id)}
                  className="rounded p-1 text-slate-500 hover:text-red-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-over Project Editor Drawer */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setEditingId(null)}
        >
          <div
            className="h-full w-full max-w-2xl overflow-y-auto border-l border-slate-800 bg-[#020617] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="font-mono text-[11px] text-emerald-400">PROJECT SETTINGS</p>
                <h3 className="text-lg font-bold text-slate-100">{editing.title || "Untitled Project"}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                aria-label="Close editor"
                className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Project Title">
                  <input
                    value={editing.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      updateProject(editing.id, { title, slug: slugify(title) });
                    }}
                    className={inputCls}
                  />
                </Field>
                <Field label="Slug" hint="Vercel-style ID">
                  <input
                    value={editing.slug}
                    onChange={(e) => updateProject(editing.id, { slug: slugify(e.target.value) })}
                    className={`${inputCls} font-mono`}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Deployment Status">
                  <select
                    value={editing.status}
                    onChange={(e) => updateProject(editing.id, { status: e.target.value as ProjectStatus })}
                    className={inputCls}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Category / Kind">
                  <input
                    value={editing.kind}
                    onChange={(e) => updateProject(editing.id, { kind: e.target.value })}
                    placeholder="ERP, Frontend, Portfolio..."
                    className={inputCls}
                  />
                </Field>
                <Field label="Updated Label">
                  <input
                    value={editing.updatedAt}
                    onChange={(e) => updateProject(editing.id, { updatedAt: e.target.value })}
                    placeholder="Today, 2d ago, Jul 2024"
                    className={inputCls}
                  />
                </Field>
              </div>

              <Field label="Role">
                <input
                  value={editing.role}
                  onChange={(e) => updateProject(editing.id, { role: e.target.value })}
                  className={inputCls}
                />
              </Field>

              <Field label="Description">
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => updateProject(editing.id, { description: e.target.value })}
                  className={inputCls}
                />
              </Field>

              <MediaUploadField
                label="Preview Screenshot (optional)"
                value={editing.previewImage ?? ""}
                onChange={(url) => updateProject(editing.id, { previewImage: url })}
                folder="projects"
                onNotify={onNotify}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Live Demo URL">
                  <input
                    value={editing.live ?? ""}
                    onChange={(e) => updateProject(editing.id, { live: e.target.value })}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </Field>
                <Field label="GitHub Repo URL">
                  <input
                    value={editing.github ?? ""}
                    onChange={(e) => updateProject(editing.id, { github: e.target.value })}
                    placeholder="https://github.com/..."
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Domain Label">
                  <input
                    value={editing.domainLabel ?? ""}
                    onChange={(e) => updateProject(editing.id, { domainLabel: e.target.value })}
                    placeholder="app.vercel.app"
                    className={`${inputCls} font-mono`}
                  />
                </Field>
                <Field label="Git Branch">
                  <input
                    value={editing.branch}
                    onChange={(e) => updateProject(editing.id, { branch: e.target.value })}
                    placeholder="main"
                    className={`${inputCls} font-mono`}
                  />
                </Field>
                <Field label="Latest Commit">
                  <input
                    value={editing.commitMessage}
                    onChange={(e) => updateProject(editing.id, { commitMessage: e.target.value })}
                    placeholder="feat: launch v2"
                    className={inputCls}
                  />
                </Field>
              </div>

              <Toggle
                label="Featured Project"
                description="Pin with a star badge at the top of the public Vercel project grid"
                checked={editing.featured}
                onChange={(featured) => updateProject(editing.id, { featured })}
              />

              <Field label="Tech Stack">
                <TagsInput
                  values={editing.tech}
                  onChange={(tech) => updateProject(editing.id, { tech })}
                  placeholder="Add technology (e.g. Next.js)"
                />
              </Field>

              <Field label="Highlights (one per line)">
                <textarea
                  rows={4}
                  value={editing.highlights.join("\n")}
                  onChange={(e) =>
                    updateProject(editing.id, {
                      highlights: e.target.value.split("\n"),
                    })
                  }
                  onBlur={(e) =>
                    updateProject(editing.id, {
                      highlights: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="One bullet highlight per line"
                  className={inputCls}
                />
              </Field>

              <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => deleteProject(editing.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 size={14} /> Delete Project
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Done Editing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
