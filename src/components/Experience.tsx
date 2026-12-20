"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import type { ExperienceItem } from "@/lib/types";

export default function Experience({
  experience,
  title,
  intro,
}: {
  experience: ExperienceItem[];
  title: string;
  intro: string;
}) {
  const [open, setOpen] = useState(0);
  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="experience-title" title={title} intro={intro} />
      <ol className="space-y-4 border-l border-slate-800 pl-6">
        {experience.map((j, i) => {
          const isOpen = open === i;
          return (
            <li key={j.id} className="relative">
              <span
                className={`absolute -left-[31px] top-5 h-2.5 w-2.5 rounded-full ring-4 ring-slate-950 transition-colors ${
                  isOpen ? "bg-emerald-400" : "bg-slate-600"
                }`}
                aria-hidden="true"
              />
              <div
                className={`rounded-xl border bg-slate-900/40 transition-colors ${
                  isOpen ? "border-emerald-500/50" : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span>
                    <span className="block font-mono text-xs text-emerald-400">{j.period}</span>
                    <span className="mt-1 block text-lg font-semibold">{j.role}</span>
                    <span className="block text-sm text-slate-500">
                      {j.company}, {j.location}
                    </span>
                  </span>
                  <ChevronDown
                    className={`shrink-0 text-slate-500 transition-transform ${
                      isOpen ? "rotate-180 text-emerald-400" : ""
                    }`}
                    size={20}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden px-5 text-sm leading-relaxed text-slate-400"
                    >
                      <li className="list-none pb-5">
                        <ul className="list-disc space-y-1.5 pl-5 marker:text-emerald-500">
                          {j.bullets.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      </li>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
