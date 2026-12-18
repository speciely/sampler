# AGENTS.md

Guidance for AI coding agents and automation tools that work in this repository.

## Project summary

Speciely Sampler is a static album showcase template. People put audio files, cover images, and YAML configs into `src/content/`, and the page renders an album with a Spotify-flat player. It is hosted on GitHub Pages via the Actions workflow `.github/workflows/pages.yml`, which uploads `src/` as the Pages artifact. Classic static hosting from `/src` also works because there is no build step, no package manager dependency, and no framework at runtime. The only third-party runtime code is js-yaml 4.1.0, loaded from a pinned CDN script with SRI.

Live demo: <https://speciely.github.io/sampler/>

## Hard rules

1. **Never commit or push directly to `main`.** `main` is protected. Work on a feature branch such as `feat/...`, `fix/...`, or `docs/...`, commit there, and open a pull request.
2. **`src/` is the web root.** All site files must stay inside it and use relative paths so the site works under `https://<user>.github.io/<repo>/`. Do not add root-absolute paths like `/assets/app.js`.
3. **Keep the template config-driven.** Non-coders must be able to change album data, tracks, audio, covers, links, and the accent colour by editing files in `src/content/` only. Do not require code edits for content changes.
4. **No new runtime dependencies, frameworks, bundlers, or CDNs** unless the task explicitly asks for them. The only third-party runtime code is js-yaml 4.1.0 (MIT), loaded by `config.js` from jsDelivr with unpkg as fallback, pinned by exact version and a SHA-384 Subresource Integrity hash (`YAML_CDN_SOURCES` in `core.js`). If you change the version, update every URL, the integrity hash, and the docs. Icons are Lucide, inlined as SVG in `core.js` and `index.html`. Keep the self-host escape hatch: `ensureYamlParser()` must skip loading when `window.jsyaml` already exists.
5. **Do not touch `CODE_OF_CONDUCT.md` or `LICENSE`** unless the task is about them.
6. Keep the demo content generic and free of real third-party copyrighted media.

## Repository map

| Path | Purpose |
| --- | --- |
| `.github/workflows/pages.yml` | GitHub Actions workflow: uploads `src/` and deploys it to GitHub Pages on push to `main` or manual run |
| `src/index.html` | Page skeleton, metadata, manifest link, loading state, script order (`core.js` → `i18n.js` → `config.js` → `player.js` → `player-extras.js` → `player-events.js` → `track-menu.js` → `app.js`) |
| `src/manifest.webmanifest` | Web app manifest (name, colours, icons for home screen install) |
| `src/assets/css/style.css` | Design tokens, mobile-first layout, player bar, states, media queries |
| `src/assets/css/components.css` | Fullscreen **Now playing** view and expandable album description |
| `src/assets/css/enhancements.css` | Animations, shuffle/repeat buttons, share button, swipe areas, logo tile, track menu, notice popup, readable accent overrides, reduced motion |
| `src/assets/js/core.js` | Constants, DOM references, Lucide icons, formatting, path, colour-contrast and share helpers, CDN source list |
| `src/assets/js/i18n.js` | Loads language tables from `assets/i18n/<code>.json`, `S.t()`, async `S.setLanguage()` |
| `src/assets/i18n/*.json` | Page language tables (`en.json`, `de.json`); `en.json` is the fallback |
| `src/assets/js/config.js` | YAML parser loader (CDN + SRI), config fetching, validation (including `language`) |
| `src/assets/js/player.js` | Player bar and fullscreen markup, state, playback actions, fullscreen open/close with inert background, Media Session metadata |
| `src/assets/js/player-extras.js` | `S.extendPlayer()`: shuffle and repeat modes, share action, automatic duration probing |
| `src/assets/js/player-events.js` | DOM, audio, swipe gestures, focus trap and keyboard shortcuts, Media Session events; layout observer; initial load |
| `src/assets/js/track-menu.js` | `S.initTrackMenu()`: track `•••` menu with grouped actions, keyboard navigation, and the "only in Speciely" notice popup |
| `src/assets/js/app.js` | Error view, album rendering, expandable description, language and accent-contrast setup, startup |
| `src/favicon.svg`, `src/assets/img/cover-placeholder.svg`, `src/assets/img/icon-*.png` | Static SVGs and app icons (Speciely logo) |
| `src/content/album.yml` | Album config and ordered track file list |
| `src/content/tracks/*.yml` | One config per track |
| `src/content/audio/` | Demo audio files (MP3) |
| `src/content/covers/` | Cover art |
| `src/README.md` | User guide for the web root and content folder |
| `README.md`, `SUPPORT.md`, `CONTRIBUTING.md`, `SECURITY.md` | Project documentation |
| `AUTHORS.md`, `CHANGELOG.md` | Credits and change history |

## Config schema (source of truth in code: `src/assets/js/config.js`)

Paths in YAML are relative to `src/content/` unless they are full `https://` URLs.

`album.yml`:

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `title` | string | yes | Non-empty |
| `artist` | string | yes | Non-empty; default artist for tracks |
| `year` | number | no | Finite number, truncated to integer |
| `language` | string | no | Language code such as `en` or `de` (`/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i`); loads `assets/i18n/<base>.json` where `<base>` is the lowercased part before `-`; defaults to `en`; missing files fall back to English UI strings while `lang` stays `en` |
| `description` | string | no | Plain text; clamped to 3 lines with a **More…** toggle when it overflows |
| `cover` | path/URL | no | Empty or missing shows placeholder; load errors also fall back |
| `accent` | hex string | no | `#rgb`, `#rgba`, `#rrggbb`, or `#rrggbbaa`; default `#1ed760`; invalid values raise a config error |
| `links` | list of `{label, url}` | no | Both required; URL must start with `http://`, `https://`, or `mailto:` |
| `tracks` | list of paths | no (defaults to empty) | Ordered; each entry must be a track YAML file |

Track YAML:

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `title` | string | yes | Non-empty |
| `artist` | string | no | Defaults to album `artist` |
| `audio` | path/URL | yes | Non-empty |
| `cover` | path/URL | no | Defaults to album `cover` |
| `duration` | string/number | no | Optional override: `m:ss`, `h:mm:ss`, or seconds; invalid values raise a config error. The real duration is read from audio metadata automatically (`loadDurations()` in `player.js`) |

If you add, rename, or remove a config field, update `config.js`, `README.md`, `src/README.md`, and this file together.

## Coding conventions

- **JavaScript:** plain ES2020, strict mode, no modules or transpiler. Each file is an IIFE that attaches its exports to `window.Sampler`. Scripts run in order: `core.js` → `i18n.js` → `config.js` → `player.js` → `player-extras.js` → `player-events.js` → `track-menu.js` → `app.js`. `app.js` calls `S.initPlayer()`, then `S.extendPlayer()`, then `S.bindPlayerEvents()`, and calls `S.initTrackMenu()` while rendering the track list. `node --check` must pass for every file in `src/assets/js/`.
- **Languages:** every user-facing string goes through `S.t('key', vars)`. Translations live in `src/assets/i18n/<code>.json`; `en.json` is the fallback. Add every new key to `en.json` and `de.json` (and any other language files), and use `data-i18n` for static text in `index.html`. Never put translated text in YAML. `S.setLanguage()` is async and must be awaited before texts are rendered; files must stay valid JSON objects whose values are all strings.
- **Safety:** never insert YAML values with `innerHTML`. Build nodes and use `textContent`. Static markup/icon strings may use `innerHTML`. Validate URLs and the accent colour as `config.js` already does.
- **DOM hooks:** keep IDs and class names in sync between the JS files, `index.html`, and `style.css`.
- **CSS:** mobile-first. Add base rules first and desktop adjustments in the existing `@media (min-width: 760px)`, `(min-width: 860px)`, and `(min-width: 1000px)` blocks. Use the tokens in `:root`. Keep visible `:focus-visible` styles and `prefers-reduced-motion` handling.
- **Icons:** use Lucide icon shapes as inline SVG (24×24, `currentColor`). Do not add an icon font or icon CDN. The Speciely logo is a rounded-square tile with a bold **S** and a spark (not a music note or a circle). Keep the top-bar mark in `index.html`, `src/favicon.svg`, and `src/assets/img/icon-*.png` in sync; the logo tile styling lives in `enhancements.css`.
- **Accessibility:** every icon-only button needs an `aria-label` that is updated when its state changes (play, mute, shuffle, repeat); track rows are `<button>` elements with labels updated in `syncTrackList()`; keep the toast live region, the `#sr-announcer` live region, and the error `role="alert"`. The fullscreen player is a modal dialog: keep the Tab focus trap, Escape close, `inert` on page chrome, focus restore to the opener, and `aria-labelledby` in sync. `contrastInk()` and `readableAccent()` in `core.js` set `--accent-ink` and `--accent-text`; use those tokens for accent backgrounds and accent text.
- **Motion:** animations and transitions live in `enhancements.css`. Every new animation must be disabled or shortened under `prefers-reduced-motion: reduce`. Fullscreen close waits 280 ms for the fade; skip that wait when reduced motion is on.
- **Player state:** the `<audio>` element is the source of truth. UI updates happen on `play`, `pause`, `loadedmetadata`, `timeupdate`, `ended`, and `error` events in `player-events.js`. Set `state.isPlaying` from those events, not only from click handlers. The bottom bar and the fullscreen view mirror each other (title, cover, play state, seek bar, timeline, shuffle/repeat buttons); keep new player features in sync in both. Shuffle state lives in `state.order`/`state.queuePos` and `player-extras.js`; repeat cycles `off` → `all` → `one`. Swipe gestures use Pointer Events and ignore `pointerType === 'mouse'` so clicks stay unchanged; keep button alternatives for every gesture.
- **Track `•••` menu:** `track-menu.js` owns the shared menu and the notice popup. The menu groups (Play next, Add to queue / Add to playlist, Save to your library / Go to artist, Go to album, Share / Show credits) are intentionally placeholders: each must only open the notice that these options exist only in the real Speciely, not in Sampler. Do not wire them to real playback, queue, library, navigation, share, or credit actions. Menu labels use a slightly smaller font than track titles; the menu scrolls inside the viewport on short screens.
- **Media:** keep demo files small. Audio is MP3; covers are compressed JPEG/WebP/SVG. Do not commit files larger than necessary (GitHub blocks pushes over 100 MB per file, and the template should stay light).

## Local workflow

There is no install or build step. To test:

```bash
# 1. Syntax check every script
for f in src/assets/js/*.js; do node --check "$f"; done

# 2. Serve the web root (required because YAML is loaded via fetch)
cd src && python3 -m http.server 8000
# Open http://localhost:8000
```

Loading the page in a browser needs network access to jsDelivr (or unpkg) for js-yaml, unless a self-hosted `js-yaml.min.js` is loaded before the other scripts and defines `window.jsyaml`.

Manual checks for UI or player changes:

- Page loads the demo album (cover, title, artist line, three tracks) with no console errors.
- Play/pause via hero button, player button, track row, and fullscreen button; active row shows the animated equalizer.
- Previous/next wrap correctly; previous restarts after 3 seconds; playback stops after the last track.
- Track durations fill in automatically without `duration` in the track YAML; the album header shows the total time.
- A long album description is clamped to three lines with a **More…** button that expands to **Less**; a short description shows no button.
- Clicking the track info in the player bar opens the fullscreen view with a large cover and staggered entrance animation; Tab and Shift+Tab stay inside the dialog, the page behind it is inert, Escape or the close button fades it out after 280 ms, and focus returns to the opener.
- Seek bar updates, dragging previews the time, releasing seeks; volume and mute work on desktop width.
- Shuffle cycles through every track once without repeats and stops at the end when repeat is off; repeat cycles off → all → one; repeat one replays the track and repeat all wraps from the last track to the first.
- Share copies the link and shows a toast when the Web Share API is unavailable; buttons announce their labels and state changes.
- Set `language: "de"` in `album.yml`: page texts, `aria-label`s, `<html lang>`, header total (`1 Min.`), and dialog labels switch to German; missing keys fall back to English. Check that files in `src/assets/i18n/` (all keys of `en.json` present) load without console errors.
- Each track row has a `•••` button behind its duration. Clicking it opens a menu with Play next, Add to queue, Add to playlist, Save to your library, Go to artist, Go to album, Share, and Show credits in separated groups; each entry shows the "Only in the real Speciely" notice popup without changing playback or the queue. Escape, the button, or a backdrop click closes the popup and returns focus to the `•••` button; arrow keys, Home, End, and Escape work in the menu. On short screens the menu scrolls inside the viewport and stays open while it scrolls.
- The top bar shows the rounded-square logo tile with the **S** and the spark; `favicon.svg` and the PNG icons show the same mark.
- With touch events or a phone: swipe up on the player bar opens fullscreen, swipe left/right changes tracks, swipe down on the artwork closes fullscreen.
- `manifest.webmanifest` and the icon PNGs load without errors; the manifest lists 192 px, 512 px, maskable, and SVG icons.
- With `prefers-reduced-motion: reduce`, page animations are off and the fullscreen player opens and closes without the fade delay.
- Space bar toggles playback when focus is not on a button, link, or input.
- Layout at ~360 px width (player and track list usable, no horizontal scroll) and at ~1280 px width.
- Error state appears for an invalid YAML file (for example wrong indentation) with file name and line number.
- With both CDN URLs blocked, the error card mentions that the YAML parser could not be loaded; with a self-hosted `js-yaml.min.js` loaded first, the page works without CDN access.
- Missing cover falls back to the placeholder; a missing audio file shows the toast.
- `git status` shows no temporary files, and the PR targets a feature branch, not `main`.

## Documentation duties

- User-facing config or behaviour changes: update `README.md`, `src/README.md`, and `CHANGELOG.md` (`## [Unreleased]`).
- New workflow or convention: update `CONTRIBUTING.md` and this file.
- New third-party code or assets: add attribution to `AUTHORS.md`; self-hosted third-party code must include its license text.

## Commit and PR style

Use Conventional Commits, for example `feat: add shuffle control`, `fix: keep seek bar in sync after track change`, `docs: explain accent colour`, `chore: update demo cover`. Keep pull requests focused and fill in `.github/PULL_REQUEST_TEMPLATE.md`.
