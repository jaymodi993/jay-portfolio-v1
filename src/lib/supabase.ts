import { getSupabaseConfig, SUPABASE_MEDIA_BUCKET } from "@/lib/supabase-edge";
import type { ContactMessage, MediaAsset, MessageStatus, SiteData } from "@/lib/types";

export { getSupabaseConfig, SUPABASE_MEDIA_BUCKET };

function adminHeaders(extra?: Record<string, string>): HeadersInit {
  const { serviceKey } = getSupabaseConfig();
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    ...extra,
  };
}

export async function sbGetSiteData(): Promise<Partial<SiteData> | null> {
  const { url, serviceKey, anonKey } = getSupabaseConfig();
  const key = serviceKey || anonKey;
  if (!url || !key) return null;
  const res = await fetch(`${url}/rest/v1/portfolio_content?id=eq.main&select=data&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`Supabase read failed (${res.status}): ${await res.text()}`);
  }
  const rows = (await res.json()) as Array<{ data?: Partial<SiteData> }>;
  return rows?.[0]?.data ?? null;
}

export async function sbUpsertSiteData(data: SiteData): Promise<void> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) throw new Error("Supabase is not configured.");
  const res = await fetch(`${url}/rest/v1/portfolio_content?on_conflict=id`, {
    method: "POST",
    headers: adminHeaders({
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: "main",
      data,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase save failed (${res.status}): ${await res.text()}`);
  }
}

export async function sbUploadMedia(
  objectPath: string,
  buffer: Buffer,
  contentType: string,
): Promise<MediaAsset> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) throw new Error("Supabase is not configured.");
  const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");
  const res = await fetch(`${url}/storage/v1/object/${SUPABASE_MEDIA_BUCKET}/${encodedPath}`, {
    method: "POST",
    headers: adminHeaders({
      "Content-Type": contentType,
      "x-upsert": "true",
    }),
    body: new Uint8Array(buffer),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase upload failed (${res.status}): ${await res.text()}`);
  }
  const publicUrl = `${url}/storage/v1/object/public/${SUPABASE_MEDIA_BUCKET}/${encodedPath}`;
  return {
    name: objectPath.split("/").pop() || objectPath,
    path: objectPath,
    url: publicUrl,
    size: buffer.byteLength,
    contentType,
    createdAt: new Date().toISOString(),
  };
}

type SbObject = {
  name: string;
  id?: string | null;
  created_at?: string;
  metadata?: { size?: number; mimetype?: string } | null;
};

export async function sbListMedia(prefix = ""): Promise<MediaAsset[]> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) return [];
  const res = await fetch(`${url}/storage/v1/object/list/${SUPABASE_MEDIA_BUCKET}`, {
    method: "POST",
    headers: adminHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      prefix,
      limit: 200,
      sortBy: { column: "created_at", order: "desc" },
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase media list failed (${res.status}): ${await res.text()}`);
  }
  const items = (await res.json()) as SbObject[];
  const out: MediaAsset[] = [];
  for (const item of items) {
    if (!item.name || item.name === ".emptyFolderPlaceholder") continue;
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    // Folders in Supabase Storage have id === null and no metadata.
    if (!item.id && !item.metadata) {
      const nested = await sbListMedia(fullPath);
      out.push(...nested);
      continue;
    }
    const encodedPath = fullPath.split("/").map(encodeURIComponent).join("/");
    out.push({
      name: item.name,
      path: fullPath,
      url: `${url}/storage/v1/object/public/${SUPABASE_MEDIA_BUCKET}/${encodedPath}`,
      size: item.metadata?.size ?? 0,
      contentType: item.metadata?.mimetype ?? "application/octet-stream",
      createdAt: item.created_at,
    });
  }
  return out;
}

export async function sbDeleteMedia(objectPath: string): Promise<void> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) throw new Error("Supabase is not configured.");
  const res = await fetch(`${url}/storage/v1/object/${SUPABASE_MEDIA_BUCKET}`, {
    method: "DELETE",
    headers: adminHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: [objectPath] }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase delete failed (${res.status}): ${await res.text()}`);
  }
}

type SbMessageRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatus;
  created_at: string;
};

export async function sbInsertMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<ContactMessage | null> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) return null;
  const res = await fetch(`${url}/rest/v1/contact_messages`, {
    method: "POST",
    headers: adminHeaders({
      "Content-Type": "application/json",
      Prefer: "return=representation",
    }),
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      message: input.message,
      status: "unread",
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase message insert failed (${res.status}): ${await res.text()}`);
  }
  const rows = (await res.json()) as SbMessageRow[];
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function sbListMessages(): Promise<ContactMessage[]> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) return [];
  const res = await fetch(`${url}/rest/v1/contact_messages?select=*&order=created_at.desc&limit=200`, {
    headers: adminHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase messages read failed (${res.status}): ${await res.text()}`);
  }
  const rows = (await res.json()) as SbMessageRow[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    message: r.message,
    status: r.status,
    createdAt: r.created_at,
  }));
}

export async function sbUpdateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) throw new Error("Supabase is not configured.");
  const res = await fetch(`${url}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: adminHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
    body: JSON.stringify({ status }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase message update failed (${res.status}): ${await res.text()}`);
  }
}

export async function sbDeleteMessage(id: string): Promise<void> {
  const { url, configured } = getSupabaseConfig();
  if (!configured) throw new Error("Supabase is not configured.");
  const res = await fetch(`${url}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: adminHeaders({ Prefer: "return=minimal" }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Supabase message delete failed (${res.status}): ${await res.text()}`);
  }
}
