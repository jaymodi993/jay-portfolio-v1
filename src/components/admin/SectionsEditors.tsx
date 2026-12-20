"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type {
  CertificateItem,
  ExperienceItem,
  FactItem,
  JsonLdData,
  ProfileData,
  QaLabData,
  SectionsConfig,
  SeoData,
  ServiceIcon,
  ServiceItem,
  SkillGroup,
  SkillLevel,
  SocialLinks,
  StatItem,
} from "@/lib/types";
import { Field, inputCls, MediaUploadField, Panel, TagsInput, Toggle } from "@/components/admin/ui";

const SERVICE_ICONS: ServiceIcon[] = [
  "ClipboardCheck",
  "Headset",
  "Code2",
  "ShieldCheck",
  "Bug",
  "Wrench",
  "Layers",
  "Globe",
];

const SKILL_LEVELS: SkillLevel[] = ["Core", "Working", "Basics"];

export function ProfileEditor({
  profile,
  links,
  onProfile,
  onLinks,
  onNotify,
}: {
  profile: ProfileData;
  links: SocialLinks;
  onProfile: (next: ProfileData) => void;
  onLinks: (next: SocialLinks) => void;
  onNotify: (msg: string, ok?: boolean) => void;
}) {
  return (
    <div className="space-y-5">
      <Panel title="Identity & Hero" description="Displayed at the top of your site, in the header, and in SEO metadata.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name">
            <input value={profile.name} onChange={(e) => onProfile({ ...profile, name: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Navbar Logo Text" hint="Leave blank to use Full Name">
            <input
              value={profile.logoText ?? ""}
              onChange={(e) => onProfile({ ...profile, logoText: e.target.value })}
              placeholder={profile.name || "Jay Modi"}
              className={inputCls}
            />
          </Field>
          <Field label="Role / Headline">
            <input value={profile.role} onChange={(e) => onProfile({ ...profile, role: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Status Pill Text">
            <input value={profile.badgeText} onChange={(e) => onProfile({ ...profile, badgeText: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Location">
            <input value={profile.location} onChange={(e) => onProfile({ ...profile, location: e.target.value })} className={inputCls} />
          </Field>
        </div>

        <div className="mt-4 space-y-4">
          <Field label="Hero Tagline">
            <textarea rows={2} value={profile.tagline} onChange={(e) => onProfile({ ...profile, tagline: e.target.value })} className={inputCls} />
          </Field>

          <Field label="Typing Effect Phrases" hint="One rotating phrase after 'I ...'">
            <TagsInput
              values={profile.roles}
              onChange={(roles) => onProfile({ ...profile, roles })}
              placeholder="e.g. automate regression tests"
            />
          </Field>

          <MediaUploadField
            label="Profile Photo"
            value={profile.photo}
            onChange={(photo) => onProfile({ ...profile, photo })}
            folder="profile"
            onNotify={onNotify}
          />

          <MediaUploadField
            label="Resume PDF"
            value={profile.resumeUrl}
            onChange={(resumeUrl) => onProfile({ ...profile, resumeUrl })}
            folder="resume"
            accept="application/pdf"
            kind="pdf"
            onNotify={onNotify}
          />
        </div>
      </Panel>

      <Panel
        title="About Paragraphs"
        action={
          <button
            type="button"
            onClick={() => onProfile({ ...profile, about: [...profile.about, ""] })}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60"
          >
            <Plus size={14} /> Add Paragraph
          </button>
        }
      >
        <div className="space-y-3">
          {profile.about.map((p, idx) => (
            <div key={idx} className="flex gap-2">
              <textarea
                rows={3}
                value={p}
                onChange={(e) => {
                  const next = [...profile.about];
                  next[idx] = e.target.value;
                  onProfile({ ...profile, about: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => onProfile({ ...profile, about: profile.about.filter((_, i) => i !== idx) })}
                aria-label="Remove paragraph"
                className="self-start rounded-lg border border-slate-800 p-2 text-slate-500 hover:border-red-500/40 hover:text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Interactive Hero Terminal">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Terminal Title Bar">
            <input value={profile.terminalHost} onChange={(e) => onProfile({ ...profile, terminalHost: e.target.value })} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="whoami Output">
            <input value={profile.terminalUser} onChange={(e) => onProfile({ ...profile, terminalUser: e.target.value })} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="focus.txt Output">
            <input value={profile.terminalFocus} onChange={(e) => onProfile({ ...profile, terminalFocus: e.target.value })} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="status Output">
            <input value={profile.terminalStatus} onChange={(e) => onProfile({ ...profile, terminalStatus: e.target.value })} className={`${inputCls} font-mono`} />
          </Field>
        </div>
      </Panel>

      <Panel title="Social & Contact Links">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email Address">
            <input type="email" value={links.email} onChange={(e) => onLinks({ ...links, email: e.target.value })} className={inputCls} />
          </Field>
          <Field label="GitHub URL">
            <input value={links.github} onChange={(e) => onLinks({ ...links, github: e.target.value })} className={inputCls} />
          </Field>
          <Field label="LinkedIn URL">
            <input value={links.linkedin} onChange={(e) => onLinks({ ...links, linkedin: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Instagram URL">
            <input value={links.instagram ?? ""} onChange={(e) => onLinks({ ...links, instagram: e.target.value })} placeholder="https://www.instagram.com/..." className={inputCls} />
          </Field>
          <Field label="Twitter / X URL (optional)">
            <input value={links.twitter ?? ""} onChange={(e) => onLinks({ ...links, twitter: e.target.value })} placeholder="https://x.com/..." className={inputCls} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}

export function ExperienceEditor({
  items,
  onChange,
}: {
  items: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
}) {
  function update(id: string, patch: Partial<ExperienceItem>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }
  function move(idx: number, dir: -1 | 1) {
    const t = idx + dir;
    if (t < 0 || t >= items.length) return;
    const next = [...items];
    const [row] = next.splice(idx, 1);
    next.splice(t, 0, row);
    onChange(next);
  }
  return (
    <Panel
      title="Work Experience & Training"
      description="Shown as an interactive accordion timeline."
      action={
        <button
          type="button"
          onClick={() =>
            onChange([
              {
                id: `exp-${Date.now()}`,
                role: "New Role",
                company: "Company Name",
                location: "City",
                period: "2026 – Present",
                bullets: ["Describe your key impact here"],
              },
              ...items,
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus size={14} /> Add Role
        </button>
      }
    >
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div key={item.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-emerald-400">#{idx + 1} · {item.role || "Untitled"}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-30"><ArrowUp size={13} /></button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-white disabled:opacity-30"><ArrowDown size={13} /></button>
                <button type="button" onClick={() => onChange(items.filter((x) => x.id !== item.id))} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={13} /></button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Role Title"><input value={item.role} onChange={(e) => update(item.id, { role: e.target.value })} className={inputCls} /></Field>
              <Field label="Company"><input value={item.company} onChange={(e) => update(item.id, { company: e.target.value })} className={inputCls} /></Field>
              <Field label="Location"><input value={item.location} onChange={(e) => update(item.id, { location: e.target.value })} className={inputCls} /></Field>
              <Field label="Period"><input value={item.period} onChange={(e) => update(item.id, { period: e.target.value })} className={inputCls} /></Field>
            </div>
            <Field label="Bullet Points (one per line)">
              <textarea
                rows={4}
                value={item.bullets.join("\n")}
                onChange={(e) => update(item.id, { bullets: e.target.value.split("\n") })}
                onBlur={(e) => update(item.id, { bullets: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
                className={inputCls}
              />
            </Field>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function SkillsEditor({
  groups,
  onChange,
}: {
  groups: SkillGroup[];
  onChange: (next: SkillGroup[]) => void;
}) {
  function updateGroup(id: string, patch: Partial<SkillGroup>) {
    onChange(groups.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }
  return (
    <Panel
      title="Skills & Ratings"
      description="Organize skills into filterable categories with Core, Working, or Basics level."
      action={
        <button
          type="button"
          onClick={() =>
            onChange([...groups, { id: `skg-${Date.now()}`, category: "New Category", items: [{ name: "New Skill", level: "Working" }] }])
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus size={14} /> Add Category
        </button>
      }
    >
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2">
              <input
                value={g.category}
                onChange={(e) => updateGroup(g.id, { category: e.target.value })}
                className={`${inputCls} font-semibold`}
              />
              <button
                type="button"
                onClick={() => onChange(groups.filter((x) => x.id !== g.id))}
                className="rounded-lg border border-slate-800 p-2 text-slate-500 hover:border-red-500/40 hover:text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="space-y-2">
              {g.items.map((sk, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <input
                    value={sk.name}
                    onChange={(e) => {
                      const next = [...g.items];
                      next[idx] = { ...sk, name: e.target.value };
                      updateGroup(g.id, { items: next });
                    }}
                    className={inputCls}
                  />
                  <select
                    value={sk.level}
                    onChange={(e) => {
                      const next = [...g.items];
                      next[idx] = { ...sk, level: e.target.value as SkillLevel };
                      updateGroup(g.id, { items: next });
                    }}
                    className="w-32 shrink-0 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    {SKILL_LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => updateGroup(g.id, { items: g.items.filter((_, i) => i !== idx) })}
                    className="rounded-lg p-2 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => updateGroup(g.id, { items: [...g.items, { name: "", level: "Working" }] })}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-emerald-500/60"
            >
              <Plus size={12} /> Add Skill
            </button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ServicesFactsEditor({
  services,
  facts,
  stats,
  onServices,
  onFacts,
  onStats,
}: {
  services: ServiceItem[];
  facts: FactItem[];
  stats: StatItem[];
  onServices: (next: ServiceItem[]) => void;
  onFacts: (next: FactItem[]) => void;
  onStats: (next: StatItem[]) => void;
}) {
  return (
    <div className="space-y-5">
      <Panel
        title="Quick Facts (About Section)"
        action={
          <button type="button" onClick={() => onFacts([...facts, { id: `fact-${Date.now()}`, label: "Label", value: "Value" }])} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60">
            <Plus size={13} /> Add Fact
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {facts.map((f) => (
            <div key={f.id} className="flex gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex-1 space-y-2">
                <input value={f.label} onChange={(e) => onFacts(facts.map((x) => (x.id === f.id ? { ...x, label: e.target.value } : x)))} placeholder="Label" className={`${inputCls} text-xs`} />
                <input value={f.value} onChange={(e) => onFacts(facts.map((x) => (x.id === f.id ? { ...x, value: e.target.value } : x)))} placeholder="Value" className={inputCls} />
              </div>
              <button type="button" onClick={() => onFacts(facts.filter((x) => x.id !== f.id))} className="self-start p-1 text-slate-500 hover:text-red-400"><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Animated Counter Stats"
        description="Choose Auto to count items dynamically, or set a custom number."
        action={
          <button type="button" onClick={() => onStats([...stats, { id: `stat-${Date.now()}`, label: "custom stat", value: 1, auto: "none" }])} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60">
            <Plus size={13} /> Add Stat
          </button>
        }
      >
        <div className="space-y-2">
          {stats.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <select
                value={s.auto ?? "none"}
                onChange={(e) => onStats(stats.map((x) => (x.id === s.id ? { ...x, auto: e.target.value as StatItem["auto"] } : x)))}
                className="w-40 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
              >
                <option value="none">Custom value</option>
                <option value="experience">Auto: Experience</option>
                <option value="projects">Auto: Projects</option>
                <option value="certificates">Auto: Certificates</option>
              </select>
              <input
                type="number"
                disabled={(s.auto ?? "none") !== "none"}
                value={s.value}
                onChange={(e) => onStats(stats.map((x) => (x.id === s.id ? { ...x, value: Number(e.target.value) || 0 } : x)))}
                className="w-24 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 disabled:opacity-40"
              />
              <input
                value={s.label}
                onChange={(e) => onStats(stats.map((x) => (x.id === s.id ? { ...x, label: e.target.value } : x)))}
                className={inputCls}
              />
              <button type="button" onClick={() => onStats(stats.filter((x) => x.id !== s.id))} className="p-2 text-slate-500 hover:text-red-400"><Trash2 size={13} /></button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Services Cards"
        action={
          <button type="button" onClick={() => onServices([...services, { id: `srv-${Date.now()}`, title: "New Service", text: "", icon: "ShieldCheck", points: [] }])} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
            <Plus size={13} /> Add Service
          </button>
        }
      >
        <div className="space-y-4">
          {services.map((srv) => (
            <div key={srv.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <input value={srv.title} onChange={(e) => onServices(services.map((x) => (x.id === srv.id ? { ...x, title: e.target.value } : x)))} className={`${inputCls} flex-1`} />
                <select value={srv.icon} onChange={(e) => onServices(services.map((x) => (x.id === srv.id ? { ...x, icon: e.target.value as ServiceIcon } : x)))} className="w-40 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-xs text-slate-200">
                  {SERVICE_ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
                <button type="button" onClick={() => onServices(services.filter((x) => x.id !== srv.id))} className="p-2 text-slate-500 hover:text-red-400"><Trash2 size={14} /></button>
              </div>
              <textarea rows={2} value={srv.text} onChange={(e) => onServices(services.map((x) => (x.id === srv.id ? { ...x, text: e.target.value } : x)))} placeholder="Short summary" className={inputCls} />
              <Field label="Points (one per line)">
                <textarea
                  rows={3}
                  value={srv.points.join("\n")}
                  onChange={(e) => onServices(services.map((x) => (x.id === srv.id ? { ...x, points: e.target.value.split("\n") } : x)))}
                  onBlur={(e) => onServices(services.map((x) => (x.id === srv.id ? { ...x, points: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) } : x)))}
                  className={inputCls}
                />
              </Field>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function CertificatesEditor({
  items,
  onChange,
  onNotify,
}: {
  items: CertificateItem[];
  onChange: (next: CertificateItem[]) => void;
  onNotify: (msg: string, ok?: boolean) => void;
}) {
  function update(id: string, patch: Partial<CertificateItem>) {
    onChange(items.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }
  return (
    <Panel
      title="Certificates & Awards"
      description="Upload certificate images directly — dimensions are auto-detected."
      action={
        <button
          type="button"
          onClick={() =>
            onChange([
              {
                id: `cert-${Date.now()}`,
                title: "New Certificate",
                issuer: "Issuer",
                date: "2026",
                note: "",
                category: "Award",
                image: "",
                width: 1400,
                height: 950,
              },
              ...items,
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus size={14} /> Add Certificate
        </button>
      }
    >
      <div className="space-y-4">
        {items.map((c) => (
          <div key={c.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-200">{c.title || "Untitled Certificate"}</span>
              <button type="button" onClick={() => onChange(items.filter((x) => x.id !== c.id))} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400"><Trash2 size={14} /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title"><input value={c.title} onChange={(e) => update(c.id, { title: e.target.value })} className={inputCls} /></Field>
              <Field label="Issuer"><input value={c.issuer} onChange={(e) => update(c.id, { issuer: e.target.value })} className={inputCls} /></Field>
              <Field label="Date"><input value={c.date} onChange={(e) => update(c.id, { date: e.target.value })} className={inputCls} /></Field>
              <Field label="Category"><input value={c.category} onChange={(e) => update(c.id, { category: e.target.value })} placeholder="Hackathon, Award, Training" className={inputCls} /></Field>
            </div>
            <Field label="Note"><textarea rows={2} value={c.note} onChange={(e) => update(c.id, { note: e.target.value })} className={inputCls} /></Field>
            <MediaUploadField
              label="Certificate Image"
              value={c.image}
              onChange={(image) => update(c.id, { image })}
              folder="certs"
              onImageDimensions={(width, height) => update(c.id, { width, height })}
              onNotify={onNotify}
            />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function SectionsQaEditor({
  sections,
  qaLab,
  onSections,
  onQaLab,
}: {
  sections: SectionsConfig;
  qaLab: QaLabData;
  onSections: (next: SectionsConfig) => void;
  onQaLab: (next: QaLabData) => void;
}) {
  return (
    <div className="space-y-5">
      <Panel title="Section Visibility Toggles" description="Show or hide sections instantaneously on the public portfolio.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle label="Skills Marquee" checked={sections.showMarquee} onChange={(showMarquee) => onSections({ ...sections, showMarquee })} />
          <Toggle label="About Stat Counters" checked={sections.showStats} onChange={(showStats) => onSections({ ...sections, showStats })} />
          <Toggle label="Services Section" checked={sections.showServices} onChange={(showServices) => onSections({ ...sections, showServices })} />
          <Toggle label="Interactive QA Lab" checked={sections.showQaLab} onChange={(showQaLab) => onSections({ ...sections, showQaLab })} />
          <Toggle label="Certificates & Awards" checked={sections.showCertificates} onChange={(showCertificates) => onSections({ ...sections, showCertificates })} />
        </div>
      </Panel>

      <Panel title="Headings, CTAs & Copy">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hero Primary Button"><input value={sections.heroCtaPrimary} onChange={(e) => onSections({ ...sections, heroCtaPrimary: e.target.value })} className={inputCls} /></Field>
          <Field label="Hero Secondary Button"><input value={sections.heroCtaSecondary} onChange={(e) => onSections({ ...sections, heroCtaSecondary: e.target.value })} className={inputCls} /></Field>
          <Field label="About Title"><input value={sections.aboutTitle} onChange={(e) => onSections({ ...sections, aboutTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Footer Tagline"><input value={sections.footerNote} onChange={(e) => onSections({ ...sections, footerNote: e.target.value })} className={inputCls} /></Field>
          <Field label="Projects Title"><input value={sections.projectsTitle} onChange={(e) => onSections({ ...sections, projectsTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Projects Intro"><input value={sections.projectsIntro} onChange={(e) => onSections({ ...sections, projectsIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="Services Title"><input value={sections.servicesTitle} onChange={(e) => onSections({ ...sections, servicesTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Services Intro"><input value={sections.servicesIntro} onChange={(e) => onSections({ ...sections, servicesIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="Skills Title"><input value={sections.skillsTitle} onChange={(e) => onSections({ ...sections, skillsTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Skills Intro"><input value={sections.skillsIntro} onChange={(e) => onSections({ ...sections, skillsIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="Experience Title"><input value={sections.experienceTitle} onChange={(e) => onSections({ ...sections, experienceTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Experience Intro"><input value={sections.experienceIntro} onChange={(e) => onSections({ ...sections, experienceIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="QA Lab Title"><input value={sections.qaLabTitle} onChange={(e) => onSections({ ...sections, qaLabTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="QA Lab Intro"><input value={sections.qaLabIntro} onChange={(e) => onSections({ ...sections, qaLabIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="Certificates Title"><input value={sections.certificatesTitle} onChange={(e) => onSections({ ...sections, certificatesTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Certificates Intro"><input value={sections.certificatesIntro} onChange={(e) => onSections({ ...sections, certificatesIntro: e.target.value })} className={inputCls} /></Field>
          <Field label="Contact Title"><input value={sections.contactTitle} onChange={(e) => onSections({ ...sections, contactTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Contact Intro"><input value={sections.contactIntro} onChange={(e) => onSections({ ...sections, contactIntro: e.target.value })} className={inputCls} /></Field>
        </div>
      </Panel>

      <Panel title="Default QA Lab Bug Report Template">
        <div className="space-y-3">
          <Field label="Default Title"><input value={qaLab.title} onChange={(e) => onQaLab({ ...qaLab, title: e.target.value })} className={inputCls} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Default Severity">
              <select value={qaLab.severity} onChange={(e) => onQaLab({ ...qaLab, severity: e.target.value as QaLabData["severity"] })} className={inputCls}>
                {["Critical", "Major", "Minor", "Trivial"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Default Priority">
              <select value={qaLab.priority} onChange={(e) => onQaLab({ ...qaLab, priority: e.target.value as QaLabData["priority"] })} className={inputCls}>
                {["P1", "P2", "P3", "P4"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Environment"><input value={qaLab.env} onChange={(e) => onQaLab({ ...qaLab, env: e.target.value })} className={inputCls} /></Field>
          <Field label="Steps (one per line)"><textarea rows={4} value={qaLab.steps} onChange={(e) => onQaLab({ ...qaLab, steps: e.target.value })} className={inputCls} /></Field>
          <Field label="Expected Result"><input value={qaLab.expected} onChange={(e) => onQaLab({ ...qaLab, expected: e.target.value })} className={inputCls} /></Field>
          <Field label="Actual Result"><input value={qaLab.actual} onChange={(e) => onQaLab({ ...qaLab, actual: e.target.value })} className={inputCls} /></Field>
        </div>
      </Panel>
    </div>
  );
}

export function SeoEditor({
  siteUrl,
  seo,
  jsonLd,
  onSiteUrl,
  onSeo,
  onJsonLd,
}: {
  siteUrl: string;
  seo: SeoData;
  jsonLd: JsonLdData;
  onSiteUrl: (url: string) => void;
  onSeo: (next: SeoData) => void;
  onJsonLd: (next: JsonLdData) => void;
}) {
  return (
    <div className="space-y-5">
      <Panel title="SEO & Open Graph Metadata">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Canonical Site URL"><input value={siteUrl} onChange={(e) => onSiteUrl(e.target.value)} className={`${inputCls} font-mono`} /></Field>
            <Field label="Locale"><input value={seo.locale} onChange={(e) => onSeo({ ...seo, locale: e.target.value })} className={inputCls} /></Field>
          </div>
          <Field label="Meta Title"><input value={seo.metaTitle} onChange={(e) => onSeo({ ...seo, metaTitle: e.target.value })} className={inputCls} /></Field>
          <Field label="Meta Description"><textarea rows={3} value={seo.metaDescription} onChange={(e) => onSeo({ ...seo, metaDescription: e.target.value })} className={inputCls} /></Field>
          <Field label="Keywords"><TagsInput values={seo.keywords} onChange={(keywords) => onSeo({ ...seo, keywords })} placeholder="Add SEO keyword" /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="OG Card Title"><input value={seo.ogTitle} onChange={(e) => onSeo({ ...seo, ogTitle: e.target.value })} className={inputCls} /></Field>
            <Field label="OG Card Subtitle"><input value={seo.ogSubtitle} onChange={(e) => onSeo({ ...seo, ogSubtitle: e.target.value })} className={inputCls} /></Field>
            <Field label="OG Card Footer"><input value={seo.ogFooter} onChange={(e) => onSeo({ ...seo, ogFooter: e.target.value })} className={inputCls} /></Field>
          </div>
        </div>
      </Panel>

      <Panel title="Structured Data (JSON-LD)">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Current Company"><input value={jsonLd.worksFor} onChange={(e) => onJsonLd({ ...jsonLd, worksFor: e.target.value })} className={inputCls} /></Field>
            <Field label="Region"><input value={jsonLd.addressRegion} onChange={(e) => onJsonLd({ ...jsonLd, addressRegion: e.target.value })} className={inputCls} /></Field>
            <Field label="Country Code"><input value={jsonLd.addressCountry} onChange={(e) => onJsonLd({ ...jsonLd, addressCountry: e.target.value })} className={inputCls} /></Field>
          </div>
          <Field label="Education / Alumni Of"><TagsInput values={jsonLd.alumniOf} onChange={(alumniOf) => onJsonLd({ ...jsonLd, alumniOf })} placeholder="Add institution" /></Field>
          <Field label="Knows About"><TagsInput values={jsonLd.knowsAbout} onChange={(knowsAbout) => onJsonLd({ ...jsonLd, knowsAbout })} placeholder="Add expertise topic" /></Field>
        </div>
      </Panel>
    </div>
  );
}
