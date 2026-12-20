"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import { extras, portfolio } from "@/data/portfolio";

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min((t - t0) / 1200, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{n}</span>;
}

export default function About() {
  const stats = [
    { n: portfolio.experience.length, label: "roles: support, QA, web dev" },
    { n: portfolio.projects.length, label: "projects shown here" },
    { n: portfolio.certificates.length, label: "certificates and awards" },
    { n: 2, label: "hackathons joined" },
  ];
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="about-title" title="About me" />
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4 leading-relaxed text-slate-400">
          {portfolio.about.map((p) => <p key={p}>{p}</p>)}
          <dl className="grid gap-3 pt-4 sm:grid-cols-2">
            {extras.facts.map((f) => (
              <div key={f.label} className="rounded-lg border border-slate-800 px-4 py-3">
                <dt className="font-mono text-xs text-emerald-400">{f.label}</dt>
                <dd className="mt-1 text-sm text-slate-200">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-4 self-start">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 transition-colors hover:border-emerald-500/60">
              <p className="text-4xl font-bold text-emerald-400"><Counter to={s.n} /></p>
              <p className="mt-1 text-sm text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
