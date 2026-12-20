"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send, XCircle } from "lucide-react";
import { sendContactEmail } from "@/app/actions";
import type { SocialLinks } from "@/lib/types";

type Toast = { ok: boolean; message: string } | null;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const field =
  "w-full rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none";

export default function Contact({
  links,
  title,
  intro,
}: {
  links: SocialLinks;
  title: string;
  intro: string;
}) {
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<Toast>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function show(t: Toast) {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setToast(t);
    timerRef.current = window.setTimeout(() => setToast(null), 5000);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const next: Record<string, string> = {};
    if (name.length < 2 || name.length > 100) next.name = "Enter your name (2 to 100 characters).";
    if (!EMAIL_RE.test(email) || email.length > 200) next.email = "Enter a valid email address.";
    if (message.length < 10 || message.length > 5000) next.message = "Write a message of 10 to 5000 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    startTransition(async () => {
      const res = await sendContactEmail({ name, email, message });
      show(res);
      if (res.ok) form.reset();
    });
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {title}
            <span className="text-emerald-400">.</span>
          </h2>
          <p className="mt-3 max-w-md leading-relaxed text-slate-400">
            {intro}{" "}
            <a className="break-all font-medium text-emerald-400 hover:underline" href={`mailto:${links.email}`}>
              {links.email}
            </a>
            .
          </p>
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs leading-relaxed text-slate-400">
            <p className="font-mono text-[11px] uppercase tracking-wide text-emerald-400">Direct Inbox Delivery</p>
            <p className="mt-1">
              Every inquiry submitted here is delivered straight to my Admin Inbox so nothing gets missed.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 sm:p-7 space-y-5">
          {(["name", "email", "message"] as const).map((id) => (
            <div key={id}>
              <label htmlFor={id} className="mb-1.5 block text-sm capitalize text-slate-300">
                {id}
              </label>
              {id === "message" ? (
                <textarea
                  id={id}
                  name={id}
                  rows={5}
                  maxLength={5000}
                  className={field}
                  placeholder="How can I help?"
                  aria-invalid={!!errors[id]}
                  aria-describedby={errors[id] ? `${id}-error` : undefined}
                />
              ) : (
                <input
                  id={id}
                  name={id}
                  type={id === "email" ? "email" : "text"}
                  maxLength={id === "email" ? 200 : 100}
                  className={field}
                  placeholder={id === "email" ? "you@example.com" : "Your name"}
                  aria-invalid={!!errors[id]}
                  aria-describedby={errors[id] ? `${id}-error` : undefined}
                />
              )}
              {errors[id] && (
                <p id={`${id}-error`} className="mt-1 text-sm text-red-400">
                  {errors[id]}
                </p>
              )}
            </div>
          ))}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 font-medium text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {pending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {pending ? "Sending" : "Send message"}
          </button>
        </form>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-xl ${
                toast.ok
                  ? "border-emerald-500/40 bg-slate-900 text-emerald-300"
                  : "border-red-500/40 bg-slate-900 text-red-300"
              }`}
            >
              {toast.ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
