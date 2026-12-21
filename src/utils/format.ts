export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatOmanDate(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Muscat',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function v4FallbackUuid(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateLineId(prefix = 'line'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Resolve product slug query param (e.g. "sulphur" or "chrome-ore") to RFQ dropdown label.
 */
export function slugToMineralOption(slug: string | null): string {
  if (!slug) return 'Sulphur';
  const normalized = slug.toLowerCase().trim();
  const map: Record<string, string> = {
    sulphur: 'Sulphur',
    'chrome-ore': 'Chrome Ore',
    bitumen: 'Bitumen',
    urea: 'Urea',
    'manganese-ore': 'Manganese Ore',
    'iron-ore': 'Iron Ore',
    'other-minerals': 'Other Minerals',
    multiple: 'Multiple Products',
  };
  return map[normalized] || 'Sulphur';
}
