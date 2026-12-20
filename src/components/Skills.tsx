"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import { extras, portfolio, type Level } from "@/data/portfolio";

const levelStyle: Record<Level, string> = {
  Core: "border-emerald-500 bg-emerald-500/15 text-emerald-300",
  Working: "border-emerald-500/40 text-slate-200",
  Basics: "border-slate-700 text-slate-400",
};

export default function Skills() {
  const tabs = ["All", ...portfolio.skills.map((g) => g.category)];
  const [tab, setTab] = useState("All");
  const groups = portfolio.skills.filter((g) => tab === "All" || g.category === tab);

  return (
    <section id="skills" aria-labelledby="skills-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="skills-title" title="Skills" intro="Rated honestly: Core is what I do every day, Working is what I use regularly, Basics is what I can use and am still growing in." />
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
        {tabs.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${tab === t ? "border-emerald-500 bg-emerald-500/10 text-emerald-300" : "border-slate-700 text-slate-400 hover:border-emerald-500/60"}`}>
            {t}
          </button>
        ))}
      </div>
      <div className="mb-8 flex flex-wrap gap-4 text-xs text-slate-500">
        {(["Core", "Working", "Basics"] as Level[]).map((l) => (
          <span key={l} className="inline-flex items-center gap-2"><span className={`h-3 w-3 rounded-full border ${levelStyle[l]}`} />{l}</span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="grid gap-6 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.category} className="rounded-xl border border-slate-800 p-6 transition-colors hover:border-emerald-500/60">
              <h3 className="font-semibold text-emerald-400">{g.category}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => {
                  const lvl = extras.skillLevels[s] ?? "Working";
                  return <li key={s} title={lvl} className={`rounded-md border px-3 py-1.5 font-mono text-xs ${levelStyle[lvl]}`}>{s}</li>;
                })}
              </ul>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
