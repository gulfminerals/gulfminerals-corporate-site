import crypto from 'node:crypto';

// Unambiguous alphabet: excludes 0, O, 1, I
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const generatedReferences = new Set<string>();

export function getMuscatDateStamp(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Muscat',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value || '2026';
  const month = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  return `${year}${month}${day}`;
}

export function formatMuscatDateTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Muscat',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

export function generateEnquiryReference(kind: 'RFQ' | 'ENQ', date: Date = new Date()): string {
  const stamp = getMuscatDateStamp(date);
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const bytes = crypto.randomBytes(6);
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += ALPHABET[bytes[i] % ALPHABET.length];
    }
    const ref = `GMI-${kind}-${stamp}-${suffix}`;
    if (!generatedReferences.has(ref)) {
      generatedReferences.add(ref);
      // Guard unbounded growth on long-lived single instances
      if (generatedReferences.size > 50_000) {
        const first = generatedReferences.values().next().value;
        if (first) generatedReferences.delete(first);
      }
      return ref;
    }
  }
  return `GMI-${kind}-${stamp}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}
