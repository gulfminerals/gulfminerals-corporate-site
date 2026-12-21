import path from 'node:path';
import crypto from 'node:crypto';
import { UPLOAD_RULES } from '../../src/data/quotationOptions.js';

export interface ValidatedAttachment {
  safeName: string;
  originalName: string;
  contentType: string;
  size: number;
  buffer: Buffer;
}

function startsWithBytes(buf: Buffer, sig: number[]): boolean {
  if (buf.length < sig.length) return false;
  return sig.every((byte, idx) => buf[idx] === byte);
}

/**
 * Validate file magic bytes against its declared extension to block spoofed executables or mismatched types.
 */
export function matchesMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;

  switch (ext) {
    case '.pdf':
      return startsWithBytes(buf, [0x25, 0x50, 0x44, 0x46]); // %PDF
    case '.jpg':
    case '.jpeg':
      return startsWithBytes(buf, [0xff, 0xd8, 0xff]);
    case '.png':
      return startsWithBytes(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case '.webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.docx':
    case '.xlsx':
      // OOXML ZIP archive header (PK\x03\x04)
      return startsWithBytes(buf, [0x50, 0x4b, 0x03, 0x04]);
    case '.doc':
    case '.xls':
      // OLE2 Compound Document header
      return startsWithBytes(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    default:
      return false;
  }
}

export function sanitizeFileName(rawName: string, ext: string): string {
  const base = path
    .basename(rawName, ext)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = crypto.randomBytes(3).toString('hex');
  return `${base || 'attachment'}_${rand}${ext}`;
}

export function validateUploadedFiles(
  files: Express.Multer.File[],
  maxFileBytes = UPLOAD_RULES.maxFileSizeBytes,
): { ok: true; attachments: ValidatedAttachment[] } | { ok: false; message: string } {
  if (files.length > UPLOAD_RULES.maxFiles) {
    return { ok: false, message: `Maximum ${UPLOAD_RULES.maxFiles} files are allowed.` };
  }

  let totalBytes = 0;
  const attachments: ValidatedAttachment[] = [];

  for (const file of files) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!(UPLOAD_RULES.allowedExtensions as readonly string[]).includes(ext)) {
      return { ok: false, message: `Unsupported file type for "${path.basename(file.originalname)}".` };
    }
    if (!(UPLOAD_RULES.allowedMimeTypes as readonly string[]).includes(file.mimetype)) {
      return { ok: false, message: `Invalid MIME type for "${path.basename(file.originalname)}".` };
    }
    if (file.size > maxFileBytes) {
      return { ok: false, message: `"${path.basename(file.originalname)}" exceeds the per-file size limit.` };
    }
    totalBytes += file.size;
    if (totalBytes > UPLOAD_RULES.maxTotalBytes) {
      return { ok: false, message: 'Combined attachments exceed the 25 MB limit.' };
    }
    if (!matchesMagicBytes(ext, file.buffer)) {
      return {
        ok: false,
        message: `"${path.basename(file.originalname)}" failed content signature validation.`,
      };
    }

    attachments.push({
      safeName: sanitizeFileName(file.originalname, ext),
      originalName: path.basename(file.originalname).slice(0, 120),
      contentType: file.mimetype,
      size: file.size,
      buffer: file.buffer,
    });
  }

  return { ok: true, attachments };
}
