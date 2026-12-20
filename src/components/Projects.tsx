"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, ExternalLink, Github, Globe, Hotel, X, type LucideIcon } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { extras, portfolio } from "@/data/portfolio";

const kindIcon: Record<string, LucideIcon> = { ERP: Building2, Frontend: Hotel, Portfolio: Globe };

export default function Projects() {
  const projects = portfolio.projects.map((p) => ({ ...p, meta: extras.projectMeta[p.title] }));
  const kinds = ["All", ...Array.from(new Set(projects.map((p) => p.meta.kind)))];
  const [filter, setFilter] = useState("All");
  const [openTitle, setOpenTitle] = useState<string | null>(null);
  const shown = projects.filter((p) => filter === "All" || p.meta.kind === filter);
  const selected = projects.find((p) => p.title === openTitle);

  useEffect(() => {
    if (!openTitle) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenTitle(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openTitle]);

  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="projects-title" title="Projects" intro="Things I have built while learning how software is made, tested and supported. Open a card for details." />
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {kinds.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${filter === k ? "border-emerald-500 bg-emerald-500/10 text-emerald-300" : "border-slate-700 text-slate-400 hover:border-emerald-500/60"}`}>
            {k}
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => {
            const Icon = kindIcon[p.meta.kind] ?? Globe;
            return (
              <motion.article key={p.title} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40 transition-colors hover:border-emerald-500/60">
                <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-600 transition-colors group-hover:text-emerald-500/70" aria-hidden="true">
                  <Icon size={44} />
                </div>
                <div className="p-6">
                  <p className="font-mono text-xs text-emerald-400">{p.meta.kind}</p>
                  <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {p.tech.map((t) => <li key={t} className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-400">{t}</li>)}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
                    <button type="button" onClick={() => setOpenTitle(p.title)} className="font-medium text-emerald-400 hover:underline">View details</button>
                    {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400"><ExternalLink size={16} /> Live Demo</a>}
                    {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400"><Github size={16} /> Source Code</a>}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={selected.title} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4" onClick={() => setOpenTitle(null)}>
            <motion.div initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} onClick={(e) => e.stopPropagation()} className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-7">
              <button type="button" aria-label="Close" onClick={() => setOpenTitle(null)} className="absolute right-4 top-4 rounded-md p-1.5 text-slate-400 hover:text-emerald-400"><X size={20} /></button>
              <p className="font-mono text-xs text-emerald-400">{selected.meta.kind}</p>
              <h3 className="mt-1 text-2xl font-bold">{selected.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{selected.meta.role}</p>
              <p className="mt-4 leading-relaxed text-slate-300">{selected.description}</p>
              <h4 className="mt-6 text-sm font-semibold text-slate-200">Highlights</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-400 marker:text-emerald-500">
                {selected.meta.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-2">
                {selected.tech.map((t) => <li key={t} className="rounded-full bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-400">{t}</li>)}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
