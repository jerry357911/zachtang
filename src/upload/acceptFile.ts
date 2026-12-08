export type FileCheck =
  | { ok: true; kind: 'zip' | 'csv' }
  | { ok: false; message: string };

export const ACCEPTED_EXTENSIONS = '.zip,.csv';

/** Checks the file name only; the contents are validated when parsed. */
export function checkFileName(name: string): FileCheck {
  const lower = name.toLowerCase();
  if (lower.endsWith('.zip')) return { ok: true, kind: 'zip' };
  if (lower.endsWith('.csv')) return { ok: true, kind: 'csv' };
  return {
    ok: false,
    message: `"${name}" isn't a ZIP or CSV file. Drop the ZIP Amazon sent you, or the music history CSV inside it.`,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
