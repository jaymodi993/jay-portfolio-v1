import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteContactMessage, listContactMessages, updateContactMessageStatus } from "@/lib/store";
import type { MessageStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await listContactMessages();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load messages.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { id?: string; status?: MessageStatus };
    const allowed: MessageStatus[] = ["unread", "read", "replied"];
    if (!body.id || !body.status || !allowed.includes(body.status) || !UUID_RE.test(body.id)) {
      return NextResponse.json({ ok: false, error: "Invalid message id or status." }, { status: 400 });
    }
    await updateContactMessageStatus(body.id, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update message.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { id?: string };
    if (!body.id || !UUID_RE.test(body.id)) {
      return NextResponse.json({ ok: false, error: "Invalid message id." }, { status: 400 });
    }
    await deleteContactMessage(body.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete message.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
