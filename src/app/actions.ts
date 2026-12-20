"use server";

import { Resend } from "resend";
import { saveContactMessage } from "@/lib/store";

export type ContactInput = { name: string; email: string; message: string };
export type ContactResult = { ok: boolean; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeHtml = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function sendContactEmail(input: ContactInput): Promise<ContactResult> {
  const name = String(input?.name ?? "").trim();
  const email = String(input?.email ?? "").trim();
  const message = String(input?.message ?? "").trim();

  if (name.length < 2 || name.length > 100) return { ok: false, message: "Enter your name (2 to 100 characters)." };
  if (!EMAIL_RE.test(email) || email.length > 200) return { ok: false, message: "Enter a valid email address." };
  if (message.length < 10 || message.length > 5000) return { ok: false, message: "Write a message of 10 to 5000 characters." };

  let stored = false;
  try {
    await saveContactMessage({ name, email, message });
    stored = true;
  } catch {
    // Still attempt email delivery even if inbox storage fails
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return stored
      ? { ok: true, message: "Message saved to inbox. I will reply soon." }
      : { ok: false, message: "Email is not configured on the server yet." };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL?.trim() || "Portfolio <onboarding@resend.dev>",
      to: [to],
      replyTo: email,
      subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`,
      html: `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`,
    });
    if (error) {
      return stored
        ? { ok: true, message: "Message saved to my inbox. I will reply soon." }
        : { ok: false, message: "The message could not be sent. Try again in a moment." };
    }
    return { ok: true, message: "Message sent. I will reply soon." };
  } catch {
    return stored
      ? { ok: true, message: "Message saved to my inbox. I will reply soon." }
      : { ok: false, message: "The message could not be sent. Try again in a moment." };
  }
}
