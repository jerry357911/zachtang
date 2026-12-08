/**
 * THE ONLY PLACE AMAZON'S EXPORT FORMAT IS DESCRIBED.
 *
 * Status: UNVERIFIED. Column names come from a third-party write-up
 * (https://www.amalytix.com/en/blog/amazon-data/), not from a real export.
 * Value formats below are assumptions made for the synthetic sample data.
 * When a real export is available, correct this file and write
 * docs/data-schema.md; nothing else in the app should need to change.
 */

/** Header names, keyed by what we believe each column means. */
export const AMAZON_COLUMNS = {
  timestamp: 'Date',
  title: 'Product Name',
  trackId: 'ASIN',
  msPlayed: 'Listen Duration in Milliseconds',
  stopReason: 'Reason for Stopped Playback',
  device: 'Device Type',
  territory: 'Music Territory',
  shuffle: 'Playback from Shuffle',
  /** ASSUMPTION: "Title Set ASIN" identifies the album. Unconfirmed. */
  albumId: 'Title Set ASIN',
  trackLengthMs: 'Track Length in Milliseconds',
  artistId: 'Artist ASIN',
  selectionSourceArtistId: 'Selection Source Artist ASIN',
} as const;

export type AmazonColumnKey = keyof typeof AMAZON_COLUMNS;

/** Header order as listed in the PRD. */
export const AMAZON_HEADER_ORDER: readonly string[] = Object.values(AMAZON_COLUMNS);

/**
 * Columns the source does NOT provide, per the third-party list.
 * Stats that need these are hidden rather than faked.
 */
export const AMAZON_MISSING_FIELDS = ['artistName', 'genre'] as const;

/**
 * Columns without which a file is not a usable music history.
 * (PRD: timestamp, title and milliseconds are the only required fields.)
 */
export const AMAZON_REQUIRED_KEYS: readonly AmazonColumnKey[] = ['timestamp', 'title', 'msPlayed'];

/**
 * ASSUMED value formats. Every one of these is a guess until checked
 * against a real export.
 */
export const AMAZON_VALUE_FORMATS = {
  /** ISO 8601, UTC, e.g. 2026-03-04T18:22:10.000Z. Date-only values may also appear. */
  timestampExample: '2026-03-04T18:22:10.000Z',
  /** Stop-reason values treated as a skip. */
  skipStopReasons: ['USER_SKIP_FORWARD', 'USER_SKIP_BACKWARD'],
  /** Other stop-reason values the sample generator emits. */
  otherStopReasons: ['TRACK_FINISHED', 'USER_PAUSE', 'APP_CLOSED'],
  /** Values meaning "played from shuffle" (compared case-insensitively). */
  shuffleTrueValues: ['true', 'yes', '1'],
  shuffleFalseValues: ['false', 'no', '0'],
  /** Device type values the sample generator emits. */
  sampleDeviceTypes: ['Mobile App', 'Desktop App', 'Web Player', 'Smart Speaker', 'Car'],
  sampleTerritory: 'US',
} as const;

/** Likely file names for the music history inside the export ZIP. Unverified. */
export const AMAZON_MUSIC_FILE_HINTS: readonly RegExp[] = [/listening/i, /music/i, /playback/i];
