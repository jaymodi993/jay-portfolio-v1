import { randomUUID } from "crypto";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "fs/promises";
import path from "path";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { defaultSiteData, mergeSiteData } from "@/lib/default-data";
import {
  getSupabaseConfig,
  sbDeleteMedia,
  sbDeleteMessage,
  sbGetSiteData,
  sbInsertMessage,
  sbListMedia,
  sbListMessages,
  sbUpdateMessageStatus,
  sbUploadMedia,
  sbUpsertSiteData,
} from "@/lib/supabase";
import type { ContactMessage, EnvStatus, MediaAsset, MessageStatus, SiteData, StorageMode } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "portfolio-content.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

export function getStorageMode(): StorageMode {
  return getSupabaseConfig().configured ? "supabase" : "local";
}

export function getEnvStatus(): EnvStatus {
  const sb = getSupabaseConfig();
  return {
    supabaseUrl: Boolean(sb.url),
    supabaseServiceKey: Boolean(sb.serviceKey),
    adminPassword: Boolean(process.env.ADMIN_PASSWORD?.trim()),
    resendApiKey: Boolean(process.env.RESEND_API_KEY?.trim()),
    contactToEmail: Boolean(process.env.CONTACT_TO_EMAIL?.trim()),
    mode: getStorageMode(),
  };
}

async function readSiteDataUncached(): Promise<SiteData> {
  const sb = getSupabaseConfig();
  if (sb.url && (sb.serviceKey || sb.anonKey)) {
    try {
      const remote = await sbGetSiteData();
      if (remote) return mergeSiteData(remote);
    } catch {
      // Fall through cleanly to local fallback / defaults so public site never crashes
    }
  }
  try {
    const raw = await readFile(CONTENT_FILE, "utf8");
    return mergeSiteData(JSON.parse(raw) as Partial<SiteData>);
  } catch {
    return structuredClone(defaultSiteData);
  }
}

export const SITE_DATA_CACHE_TAG = "site-data";

/** Always reads fresh data (deduplicated per request). Used by /admin and admin APIs. */
export const getSiteDataFresh = cache(readSiteDataUncached);

const getCachedSiteData = unstable_cache(readSiteDataUncached, ["site-data"], {
  revalidate: 300,
  tags: [SITE_DATA_CACHE_TAG],
});

/** Deduplicated per-request + cross-request tagged cache (purged instantly on /admin save). */
export const getSiteData = cache(getCachedSiteData);

export async function saveSiteData(input: Partial<SiteData>): Promise<{ data: SiteData; mode: StorageMode }> {
  const clean = mergeSiteData(input);
  const mode = getStorageMode();
  if (mode === "supabase") {
    await sbUpsertSiteData(clean);
  } else {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(CONTENT_FILE, JSON.stringify(clean, null, 2), "utf8");
  }
  return { data: clean, mode };
}

export async function resetSiteData(): Promise<{ data: SiteData; mode: StorageMode }> {
  return saveSiteData(defaultSiteData);
}

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

export function sanitizeFolder(folder: string): string {
  const allowed = new Set(["profile", "projects", "certs", "resume", "general"]);
  return allowed.has(folder) ? folder : "general";
}

function safeFileName(original: string, ext: string): string {
  const base = original
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "asset";
  return `${Date.now()}-${base}${ext}`;
}

function hasValidFileSignature(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 4) return false;
  switch (mime) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case "image/gif": {
      const head = buffer.subarray(0, 6).toString("ascii");
      return head === "GIF87a" || head === "GIF89a";
    }
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export async function uploadMediaAsset(
  file: File,
  folderInput: string,
): Promise<{ asset: MediaAsset; mode: StorageMode }> {
  const ext = MIME_EXT[file.type];
  if (!ext) {
    throw new Error("Unsupported file type. Upload JPG, PNG, WEBP, GIF, or PDF.");
  }
  const maxBytes = file.type === "application/pdf" ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(`Invalid file size. Max size is ${file.type === "application/pdf" ? "10MB" : "5MB"}.`);
  }

  const folder = sanitizeFolder(folderInput);
  const filename = safeFileName(file.name, ext);
  const objectPath = `${folder}/${filename}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidFileSignature(buffer, file.type)) {
    throw new Error("File contents do not match the declared file type.");
  }
  const mode = getStorageMode();

  if (mode === "supabase") {
    const asset = await sbUploadMedia(objectPath, buffer, file.type);
    return { asset, mode };
  }

  const targetDir = path.join(UPLOADS_DIR, folder);
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, filename), buffer);
  return {
    asset: {
      name: filename,
      path: objectPath,
      url: `/uploads/${objectPath}`,
      size: buffer.byteLength,
      contentType: file.type,
      createdAt: new Date().toISOString(),
    },
    mode,
  };
}

function guessContentType(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "application/octet-stream";
}

async function listLocalUploads(dir: string, prefix = ""): Promise<MediaAsset[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: MediaAsset[] = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await listLocalUploads(abs, rel)));
    } else if (entry.isFile()) {
      const s = await stat(abs);
      out.push({
        name: entry.name,
        path: rel,
        url: `/uploads/${rel}`,
        size: s.size,
        contentType: guessContentType(entry.name),
        createdAt: s.mtime.toISOString(),
      });
    }
  }
  return out;
}

export async function listMediaAssets(): Promise<{ assets: MediaAsset[]; mode: StorageMode }> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    const assets = await sbListMedia();
    return { assets, mode };
  }
  const assets = (await listLocalUploads(UPLOADS_DIR)).sort((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  );
  return { assets, mode };
}

export async function deleteMediaAsset(objectPath: string): Promise<void> {
  const normalized = objectPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (
    !normalized ||
    normalized.includes("..") ||
    normalized.includes("\0") ||
    /^[a-zA-Z]:/.test(normalized)
  ) {
    throw new Error("Invalid media path.");
  }
  if (getStorageMode() === "supabase") {
    await sbDeleteMedia(normalized);
    return;
  }
  const uploadsRoot = path.resolve(UPLOADS_DIR);
  const target = path.resolve(uploadsRoot, normalized);
  if (!target.startsWith(uploadsRoot + path.sep)) {
    throw new Error("Invalid media path.");
  }
  await rm(target, { force: true });
}

// ---------- Contact Messages (Inbox) ----------

async function readLocalMessages(): Promise<ContactMessage[]> {
  try {
    const raw = await readFile(MESSAGES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalMessages(list: ContactMessage[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(MESSAGES_FILE, JSON.stringify(list, null, 2), "utf8");
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<ContactMessage> {
  if (getStorageMode() === "supabase") {
    const saved = await sbInsertMessage(input);
    if (saved) return saved;
  }
  const list = await readLocalMessages();
  const item: ContactMessage = {
    id: randomUUID(),
    name: input.name,
    email: input.email,
    message: input.message,
    status: "unread",
    createdAt: new Date().toISOString(),
  };
  list.unshift(item);
  await writeLocalMessages(list.slice(0, 200));
  return item;
}

export async function listContactMessages(): Promise<{ messages: ContactMessage[]; mode: StorageMode }> {
  const mode = getStorageMode();
  if (mode === "supabase") {
    return { messages: await sbListMessages(), mode };
  }
  return { messages: await readLocalMessages(), mode };
}

export async function updateContactMessageStatus(id: string, status: MessageStatus): Promise<void> {
  if (getStorageMode() === "supabase") {
    await sbUpdateMessageStatus(id, status);
    return;
  }
  const list = await readLocalMessages();
  const next = list.map((m) => (m.id === id ? { ...m, status } : m));
  await writeLocalMessages(next);
}

export async function deleteContactMessage(id: string): Promise<void> {
  if (getStorageMode() === "supabase") {
    await sbDeleteMessage(id);
    return;
  }
  const list = await readLocalMessages();
  await writeLocalMessages(list.filter((m) => m.id !== id));
}
