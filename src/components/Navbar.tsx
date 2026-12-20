"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { portfolio } from "@/data/portfolio";

const links = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "qa-lab", label: "QA Lab" },
  { id: "certificates", label: "Awards" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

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
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-slate-950/70 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6" aria-label="Main">
        <a href="#top" className="font-semibold tracking-tight">
          {portfolio.name}
          <span className="text-emerald-400">.</span>
        </a>
        <ul className="hidden gap-6 text-sm lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} aria-current={active === l.id ? "true" : undefined} className={`transition-colors hover:text-emerald-400 ${active === l.id ? "text-emerald-400" : "text-slate-400"}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="rounded-md p-2 text-slate-300 hover:bg-slate-800 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <ul className="border-t border-slate-800 bg-slate-950 px-6 py-2 lg:hidden">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={() => setOpen(false)} className="block py-3 text-slate-300 hover:text-emerald-400">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
