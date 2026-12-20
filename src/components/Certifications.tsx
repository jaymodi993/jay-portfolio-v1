"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Award, X } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { portfolio } from "@/data/portfolio";

export default function Certifications() {
  const cats = ["All", ...Array.from(new Set(portfolio.certificates.map((c) => c.category)))];
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const list = portfolio.certificates.filter((c) => cat === "All" || c.category === cat);
  const selected = portfolio.certificates.find((c) => c.image === open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="certificates" aria-labelledby="certificates-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="certificates-title" title="Certificates & awards" intro="Hackathons, workplace recognition and training. Click a card to see the full certificate." />
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter certificates">
        {cats.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-emerald-500 bg-emerald-500/10 text-emerald-300" : "border-slate-700 text-slate-400 hover:border-emerald-500/60"}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <button key={c.image} type="button" onClick={() => setOpen(c.image)} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40 text-left transition-all hover:-translate-y-1 hover:border-emerald-500/60">
            <Image src={c.image} alt={`Certificate: ${c.title}`} width={c.width} height={c.height} sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 100vw" className="aspect-[3/2] w-full object-cover object-top" />
            <div className="p-5">
              <p className="flex items-center gap-2 font-mono text-xs text-emerald-400"><Award size={14} /> {c.date}</p>
              <h3 className="mt-2 font-semibold leading-snug">{c.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{c.issuer}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{c.note}</p>
            </div>
          </button>
        ))}
      </div>
      {selected && (
        <div role="dialog" aria-modal="true" aria-label={selected.title} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4" onClick={() => setOpen(null)}>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-md bg-slate-900 p-2 text-slate-300 hover:text-emerald-400" onClick={() => setOpen(null)}><X size={22} /></button>
          <Image src={selected.image} alt={`Certificate: ${selected.title}`} width={selected.width} height={selected.height} onClick={(e) => e.stopPropagation()} className="max-h-[88vh] w-auto max-w-full rounded-lg object-contain" />
        </div>
      )}
    </section>
  );
}
