# Changelog

All notable changes to Speciely Sampler are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- More entries in the track `•••` menu, grouped with separators like in Spotify: **Play next**, **Add to queue**, **Add to playlist**, **Save to your library**, **Go to artist**, **Go to album**, **Share**, and **Show credits**. Every entry still opens the notice that these options only exist in the real Speciely.

### Changed

- New Speciely logo: a rounded square with a bold **S** and a small spark, replacing the old music note. Updated the top bar mark, `favicon.svg`, and the app icons (`icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).
- The track `•••` menu now uses a slightly smaller font. On short screens the menu scrolls instead of leaving the viewport.

## [1.0.3] - 2026-12-18

### Added

- Track `•••` options menu behind the duration in the track list with **Play next**, **Add to queue**, **Add to playlist**, and **Show credits**. Every entry opens a notice that this feature is not available in Sampler and only works in the real Speciely.

### Changed

- Page translations now live in JSON files (`src/assets/i18n/en.json` and `src/assets/i18n/de.json`) instead of `i18n.js`. A language file is loaded by its language code, and missing files or keys fall back to English.
- Changelog version headings now match the GitHub release names (`1.0.0`, `1.0.1`, `1.0.2`).

## [1.0.2] - 2026-12-18

### Added

- Shuffle and repeat modes (off, all tracks, current track). Shuffle plays every track once in random order; repeat one replays the current track and repeat all wraps from the last track to the first.
- Share button in the album header and fullscreen player. Uses the Web Share API when available and copies the link otherwise.
- Touch gestures: swipe up on the player bar to open fullscreen, swipe down to close it, swipe left or right to change tracks.
- Page languages: `language` in `album.yml` (`en` or `de`) switches interface texts, labels, and `<html lang>`; unsupported codes fall back to English.
- Web app manifest `manifest.webmanifest` with 180, 192, 512, and maskable icons and a new `enhancements.css` stylesheet.
- Entrance and fullscreen animations: cover scale-in, staggered controls, slide-up player bar, toast animation, drag-to-close, and track list stagger.
- Accessibility: focus trap and `inert` background in the fullscreen dialog, focus restore, dialog labelling, live screen reader announcements for tracks and modes, readable accent colours for buttons and text, and reduced-motion support.
- Media Session seek backward/forward handlers.

### Changed

- Player code is split into `player.js` (markup, playback, fullscreen) and `player-extras.js` (shuffle, repeat, sharing, duration probing); translations live in `i18n.js`.
- Documentation now describes the new player modes, gestures, share button, languages, and app manifest.

## [1.0.1] - 2026-12-17

### Added

- GitHub Actions workflow `.github/workflows/pages.yml` that publishes `src/` to GitHub Pages on every push to `main` and can be started manually.
- Fullscreen **Now playing** view with a large cover and synced controls, opened from the track info in the bottom player bar.
- Automatic track durations read from audio metadata, including the total running time in the album header.
- Expandable album description: text longer than three lines is clamped and can be opened with a **More…** button.

### Changed

- The demo album description is longer so the **More…** button is visible, and the demo track YAML files no longer set `duration`.
- Documentation now describes deployment through GitHub Actions.

### Removed

- "Template docs" link button from the demo album configuration.

## [1.0.0] - 2026-12-17

### Added

- Initial album website template in `src/`, ready for classic GitHub Pages hosting from the `/src/` folder.
- Spotify-flat, mobile-first interface with album hero, track list, sticky player bar, and responsive layout for phones, tablets, and desktops.
- YAML-driven content: `src/content/album.yml` for album details and track order, plus one YAML file per track in `src/content/tracks/`.
- Configurable cover art, track audio, display titles, artists, durations, description, release year, accent colour, and optional link buttons.
- Player controls: play/pause from album header, player bar, and track rows; previous/next with wrap-around; seek bar; volume and mute on desktop; space-bar shortcut; Media Session metadata.
- Lucide icons inlined as SVG and optional accent colour for the hero gradient and active states.
- YAML parser js-yaml 4.1.0 loaded from a pinned CDN script with SHA-384 Subresource Integrity and unpkg fallback; self-hosting is supported.
- Placeholder cover, favicon, and `.nojekyll` marker inside `src/`.
- Friendly loading state and error card with file and line details for invalid YAML, missing fields, and bad paths; toast message for unplayable audio.
- Demo album "Midnight Drive" with three short synthesized demo tracks and hand-crafted SVG cover art.
- Documentation: `README.md`, `src/README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `SUPPORT.md`, `AUTHORS.md`, `AGENTS.md`, this changelog, and a pull request template.
