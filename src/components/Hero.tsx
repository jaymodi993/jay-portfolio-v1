"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Check, Copy, Download, Github, Instagram, Linkedin, Mail, MapPin } from "lucide-react";
import { isExternalImage } from "@/lib/default-data";
import type { SiteData } from "@/lib/types";

type TermCmd = "whoami" | "stack" | "certs" | "contact";

function useTyped(words: string[], enabled: boolean): string {
  const [text, setText] = useState(words[0] ?? "");
  useEffect(() => {
    if (!enabled || words.length === 0) return;
    let w = 0,
      c = 0,
      del = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const cur = words[w] ?? "";
      setText(cur.slice(0, c));
      if (!del && c === cur.length) {
        del = true;
        t = setTimeout(tick, 1500);
        return;
      }
      if (del && c === 0) {
        del = false;
        w = (w + 1) % words.length;
      }
      c += del ? -1 : 1;
      t = setTimeout(tick, del ? 30 : 70);
    };
    tick();
    return () => clearTimeout(t);
  }, [words, enabled]);
  return enabled && words.length > 0 ? text : (words[0] ?? "");
}

export default function Hero({ data }: { data: SiteData }) {
  const { profile, links, sections, skills, certificates } = data;
  const reduce = useReducedMotion() ?? false;
  const typed = useTyped(profile.roles, !reduce);
  const rx = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 });
  const ry = useSpring(useMotionValue(0), { stiffness: 150, damping: 15 });
  const [cmd, setCmd] = useState<TermCmd>("whoami");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const icons = [
    { href: links.github, label: "GitHub", Icon: Github },
    { href: links.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: links.instagram ?? "", label: "Instagram", Icon: Instagram },
    { href: `mailto:${links.email}`, label: "Email", Icon: Mail },
  ].filter((i) => i.href);

  const topSkills = skills
    .flatMap((g) => g.items)
    .filter((s) => s.level === "Core")
    .slice(0, 6)
    .map((s) => s.name)
    .join(", ");

  async function copyEmail() {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(links.email);
      setCopiedEmail(true);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  }

  return (
    <section
      id="top"
      className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-16 sm:pt-24 md:grid-cols-[1.15fr_0.85fr]"
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {profile.badgeText}
        </p>
        <h1 className="mt-5 text-5xl font-bold tracking-tight sm:text-7xl">{profile.name}</h1>
        <p className="mt-3 text-xl font-semibold text-slate-300 sm:text-2xl">{profile.role}</p>
        <p className="mt-5 min-h-[2rem] font-mono text-base text-emerald-400 sm:text-lg" aria-live="off">
          I {typed}
          <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-emerald-400" />
        </p>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-400">{profile.tagline}</p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} /> {profile.location}
          </span>
          <button
            type="button"
            onClick={() => void copyEmail()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/60 px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            {copiedEmail ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            {copiedEmail ? "Email copied" : links.email}
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <a
            href="#projects"
            className="rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:bg-emerald-400"
          >
            {sections.heroCtaPrimary}
          </a>
          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              download
              target={isExternalImage(profile.resumeUrl) ? "_blank" : undefined}
              rel={isExternalImage(profile.resumeUrl) ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-6 py-3 text-sm font-medium transition hover:-translate-y-0.5 hover:border-emerald-400 hover:text-emerald-400"
            >
              <Download size={17} /> {sections.heroCtaSecondary}
            </a>
          )}
          <div className="flex gap-1">
            {icons.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "me noopener noreferrer" : undefined}
                className="rounded-md p-2.5 text-slate-400 transition hover:text-emerald-400"
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.08 }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        onMouseMove={(e) => {
          if (reduce) return;
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 9);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 9);
        }}
        onMouseLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-2xl shadow-emerald-500/5"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <i className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <i className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 font-mono text-xs text-slate-500">{profile.terminalHost}</span>
          </div>
          <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
            interactive
          </span>
        </div>

        <Image
          src={profile.photo || "/jay.jpg"}
          alt={`Portrait of ${profile.name}`}
          width={480}
          height={480}
          priority
          unoptimized={isExternalImage(profile.photo || "/jay.jpg")}
          className="aspect-square w-full object-cover object-top"
        />

        {/* Interactive Terminal Command Tabs */}
        <div className="border-t border-slate-800 bg-slate-950/70">
          <div className="flex flex-wrap gap-1 border-b border-slate-800/80 px-3 py-2" role="tablist" aria-label="Terminal commands">
            {(["whoami", "stack", "certs", "contact"] as TermCmd[]).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cmd === c}
                onClick={() => setCmd(c)}
                className={`rounded px-2 py-0.5 font-mono text-[11px] transition ${
                  cmd === c
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-500 hover:bg-slate-900 hover:text-slate-300"
                }`}
              >
                $ {c}
              </button>
            ))}
          </div>
          <pre className="min-h-[88px] whitespace-pre-wrap p-4 font-mono text-xs leading-6 text-slate-400">
            {cmd === "whoami" && (
              <>
                <span className="text-emerald-400">$</span> whoami{"\n"}
                <span className="text-slate-200">{profile.terminalUser}</span> · {profile.location}{"\n"}
                <span className="text-emerald-400">$</span> status →{" "}
                <span className="text-emerald-300">{profile.terminalStatus}</span>
              </>
            )}
            {cmd === "stack" && (
              <>
                <span className="text-emerald-400">$</span> cat core-skills.txt{"\n"}
                <span className="text-slate-200">{topSkills || profile.terminalFocus}</span>{"\n"}
                <span className="text-slate-500">focus: {profile.terminalFocus}</span>
              </>
            )}
            {cmd === "certs" && (
              <>
                <span className="text-emerald-400">$</span> ls awards/ | wc -l{"\n"}
                <span className="text-slate-200">{certificates.length} verified certificates &amp; awards</span>{"\n"}
                <span className="text-slate-500">latest: {certificates[0]?.title ?? "—"}</span>
              </>
            )}
            {cmd === "contact" && (
              <>
                <span className="text-emerald-400">$</span> echo $CONTACT{"\n"}
                <span className="text-slate-200">{links.email}</span>{"\n"}
                <span className="text-emerald-300">reply speed: fast ✓</span>
              </>
            )}
          </pre>
        </div>
      </motion.div>
    </section>
  );
}
