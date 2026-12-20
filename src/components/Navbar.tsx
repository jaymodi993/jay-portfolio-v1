"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Menu, Search, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import type { SiteData } from "@/lib/types";

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), {
  ssr: false,
});

export default function Navbar({ data }: { data: SiteData }) {
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [active, setActive] = useState("");

  const links = useMemo(
    () => [
      { id: "about", label: "About" },
      ...(data.sections.showServices ? [{ id: "services", label: "Services" }] : []),
      { id: "projects", label: "Projects" },
      { id: "skills", label: "Skills" },
      { id: "experience", label: "Experience" },
      ...(data.sections.showQaLab ? [{ id: "qa-lab", label: "QA Lab" }] : []),
      ...(data.sections.showCertificates ? [{ id: "certificates", label: "Awards" }] : []),
      { id: "contact", label: "Contact" },
    ],
    [data.sections.showCertificates, data.sections.showQaLab, data.sections.showServices],
  );

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [links]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-slate-950/75 backdrop-blur-lg">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6" aria-label="Main">
          <a
            href="#top"
            className="shrink-0 text-xl font-bold tracking-tight transition hover:opacity-90 sm:text-2xl"
          >
            {(data.profile.logoText?.trim() || data.profile.name).replace(/\.+$/, "")}
            <span className="text-emerald-400">.</span>
          </a>

          <ul className="hidden gap-5 text-sm lg:flex">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? "true" : undefined}
                  className={`transition-colors hover:text-emerald-400 ${
                    active === l.id ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick search"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-400 transition hover:border-emerald-500/50 hover:text-slate-200"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-slate-700 bg-slate-950 px-1 py-0.5 font-mono text-[10px] text-slate-500 xl:inline">
                Ctrl K
              </kbd>
            </button>

            <div className="hidden sm:block">
              <ThemeToggle compact />
            </div>

            <button
              type="button"
              className="rounded-md p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t border-slate-800 bg-slate-950 px-4 py-3 lg:hidden sm:px-6">
            <ul>
              {links.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className="block py-2.5 text-slate-300 hover:text-emerald-400"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
              <span className="text-xs text-slate-500">Theme</span>
              <ThemeToggle />
            </div>
          </div>
        )}
      </header>

      {paletteOpen && (
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} data={data} />
      )}
    </>
  );
}
