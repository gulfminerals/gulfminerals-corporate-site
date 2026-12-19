import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

const STORAGE_ROOT = path.join(process.cwd(), "storage", "documents");

export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export function getMaxUploadBytes(): number {
  const mb = Number(process.env.MAX_UPLOAD_MB || 10);
  return (Number.isFinite(mb) && mb > 0 ? mb : 10) * 1024 * 1024;
}

export async function savePrivateDocument(buffer: Buffer, originalName: string): Promise<string> {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
  const ext = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, "").slice(0, 12);
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const target = path.join(STORAGE_ROOT, storageKey);
  await fs.writeFile(target, buffer);
  return storageKey;
}

export async function readPrivateDocument(storageKey: string): Promise<Buffer> {
  const safeKey = path.basename(storageKey);
  const target = path.join(STORAGE_ROOT, safeKey);
  return fs.readFile(target);
}
