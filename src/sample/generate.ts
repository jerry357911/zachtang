/**
 * Synthetic listening history in the (unverified) Amazon export format.
 *
 * Every song title and ID here is made up. The generator only emits the
 * columns listed in src/adapters/amazon/columns.ts, so the sample exercises
 * the same adapter a real upload would. It never emits artist names,
 * because the export is not known to contain them.
 */
import Papa from 'papaparse';
import { AMAZON_COLUMNS, AMAZON_HEADER_ORDER, AMAZON_VALUE_FORMATS } from '../adapters/amazon/columns';
import { createRng, type Rng } from './random';

export type SampleRow = Record<string, string>;

export interface SampleOptions {
  seed?: number;
  /** First day, UTC, inclusive (YYYY-MM-DD). */
  startDate?: string;
  /** Last day, UTC, inclusive (YYYY-MM-DD). */
  endDate?: string;
  /** Exact duplicate rows appended, to exercise de-duplication. */
  duplicateRows?: number;
}

export const SAMPLE_DEFAULTS = {
  seed: 20261208,
  startDate: '2025-01-01',
  endDate: '2026-12-07',
  duplicateRows: 12,
} as const;

/** Offset used to make listening hours look like a listener in UTC-5. */
const LOCAL_OFFSET_HOURS = -5;
const DAY_MS = 86_400_000;

interface Track {
  id: string;
  title: string;
  albumId: string;
  artistId: string;
  lengthMs: number;
}

interface Artist {
  id: string;
  weight: number;
  /** Day index from which this artist appears in the history. */
  availableFromDay: number;
  tracks: Track[];
  trackWeights: number[];
}

const WORDS_A = [
  'Neon', 'Paper', 'Velvet', 'Static', 'Golden', 'Hollow', 'Electric', 'Quiet', 'Midnight', 'Copper',
  'Glass', 'Wild', 'Lunar', 'Silver', 'Broken', 'Slow', 'Violet', 'Northern', 'Faded', 'Burning',
];
const WORDS_B = [
  'Harbor', 'Satellites', 'Echoes', 'Summer', 'Highway', 'Gardens', 'Signals', 'Rivers', 'Lights',
  'Hearts', 'Weather', 'Mirrors', 'Tides', 'Avenue', 'Fever', 'Horizon', 'Stations', 'Waves', 'Hours', 'Dreams',
];

function fakeAsin(prefix: string, n: number): string {
  return `B0${prefix}${String(n).padStart(7, '0')}`;
}

function buildCatalog(rng: Rng, totalDays: number): Artist[] {
  const artists: Artist[] = [];
  let trackNo = 0;
  let albumNo = 0;
  const usedTitles = new Set<string>();
  const artistCount = 36;
  for (let a = 0; a < artistCount; a++) {
    const albums = rng.int(1, 3);
    const tracks: Track[] = [];
    const artistId = fakeAsin('R', a + 1);
    for (let al = 0; al < albums; al++) {
      const albumId = fakeAsin('L', ++albumNo);
      const count = rng.int(5, 11);
      for (let t = 0; t < count; t++) {
        let title = `${rng.pick(WORDS_A)} ${rng.pick(WORDS_B)}`;
        let suffix = 2;
        while (usedTitles.has(title)) title = `${title.replace(/ \d+$/, '')} ${suffix++}`;
        usedTitles.add(title);
        tracks.push({
          id: fakeAsin('T', ++trackNo),
          title,
          albumId,
          artistId,
          lengthMs: rng.int(140, 330) * 1000 + rng.int(0, 999),
        });
      }
    }
    // Zipf-like weights: a few favourites, a long tail.
    const trackWeights = tracks.map((_, i) => 1 / (i + 1) ** 0.9);
    // Two thirds of artists are known from the start; the rest are discovered over time.
    const availableFromDay = a < 24 ? 0 : rng.int(30, totalDays - 20);
    artists.push({ id: artistId, weight: 1 / (a + 1) ** 0.8, availableFromDay, tracks, trackWeights });
  }
  return artists;
}

/** Local hour weights (index = hour): commute, lunch and evening peaks. */
const HOUR_WEIGHTS = [
  1, 0.5, 0.3, 0.2, 0.2, 0.4, 1.5, 4, 6, 4, 2.5, 2.5, 3.5, 3, 2.5, 2.5, 3, 5, 6, 6.5, 7, 6, 4, 2,
];
const HOURS = HOUR_WEIGHTS.map((_, h) => h);

function dayIndexToUtcMs(startMs: number, day: number): number {
  return startMs + day * DAY_MS;
}

export function generateSampleRows(options: SampleOptions = {}): SampleRow[] {
  const seed = options.seed ?? SAMPLE_DEFAULTS.seed;
  const startMs = Date.parse(`${options.startDate ?? SAMPLE_DEFAULTS.startDate}T00:00:00Z`);
  const endMs = Date.parse(`${options.endDate ?? SAMPLE_DEFAULTS.endDate}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
    throw new Error('Invalid sample date range');
  }
  const totalDays = Math.round((endMs - startMs) / DAY_MS) + 1;
  const rng = createRng(seed);
  const artists = buildCatalog(rng, totalDays);
  const fmt = AMAZON_VALUE_FORMATS;
  const C = AMAZON_COLUMNS;
  const rows: SampleRow[] = [];

  // A song the listener is "obsessed with" for a stretch of days.
  let obsession: { track: Track; untilDay: number } | null = null;

  for (let day = 0; day < totalDays; day++) {
    // Occasional days off break streaks; a run of daily listening in early autumn.
    const inStreakRun = day > totalDays - 110 && day < totalDays - 40;
    if (!inStreakRun && rng.chance(0.12)) continue;

    const eligible = artists.filter((a) => a.availableFromDay <= day);
    // Newly discovered artists get a temporary boost.
    const weights = eligible.map((a) => (day - a.availableFromDay < 45 && a.availableFromDay > 0 ? a.weight * 6 : a.weight));

    if ((!obsession || day > obsession.untilDay) && rng.chance(0.03)) {
      const artist = rng.weighted(eligible, weights);
      obsession = { track: rng.weighted(artist.tracks, artist.trackWeights), untilDay: day + rng.int(2, 6) };
    }

    const sessions = rng.int(1, 4);
    const dayStart = dayIndexToUtcMs(startMs, day);
    let cursor = dayStart;
    const usedHours = new Set<number>();
    for (let s = 0; s < sessions; s++) {
      const localHour = rng.weighted(HOURS, HOUR_WEIGHTS);
      if (usedHours.has(localHour)) continue;
      usedHours.add(localHour);
      const sessionStart = Math.max(
        cursor,
        dayStart + (localHour - LOCAL_OFFSET_HOURS) * 3_600_000 + rng.int(0, 3_000_000),
      );
      let t = sessionStart;
      const device = rng.weighted(fmt.sampleDeviceTypes, [5, 2, 1, 1.5, 1]);
      const shuffle = rng.chance(0.4);
      const plays = rng.int(4, 18);
      for (let p = 0; p < plays; p++) {
        let track: Track;
        if (obsession && day <= obsession.untilDay && rng.chance(0.35)) {
          track = obsession.track;
        } else {
          const artist = rng.weighted(eligible, weights);
          track = rng.weighted(artist.tracks, artist.trackWeights);
        }
        const roll = rng.next();
        let msPlayed: number;
        let stopReason: string;
        if (roll < 0.68) {
          msPlayed = track.lengthMs;
          stopReason = 'TRACK_FINISHED';
        } else if (roll < 0.88) {
          msPlayed = rng.int(1_500, 75_000);
          stopReason = rng.chance(0.85) ? 'USER_SKIP_FORWARD' : 'USER_SKIP_BACKWARD';
        } else if (roll < 0.96) {
          msPlayed = rng.int(10_000, track.lengthMs);
          stopReason = 'USER_PAUSE';
        } else {
          msPlayed = rng.int(5_000, track.lengthMs);
          stopReason = 'APP_CLOSED';
        }
        rows.push({
          [C.timestamp]: new Date(t).toISOString(),
          [C.title]: track.title,
          [C.trackId]: track.id,
          [C.msPlayed]: String(msPlayed),
          [C.stopReason]: stopReason,
          [C.device]: device,
          [C.territory]: fmt.sampleTerritory,
          [C.shuffle]: shuffle ? 'true' : 'false',
          [C.albumId]: track.albumId,
          [C.trackLengthMs]: String(track.lengthMs),
          [C.artistId]: track.artistId,
          [C.selectionSourceArtistId]: shuffle ? '' : track.artistId,
        });
        t += msPlayed + rng.int(500, 4_000);
        // Long pauses end a session early.
        if (stopReason === 'USER_PAUSE' && rng.chance(0.5)) break;
      }
      cursor = t;
    }
  }

  const duplicates = options.duplicateRows ?? SAMPLE_DEFAULTS.duplicateRows;
  const originalCount = rows.length;
  for (let i = 0; i < duplicates && originalCount > 0; i++) {
    const source = rows[rng.int(0, originalCount - 1)];
    if (source) rows.push({ ...source });
  }
  rows.sort((a, b) => (a[C.timestamp] ?? '').localeCompare(b[C.timestamp] ?? ''));
  return rows;
}

export function generateSampleCsv(options: SampleOptions = {}): string {
  return Papa.unparse(generateSampleRows(options), { columns: [...AMAZON_HEADER_ORDER] });
}
