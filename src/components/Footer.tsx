import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { portfolio } from "@/data/portfolio";

export default function Footer() {
  const { links } = portfolio;
  return (
    <footer className="border-t border-slate-800">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500">
        <p>© {new Date().getFullYear()} {portfolio.name}. QA tester and software support engineer, {portfolio.location}.</p>
        <div className="flex items-center gap-4">
          <a href={links.github} aria-label="GitHub" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400"><Github size={18} /></a>
          <a href={links.linkedin} aria-label="LinkedIn" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400"><Linkedin size={18} /></a>
          <a href={`mailto:${links.email}`} aria-label="Email" className="hover:text-emerald-400"><Mail size={18} /></a>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-emerald-400"><ArrowUp size={16} /> Back to top</a>
        </div>
      </div>
    </footer>
  );
}
