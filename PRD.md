# Zach Tang: Product Requirements Document

Zach Tang turns an Amazon Music data export into a swipeable, shareable listening recap in under a minute, without the data leaving the device. It is an unofficial, personal portfolio project that runs on localhost.

## Data access

Version 1 uses Amazon's personal data export ("Request My Data"), uploaded by the user. It does not use the Amazon Music API, which is in [closed beta](https://developer.amazon.com/docs/music/API_web_overview_v2.html). Unofficial web endpoints, passwords and session cookies are never used.

**Unverified schema.** A [third-party write-up](https://www.amalytix.com/en/blog/amazon-data/) lists these music columns:

- Date
- Product Name
- ASIN
- Listen Duration in Milliseconds
- Reason for Stopped Playback
- Device Type
- Music Territory
- Playback from Shuffle
- Title Set ASIN
- Track Length in Milliseconds
- Artist ASIN
- Selection Source Artist ASIN

It shows no artist name or genre. Check these against a real export before relying on them.

## Users and goals

The primary user is an Amazon Music listener who wants a recap they can explore and share.

- Upload to first story card in under 30 seconds for 100,000 rows on a recent laptop
- Stats match hand calculations on test fixtures exactly
- No listening data sent over the network

Out of scope for v1: user accounts, a server, live sync, Amazon API login, social feeds, native apps and public deployment. Podcasts are planned for V2.

## User flow

1. Landing page explains the product and how to request the export.
2. User drops in a ZIP or CSV, or chooses sample data.
3. App finds the music history file, validates it and reports skipped rows.
4. User picks a period (default: calendar year 2026) and time zone.
5. Story cards play, then a summary screen offers downloads.

## Features and acceptance criteria

| Priority | Feature | Accepted when |
| --- | --- | --- |
| P0 | Upload and parse | ZIP and CSV both load; wrong files show a clear message; the page stays responsive |
| P0 | Sample data | Full experience runs with synthetic data and no upload |
| P0 | Period filter | Year, custom range and all time update every stat |
| P0 | Story cards | Tap, swipe and arrow keys work; user can pause and go back |
| P0 | Share card | Downloads a 1080 × 1920 PNG of the summary |
| P0 | Clear data | One button removes everything from memory |
| P1 | Explore view | Sortable top 50 songs and artists, plus a monthly chart |
| P1 | Listening personality | A rule-based label with the rule shown to the user |
| P2 | Genres | Opt-in lookup through [MusicBrainz](https://musicbrainz.org), with a notice that titles leave the device |
| P2 | API source | A second data adapter, only if Amazon grants access |

## Stat definitions

| Stat | Definition | Needs |
| --- | --- | --- |
| Minutes listened | Sum of listen duration | Duration |
| Qualified play | A play of 30 seconds or more | Duration |
| Top songs | Qualified plays; ties broken by minutes | Track ID, title |
| Top artists | Minutes per artist | Artist name |
| Peak hour and weekday | Most minutes, in the chosen time zone | Full timestamp |
| Longest streak | Consecutive days with a qualified play | Date |
| On repeat | Most plays of one song in one day | Date, track ID |
| New discoveries | Songs first played in the period; hidden if no earlier history exists | Date, track ID |
| Skip rate | Share of plays ended by a skip | Stop reason |
| Shuffle and device mix | Share of minutes by each | Shuffle flag, device type |

Story order: total minutes, top song, top five songs, top artists, listening clock, streak, on repeat, discoveries, summary. A card with missing data is skipped.

## Data handling and architecture

Data moves through four separate layers: source adapter, normalizer, stats engine, then UI. Only the adapter knows Amazon's column names, so an API source can be added without touching the rest.

Each normalized play holds: timestamp, track ID, title, artist ID, artist name, album ID, milliseconds played, track length, stop reason, shuffle flag and device. All but timestamp, title and milliseconds are optional.

- Remove exact duplicate rows and report the count.
- Exclude podcasts where the export identifies them.
- Treat dates without a time as date-only, and hide the listening clock.
- Escape all CSV text before display.

## Quality bar

- Keyboard navigation, readable contrast and reduced-motion support
- Works in current Chrome, Safari, Firefox and Edge
- Tests cover empty files, missing columns, bad dates, duplicates and year boundaries

## Milestones

1. Inspect the schema, create synthetic data and set up the project.
2. Build parsing, normalization and the stats engine with tests.
3. Build upload flow and story cards.
4. Add share card, accessibility and mobile polish.
5. Validate against a real export on localhost.
6. Add P1 features.

## Risks

| Risk | Response |
| --- | --- |
| Export has artist IDs but no names | Check first. If so, look up names by song title through MusicBrainz, with consent, and label matches as approximate |
| Column names differ or change | One mapping file and a manual column-matching screen |
| Export wait puts users off | Explain the steps up front and offer the sample recap |
| Name or design implies Amazon endorsement | Original branding and a visible non-affiliation notice |
