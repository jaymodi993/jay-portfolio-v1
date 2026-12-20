"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FolderGit2,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  Loader2,
  LogOut,
  Menu,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  TriangleAlert,
  Upload,
  User,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import type { ContactMessage, EnvStatus, SiteData } from "@/lib/types";
import ThemeToggle from "@/components/ThemeToggle";
import { Panel } from "@/components/admin/ui";

const TabLoader = () => (
  <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/30 py-14 text-xs text-slate-400">
    <Loader2 size={16} className="mr-2 animate-spin text-emerald-400" /> Loading editor...
  </div>
);

const ProjectsManager = dynamic(() => import("@/components/admin/ProjectsManager"), { loading: TabLoader });
const MediaLibrary = dynamic(() => import("@/components/admin/MediaAndInbox").then((m) => m.MediaLibrary), { loading: TabLoader });
const MessagesInbox = dynamic(() => import("@/components/admin/MediaAndInbox").then((m) => m.MessagesInbox), { loading: TabLoader });
const ProfileEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.ProfileEditor), { loading: TabLoader });
const ExperienceEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.ExperienceEditor), { loading: TabLoader });
const SkillsEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.SkillsEditor), { loading: TabLoader });
const ServicesFactsEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.ServicesFactsEditor), { loading: TabLoader });
const CertificatesEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.CertificatesEditor), { loading: TabLoader });
const SectionsQaEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.SectionsQaEditor), { loading: TabLoader });
const SeoEditor = dynamic(() => import("@/components/admin/SectionsEditors").then((m) => m.SeoEditor), { loading: TabLoader });

type TabId =
  | "overview"
  | "profile"
  | "projects"
  | "experience"
  | "skills"
  | "services"
  | "certificates"
  | "sections"
  | "seo"
  | "media"
  | "inbox";

const NAV_ITEMS: { id: TabId; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "projects", label: "Projects", Icon: FolderGit2 },
  { id: "profile", label: "Profile & Hero", Icon: User },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "skills", label: "Skills", Icon: Sparkles },
  { id: "services", label: "Services & Facts", Icon: Wrench },
  { id: "certificates", label: "Certificates", Icon: Award },
  { id: "sections", label: "QA Lab & Layout", Icon: SlidersHorizontal },
  { id: "seo", label: "SEO & Schema", Icon: Globe },
  { id: "media", label: "Media Library", Icon: ImageIcon },
  { id: "inbox", label: "Inbox", Icon: Inbox },
];

export default function AdminShell({
  initialData,
  env,
}: {
  initialData: SiteData;
  env: EnvStatus;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [data, setData] = useState<SiteData>(initialData);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initialData));
  const [saving, setSaving] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentMessages, setRecentMessages] = useState<ContactMessage[]>([]);
  const [totalMessages, setTotalMessages] = useState(0);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const dirty = useMemo(() => JSON.stringify(data) !== savedJson, [data, savedJson]);
  const initializedInbox = useRef(false);

  // Load inbox count & recent inquiries on mount and when returning to Overview
  useEffect(() => {
    if (initializedInbox.current && tab !== "overview") return;
    initializedInbox.current = true;
    let active = true;
    fetch("/api/admin/messages", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { ok?: boolean; messages?: ContactMessage[] } | null) => {
        if (!active || !json?.ok) return;
        const list = json.messages ?? [];
        setTotalMessages(list.length);
        setUnreadCount(list.filter((m) => m.status === "unread").length);
        setRecentMessages(list.slice(0, 3));
      })
      .catch(() => {
        // non-blocking
      });
    return () => {
      active = false;
    };
  }, [tab]);

  const notify = useCallback((msg: string, ok = true) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast({ msg, ok });
    toastTimer.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const saveAll = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const json = (await res.json()) as { ok?: boolean; data?: SiteData; mode?: string; error?: string };
      if (!res.ok || !json.ok || !json.data) {
        notify(json.error || "Failed to save changes.", false);
        return;
      }
      setData(json.data);
      setSavedJson(JSON.stringify(json.data));
      notify(`Saved to ${json.mode === "supabase" ? "Supabase Postgres" : "local store"}! Live site updated.`, true);
    } catch {
      notify("Network error while saving.", false);
    } finally {
      setSaving(false);
    }
  }, [data, notify]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty && !saving) void saveAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, saving, saveAll]);

  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function resetDefaults() {
    if (!window.confirm("Reset ALL website content back to default seed data? Export a backup first if needed.")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const json = (await res.json()) as { ok?: boolean; data?: SiteData; error?: string };
      if (!res.ok || !json.ok || !json.data) {
        notify(json.error || "Failed to reset.", false);
        return;
      }
      setData(json.data);
      setSavedJson(JSON.stringify(json.data));
      notify("Website content reset to defaults.", true);
    } finally {
      setSaving(false);
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup JSON downloaded.", true);
  }

  async function importJson(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as SiteData;
      if (!parsed || typeof parsed !== "object" || !parsed.profile) {
        notify("Invalid backup JSON file.", false);
        return;
      }
      setData(parsed);
      notify("Backup loaded into editor. Click Save Changes to apply.", true);
    } catch {
      notify("Could not parse JSON file.", false);
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === tab)!;

  return (
    <div className="flex min-h-screen bg-[#020617] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950/80 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 font-mono text-sm font-bold text-emerald-400">
            {(data.profile.logoText?.trim() || data.profile.name).slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Admin Studio</p>
            <p className="truncate font-mono text-[10px] text-slate-500">
              {env.mode === "supabase" ? "Supabase Live" : "Local Fallback"}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Admin sections">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                tab === id
                  ? "bg-emerald-500/10 font-medium text-emerald-300"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon size={16} />
                {label}
              </span>
              {id === "inbox" && unreadCount > 0 && (
                <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="space-y-1.5 border-t border-slate-800 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <ExternalLink size={14} /> View Live Site
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-slate-900 hover:text-red-300"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/80" onClick={() => setMobileNav(false)} />
          <aside className="relative z-10 flex w-64 flex-col border-r border-slate-800 bg-slate-950 p-3">
            <div className="mb-3 flex items-center justify-between px-2 py-1">
              <span className="text-sm font-semibold">Admin Studio</span>
              <button type="button" onClick={() => setMobileNav(false)} className="p-1 text-slate-400">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 space-y-0.5 overflow-y-auto">
              {NAV_ITEMS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setMobileNav(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    tab === id ? "bg-emerald-500/10 text-emerald-300" : "text-slate-400"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={16} /> {label}
                  </span>
                  {id === "inbox" && unreadCount > 0 && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => void logout()} className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-300">
              <LogOut size={14} /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-800 bg-[#020617]/85 px-4 backdrop-blur lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNav(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-slate-800 p-2 text-slate-300 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-100">{currentNav.label}</h1>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                {dirty ? "Unsaved changes — press Ctrl+S or click Save Changes" : "All changes published"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {dirty && (
              <span className="hidden items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Unsaved
              </span>
            )}
            <ThemeToggle compact />
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-2 text-xs text-slate-300 hover:border-slate-600 sm:inline-flex"
            >
              <ExternalLink size={13} /> Preview
            </Link>
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={() => void saveAll()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              <span className="hidden sm:inline">{saving ? "Saving..." : "Save Changes"}</span>
              <span className="sm:hidden">{saving ? "..." : "Save"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 pb-24 sm:p-6 lg:p-8">
          {tab === "overview" && (
            <div className="space-y-5">
              {env.mode !== "supabase" && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                  <p className="flex items-center gap-2 font-semibold">
                    <TriangleAlert size={15} /> Running in Local Fallback Mode
                  </p>
                  <p className="mt-1">
                    Edits are saved to <code className="rounded bg-slate-950 px-1 font-mono">data/portfolio-content.json</code>{" "}
                    and uploads to <code className="rounded bg-slate-950 px-1 font-mono">public/uploads/</code>. To persist edits live on Netlify/Vercel, run{" "}
                    <code className="rounded bg-slate-950 px-1 font-mono">supabase/schema.sql</code> in Supabase and add{" "}
                    <code className="rounded bg-slate-950 px-1 font-mono">SUPABASE_URL</code> and{" "}
                    <code className="rounded bg-slate-950 px-1 font-mono">SUPABASE_SERVICE_ROLE_KEY</code>.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
                {[
                  { label: "Inquiries", value: totalMessages, hint: unreadCount > 0 ? `${unreadCount} unread` : "All read", target: "inbox" as TabId },
                  { label: "Projects", value: data.projects.length, hint: `${data.projects.filter((p) => p.status === "Production").length} live`, target: "projects" as TabId },
                  { label: "Experience", value: data.experience.length, hint: "roles", target: "experience" as TabId },
                  { label: "Skills", value: data.skills.reduce((n, g) => n + g.items.length, 0), hint: `${data.skills.length} groups`, target: "skills" as TabId },
                  { label: "Certificates", value: data.certificates.length, hint: "verified", target: "certificates" as TabId },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => setTab(card.target)}
                    className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-left transition hover:border-emerald-500/50 sm:p-5"
                  >
                    <p className="font-mono text-xs text-slate-500">{card.label}</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-400 sm:text-3xl">{card.value}</p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">{card.hint}</p>
                  </button>
                ))}
              </div>

              <Panel
                title="Recent Contact Inquiries"
                description="Latest messages submitted from the portfolio Contact page."
                action={
                  <button
                    type="button"
                    onClick={() => setTab("inbox")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60"
                  >
                    <Inbox size={13} /> Open Inbox ({totalMessages})
                  </button>
                }
              >
                {recentMessages.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                    No contact inquiries yet. Messages sent through the Contact form will show up here automatically.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {recentMessages.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setTab("inbox")}
                        className="flex w-full flex-col gap-1 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 text-left transition hover:border-emerald-500/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-slate-100">{m.name}</span>
                            {m.status === "unread" && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                                unread
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-400">{m.message}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500">
                          {new Date(m.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </Panel>

              <Panel title="Backend & Environment Health" description="Status of integrations powering your CMS and contact form.">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    { name: "Supabase URL", ok: env.supabaseUrl },
                    { name: "Supabase Service Key", ok: env.supabaseServiceKey },
                    { name: "Admin Password", ok: env.adminPassword },
                    { name: "Resend API Key", ok: env.resendApiKey },
                    { name: "Contact Inbox Email", ok: env.contactToEmail },
                    { name: `Storage: ${env.mode}`, ok: true },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 text-slate-300">
                        <Database size={13} className="text-slate-500" /> {item.name}
                      </span>
                      <span className={item.ok ? "font-mono text-emerald-400" : "font-mono text-amber-400"}>
                        {item.ok ? "Ready" : "Missing"}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Quick Actions & Backup">
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => setTab("projects")} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-white">
                    <Layers size={14} /> Manage Projects
                  </button>
                  <button type="button" onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-200 hover:border-emerald-500/60">
                    <Download size={14} /> Export Backup JSON
                  </button>
                  <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); }} />
                  <button type="button" onClick={() => importRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-200 hover:border-emerald-500/60">
                    <Upload size={14} /> Import Backup JSON
                  </button>
                  <button type="button" onClick={() => void resetDefaults()} className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-300 hover:bg-red-500/20">
                    <RotateCcw size={14} /> Reset to Defaults
                  </button>
                </div>
              </Panel>
            </div>
          )}

          {tab === "profile" && (
            <ProfileEditor
              profile={data.profile}
              links={data.links}
              onProfile={(profile) => setData((d) => ({ ...d, profile }))}
              onLinks={(links) => setData((d) => ({ ...d, links }))}
              onNotify={notify}
            />
          )}

          {tab === "projects" && (
            <ProjectsManager
              projects={data.projects}
              onChange={(projects) => setData((d) => ({ ...d, projects }))}
              onNotify={notify}
            />
          )}

          {tab === "experience" && (
            <ExperienceEditor
              items={data.experience}
              onChange={(experience) => setData((d) => ({ ...d, experience }))}
            />
          )}

          {tab === "skills" && (
            <SkillsEditor
              groups={data.skills}
              onChange={(skills) => setData((d) => ({ ...d, skills }))}
            />
          )}

          {tab === "services" && (
            <ServicesFactsEditor
              services={data.services}
              facts={data.facts}
              stats={data.stats}
              onServices={(services) => setData((d) => ({ ...d, services }))}
              onFacts={(facts) => setData((d) => ({ ...d, facts }))}
              onStats={(stats) => setData((d) => ({ ...d, stats }))}
            />
          )}

          {tab === "certificates" && (
            <CertificatesEditor
              items={data.certificates}
              onChange={(certificates) => setData((d) => ({ ...d, certificates }))}
              onNotify={notify}
            />
          )}

          {tab === "sections" && (
            <SectionsQaEditor
              sections={data.sections}
              qaLab={data.qaLab}
              onSections={(sections) => setData((d) => ({ ...d, sections }))}
              onQaLab={(qaLab) => setData((d) => ({ ...d, qaLab }))}
            />
          )}

          {tab === "seo" && (
            <SeoEditor
              siteUrl={data.profile.siteUrl}
              seo={data.seo}
              jsonLd={data.jsonLd}
              onSiteUrl={(siteUrl) => setData((d) => ({ ...d, profile: { ...d.profile, siteUrl } }))}
              onSeo={(seo) => setData((d) => ({ ...d, seo }))}
              onJsonLd={(jsonLd) => setData((d) => ({ ...d, jsonLd }))}
            />
          )}

          {tab === "media" && <MediaLibrary onNotify={notify} />}

          {tab === "inbox" && <MessagesInbox onNotify={notify} onUnreadCount={setUnreadCount} />}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs shadow-2xl ${
            toast.ok
              ? "border-emerald-500/40 bg-slate-900 text-emerald-300"
              : "border-red-500/40 bg-slate-900 text-red-300"
          }`}
        >
          {toast.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
