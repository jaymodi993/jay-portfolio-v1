"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import type { QaLabData } from "@/lib/types";

const field =
  "w-full rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none";
const SEVERITIES: QaLabData["severity"][] = ["Critical", "Major", "Minor", "Trivial"];
const PRIORITIES: QaLabData["priority"][] = ["P1", "P2", "P3", "P4"];

const PRESETS: Array<{ label: string; data: QaLabData }> = [
  {
    label: "Checkout 500",
    data: {
      title: "Checkout returns HTTP 500 when promo code is applied on mobile",
      severity: "Critical",
      priority: "P1",
      env: "Safari iOS 18, production build 3.1.0",
      steps:
        "Add any item to the cart\nGo to Checkout\nEnter promo code SAVE10 and tap Apply\nTap Place Order",
      expected: "Discount applies and the order confirmation page loads",
      actual: "Server returns HTTP 500 and the user is stuck on the payment screen",
    },
  },
  {
    label: "UI Overlap",
    data: {
      title: "Sticky navbar overlaps modal close button on 375px screens",
      severity: "Minor",
      priority: "P3",
      env: "Chrome DevTools 375x667, staging",
      steps:
        "Open the Certificates section on a 375px viewport\nClick any certificate card\nTry tapping the X close icon",
      expected: "Modal renders above the navbar and close icon is tappable",
      actual: "Top edge of the modal sits beneath the sticky header",
    },
  },
  {
    label: "API Auth",
    data: {
      title: "Expired session silently shows empty list instead of redirecting to login",
      severity: "Major",
      priority: "P2",
      env: "Edge 128, Windows 11, QA env",
      steps:
        "Sign in and wait for token expiry\nRefresh the Inbox tab\nInspect Network response for GET /api/messages",
      expected: "App detects 401 and prompts user to sign in again",
      actual: "UI shows 'No messages found' even though API returned 401 Unauthorized",
    },
  },
];

export default function BugReport({
  defaults,
  title,
  intro,
}: {
  defaults: QaLabData;
  title: string;
  intro: string;
}) {
  const [f, setF] = useState<QaLabData>(defaults);
  const [format, setFormat] = useState<"text" | "markdown">("markdown");
  const [copyState, setCopyState] = useState<"idle" | "ok" | "err">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const set = <K extends keyof QaLabData>(k: K) => (e: { target: { value: string } }) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const numberedSteps = f.steps
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s, i) => `${i + 1}. ${s}`)
    .join("\n");

  const report =
    format === "markdown"
      ? `### Bug Report: ${f.title}\n\n- **Severity:** ${f.severity}\n- **Priority:** ${f.priority}\n- **Environment:** ${f.env}\n\n#### Steps to Reproduce\n${numberedSteps}\n\n#### Expected Result\n${f.expected}\n\n#### Actual Result\n${f.actual}`
      : `Title: ${f.title}\nSeverity: ${f.severity} | Priority: ${f.priority}\nEnvironment: ${f.env}\n\nSteps to reproduce:\n${numberedSteps}\n\nExpected result: ${f.expected}\nActual result: ${f.actual}`;

  async function copy() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(report);
      setCopyState("ok");
    } catch {
      setCopyState("err");
    }
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 2000);
  }

  function download() {
    const ext = format === "markdown" ? "md" : "txt";
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bug-report.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="qa-lab" aria-labelledby="qa-lab-title" className="mx-auto max-w-6xl scroll-mt-16 px-6 py-20">
      <SectionHeading id="qa-lab-title" title={title} intro={intro} />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-slate-500">Presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setF(p.data)}
            className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-xs text-slate-300 transition hover:border-emerald-500/60 hover:text-emerald-300"
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setF(defaults)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-800 px-3 py-1 text-xs text-slate-500 hover:border-slate-600 hover:text-slate-300"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="b-title" className="mb-1 block text-sm text-slate-300">
              Title
            </label>
            <input id="b-title" className={field} value={f.title} onChange={set("title")} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="b-sev" className="mb-1 block text-sm text-slate-300">
                Severity
              </label>
              <select id="b-sev" className={field} value={f.severity} onChange={set("severity")}>
                {SEVERITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="b-pri" className="mb-1 block text-sm text-slate-300">
                Priority
              </label>
              <select id="b-pri" className={field} value={f.priority} onChange={set("priority")}>
                {PRIORITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="b-env" className="mb-1 block text-sm text-slate-300">
              Environment
            </label>
            <input id="b-env" className={field} value={f.env} onChange={set("env")} />
          </div>
          <div>
            <label htmlFor="b-steps" className="mb-1 block text-sm text-slate-300">
              Steps (one per line)
            </label>
            <textarea id="b-steps" rows={4} className={field} value={f.steps} onChange={set("steps")} />
          </div>
          <div>
            <label htmlFor="b-exp" className="mb-1 block text-sm text-slate-300">
              Expected result
            </label>
            <input id="b-exp" className={field} value={f.expected} onChange={set("expected")} />
          </div>
          <div>
            <label htmlFor="b-act" className="mb-1 block text-sm text-slate-300">
              Actual result
            </label>
            <input id="b-act" className={field} value={f.actual} onChange={set("actual")} />
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 p-0.5">
              {(["markdown", "text"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`rounded px-2.5 py-1 font-mono text-[11px] transition ${
                    format === fmt ? "bg-slate-800 text-emerald-300" : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {fmt === "markdown" ? "bug-report.md" : "bug-report.txt"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={download}
                aria-label="Download bug report"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 hover:border-emerald-500/60"
              >
                <Download size={14} /> Download
              </button>
              <button
                type="button"
                onClick={() => void copy()}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                {copyState === "ok" ? <Check size={14} /> : <Copy size={14} />}
                {copyState === "ok" ? "Copied" : copyState === "err" ? "Copy failed" : "Copy report"}
              </button>
            </div>
          </div>
          <pre className="flex-1 whitespace-pre-wrap break-words p-4 font-mono text-xs leading-6 text-slate-300">
            {report}
          </pre>
          <div className="border-t border-slate-800/80 px-4 py-2 text-right font-mono text-[10px] text-slate-500">
            {report.length} chars · {f.steps.split("\n").filter((s) => s.trim()).length} steps
          </div>
        </div>
      </div>
    </section>
  );
}
