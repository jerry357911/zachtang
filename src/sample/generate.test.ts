import Papa from 'papaparse';
import { describe, expect, it } from 'vitest';
import { AMAZON_COLUMNS, AMAZON_HEADER_ORDER } from '../adapters/amazon/columns';
import { generateSampleCsv, generateSampleRows } from './generate';

const small = { startDate: '2025-12-20', endDate: '2026-01-10', duplicateRows: 3 } as const;

describe('generateSampleRows', () => {
  it('is deterministic for a given seed', () => {
    expect(generateSampleRows(small)).toEqual(generateSampleRows(small));
    expect(generateSampleRows({ ...small, seed: 1 })).not.toEqual(generateSampleRows({ ...small, seed: 2 }));
  });

  it('emits exactly the mapped Amazon columns and no artist name', () => {
    const rows = generateSampleRows(small);
    for (const row of rows) expect(Object.keys(row).sort()).toEqual([...AMAZON_HEADER_ORDER].sort());
    expect(AMAZON_HEADER_ORDER.some((h) => /artist name/i.test(h))).toBe(false);
  });

  it('keeps timestamps inside the range, sorted, and spans the year boundary', () => {
    const rows = generateSampleRows(small);
    const times = rows.map((r) => Date.parse(r[AMAZON_COLUMNS.timestamp] ?? ''));
    expect(times.every(Number.isFinite)).toBe(true);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(Math.min(...times)).toBeGreaterThanOrEqual(Date.parse('2025-12-20T00:00:00Z'));
    expect(Math.max(...times)).toBeLessThan(Date.parse('2026-01-12T00:00:00Z'));
    expect(rows.some((r) => r[AMAZON_COLUMNS.timestamp]?.startsWith('2025'))).toBe(true);
    expect(rows.some((r) => r[AMAZON_COLUMNS.timestamp]?.startsWith('2026'))).toBe(true);
  });

  it('appends exactly the requested number of exact duplicates', () => {
    const withDupes = generateSampleRows(small);
    const unique = new Set(withDupes.map((r) => JSON.stringify(r)));
    expect(withDupes.length - unique.size).toBe(3);
  });

  it('never plays more than the track length', () => {
    for (const r of generateSampleRows(small)) {
      expect(Number(r[AMAZON_COLUMNS.msPlayed])).toBeLessThanOrEqual(Number(r[AMAZON_COLUMNS.trackLengthMs]));
    }
  });

  it('produces a realistic volume for the default two-year range', () => {
    const rows = generateSampleRows();
    expect(rows.length).toBeGreaterThan(10_000);
    expect(rows.length).toBeLessThan(60_000);
  });
});

describe('generateSampleCsv', () => {
  it('round-trips through Papa Parse with the expected header order', () => {
    const parsed = Papa.parse<Record<string, string>>(generateSampleCsv(small), { header: true, skipEmptyLines: true });
    expect(parsed.errors).toEqual([]);
    expect(parsed.meta.fields).toEqual([...AMAZON_HEADER_ORDER]);
    expect(parsed.data).toEqual(generateSampleRows(small));
  });
});
