"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import type { SiteData, StatItem } from "@/lib/types";

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion() ?? false;
  const [n, setN] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min((t - t0) / 1000, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduce]);

  return <span ref={ref}>{n}</span>;
}

function resolveStatValue(stat: StatItem, data: SiteData): number {
  if (stat.auto === "experience") return data.experience.length;
  if (stat.auto === "projects") return data.projects.length;
  if (stat.auto === "certificates") return data.certificates.length;
  return stat.value;
}

export default function About({ data }: { data: SiteData }) {
  const { profile, facts, stats, sections } = data;
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="about-title" title={sections.aboutTitle} />
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4 leading-relaxed text-slate-400">
          {profile.about.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <dl className="grid gap-3 pt-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div
                key={f.id}
                className="rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-3 transition hover:border-emerald-500/40"
              >
                <dt className="font-mono text-xs text-emerald-400">{f.label}</dt>
                <dd className="mt-1 text-sm text-slate-200">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {sections.showStats && stats.length > 0 && (
          <div className="grid grid-cols-2 gap-4 self-start">
            {stats.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-500/60"
              >
                <p className="text-4xl font-bold text-emerald-400">
                  <Counter to={resolveStatValue(s, data)} />
                </p>
                <p className="mt-1 text-sm text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
