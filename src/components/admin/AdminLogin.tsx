"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck, TriangleAlert } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import type { StorageMode } from "@/lib/types";

export default function AdminLogin({
  passwordConfigured,
  mode,
}: {
  passwordConfigured: boolean;
  mode: StorageMode;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Sign in failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#020617] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950/90 p-8 shadow-2xl shadow-emerald-500/5">
        <div className="flex items-center justify-between">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheck size={22} />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                mode === "supabase"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-300"
              }`}
            >
              {mode === "supabase" ? "Supabase Connected" : "Local Fallback"}
            </span>
            <ThemeToggle compact />
          </div>
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-100">Admin Studio</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Sign in to edit every section, manage Vercel-style projects, upload images, and check your inbox.
        </p>

        {!passwordConfigured && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
            <p className="flex items-center gap-1.5 font-semibold">
              <TriangleAlert size={14} /> Setup required
            </p>
            <p className="mt-1">
              Add <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-amber-300">ADMIN_PASSWORD</code>{" "}
              to <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono">.env.local</code> (or your host&apos;s
              env vars) and restart the server.
            </p>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Admin Password
            </label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="admin-password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="Enter ADMIN_PASSWORD"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-200"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !passwordConfigured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Signing in..." : "Sign in to Admin Studio"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-800/80 pt-4 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400">
            <ArrowLeft size={14} /> Back to portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
