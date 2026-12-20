import Link from "next/link";
import { ArrowUp, Github, Instagram, Linkedin, Lock, Mail } from "lucide-react";
import type { ProfileData, SocialLinks } from "@/lib/types";

export default function Footer({
  profile,
  links,
  footerNote,
}: {
  profile: ProfileData;
  links: SocialLinks;
  footerNote: string;
}) {
  return (
    <footer className="border-t border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-slate-500">
        <p>
          © {new Date().getFullYear()} {profile.name}. {footerNote}, {profile.location}.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {links.github && (
            <a href={links.github} aria-label="GitHub" target="_blank" rel="me noopener noreferrer" className="hover:text-emerald-400">
              <Github size={18} />
            </a>
          )}
          {links.linkedin && (
            <a href={links.linkedin} aria-label="LinkedIn" target="_blank" rel="me noopener noreferrer" className="hover:text-emerald-400">
              <Linkedin size={18} />
            </a>
          )}
          {links.instagram && (
            <a href={links.instagram} aria-label="Instagram" target="_blank" rel="me noopener noreferrer" className="hover:text-emerald-400">
              <Instagram size={18} />
            </a>
          )}
          {links.email && (
            <a href={`mailto:${links.email}`} aria-label="Email" className="hover:text-emerald-400">
              <Mail size={18} />
            </a>
          )}
          <Link href="/admin" className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-emerald-400">
            <Lock size={12} /> Admin
          </Link>
          <a href="#top" className="inline-flex items-center gap-1.5 hover:text-emerald-400">
            <ArrowUp size={16} /> Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
