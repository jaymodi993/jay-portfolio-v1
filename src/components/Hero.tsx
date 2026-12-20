"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { extras, portfolio } from "@/data/portfolio";

function useTyped(words: string[], enabled: boolean): string {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (!enabled) return;
    let w = 0, c = 0, del = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const cur = words[w];
      setText(cur.slice(0, c));
      if (!del && c === cur.length) { del = true; t = setTimeout(tick, 1500); return; }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      t = setTimeout(tick, del ? 30 : 70);
    };
    tick();
    return () => clearTimeout(t);
  }, [words, enabled]);
  return text;
}

export default function Hero() {
  const reduce = useReducedMotion() ?? false;
  const typed = useTyped(extras.roles, !reduce);
  const rx = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 });
  const ry = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 });
  const { links } = portfolio;
  const icons = [
    { href: links.github, label: "GitHub", Icon: Github },
    { href: links.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: `mailto:${links.email}`, label: "Email", Icon: Mail },
  ];

  return (
    <section id="top" className="mx-auto grid max-w-5xl items-center gap-12 px-6 pb-16 pt-20 sm:pt-28 md:grid-cols-[1.1fr_0.9fr]">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Open to QA and support roles
        </p>
        <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">{portfolio.name}</h1>
        <p className="mt-3 text-xl font-semibold text-slate-300 sm:text-2xl">{portfolio.role}</p>
        <p className="mt-5 min-h-[2rem] font-mono text-base text-emerald-400 sm:text-lg" aria-live="off">
          I {typed}
          <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-emerald-400" />
        </p>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-400">{portfolio.tagline}</p>
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><MapPin size={16} /> {portfolio.location}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href="#projects" className="rounded-lg bg-emerald-500 px-6 py-3 font-medium text-slate-950 transition hover:-translate-y-0.5 hover:bg-emerald-400">View Projects</a>
          <a href="/resume.pdf" download className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-6 py-3 font-medium transition hover:-translate-y-0.5 hover:border-emerald-400 hover:text-emerald-400">
            <Download size={18} /> Download Resume
          </a>
          <div className="flex gap-1">
            {icons.map(({ href, label, Icon }) => (
              <a key={label} href={href} aria-label={label} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="rounded-md p-3 text-slate-400 transition hover:text-emerald-400">
                <Icon size={22} />
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
        }}
        onMouseLeave={() => { rx.set(0); ry.set(0); }}
        className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-2xl shadow-emerald-500/5"
      >
        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
          <i className="h-3 w-3 rounded-full bg-red-400/80" /><i className="h-3 w-3 rounded-full bg-amber-400/80" /><i className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-2 font-mono text-xs text-slate-500">~/jay: zsh</span>
        </div>
        <Image src={portfolio.photo} alt={`Portrait of ${portfolio.name}`} width={480} height={480} priority className="aspect-square w-full object-cover object-top" />
        <pre className="whitespace-pre-wrap p-4 font-mono text-xs leading-6 text-slate-400">
          <span className="text-emerald-400">$</span> whoami{"\n"}
          <span className="text-slate-200">jay_modi</span>{"\n"}
          <span className="text-emerald-400">$</span> cat focus.txt{"\n"}
          <span className="text-slate-200">manual-testing, bug-reporting, support</span>{"\n"}
          <span className="text-emerald-400">$</span> status{"\n"}
          <span className="text-emerald-300">open to work</span>
        </pre>
      </motion.div>
    </section>
  );
}
