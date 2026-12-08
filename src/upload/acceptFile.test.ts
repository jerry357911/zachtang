import { describe, expect, it } from 'vitest';
import { checkFileName, formatBytes } from './acceptFile';

describe('checkFileName', () => {
  it('accepts ZIP and CSV in any case', () => {
    expect(checkFileName('Your Data.ZIP')).toEqual({ ok: true, kind: 'zip' });
    expect(checkFileName('history.csv')).toEqual({ ok: true, kind: 'csv' });
  });
  it('rejects other files with a clear message', () => {
    const result = checkFileName('photo.png');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain('ZIP or CSV');
  });
});

describe('formatBytes', () => {
  it('formats sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
