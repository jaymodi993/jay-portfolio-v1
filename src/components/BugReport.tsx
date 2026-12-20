"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

const field = "w-full rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none";
const SEVERITIES = ["Critical", "Major", "Minor", "Trivial"];
const PRIORITIES = ["P1", "P2", "P3", "P4"];

export default function BugReport() {
  const [f, setF] = useState({
    title: "Login button stays disabled after entering a valid email and password",
    severity: "Major",
    priority: "P2",
    env: "Chrome 126, Windows 11, staging build 2.4.1",
    steps: "Open the login page\nEnter a valid email\nEnter a valid password\nObserve the Login button",
    expected: "The Login button becomes enabled and the user can sign in",
    actual: "The Login button stays disabled, so the user cannot sign in",
  });
  const [copied, setCopied] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  const steps = f.steps.split("\n").map((s) => s.trim()).filter(Boolean).map((s, i) => `${i + 1}. ${s}`).join("\n");
  const report = `Title: ${f.title}\nSeverity: ${f.severity} | Priority: ${f.priority}\nEnvironment: ${f.env}\n\nSteps to reproduce:\n${steps}\n\nExpected result: ${f.expected}\nActual result: ${f.actual}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="qa-lab" aria-labelledby="qa-lab-title" className="mx-auto max-w-5xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="qa-lab-title" title="QA Lab: bug report builder" intro="A clear bug report saves everyone time. Edit the fields and watch the report update, then copy it." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div><label htmlFor="b-title" className="mb-1 block text-sm text-slate-300">Title</label><input id="b-title" className={field} value={f.title} onChange={set("title")} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label htmlFor="b-sev" className="mb-1 block text-sm text-slate-300">Severity</label><select id="b-sev" className={field} value={f.severity} onChange={set("severity")}>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label htmlFor="b-pri" className="mb-1 block text-sm text-slate-300">Priority</label><select id="b-pri" className={field} value={f.priority} onChange={set("priority")}>{PRIORITIES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div><label htmlFor="b-env" className="mb-1 block text-sm text-slate-300">Environment</label><input id="b-env" className={field} value={f.env} onChange={set("env")} /></div>
          <div><label htmlFor="b-steps" className="mb-1 block text-sm text-slate-300">Steps (one per line)</label><textarea id="b-steps" rows={4} className={field} value={f.steps} onChange={set("steps")} /></div>
          <div><label htmlFor="b-exp" className="mb-1 block text-sm text-slate-300">Expected result</label><input id="b-exp" className={field} value={f.expected} onChange={set("expected")} /></div>
          <div><label htmlFor="b-act" className="mb-1 block text-sm text-slate-300">Actual result</label><input id="b-act" className={field} value={f.actual} onChange={set("actual")} /></div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <span className="font-mono text-xs text-slate-500">bug-report.txt</span>
            <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-slate-950 hover:bg-emerald-400">
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy report"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap break-words p-4 font-mono text-xs leading-6 text-slate-300">{report}</pre>
        </div>
      </div>
    </section>
  );
}
