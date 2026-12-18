# Sampler website (`src/`)

This folder is the **web root** of your album website. The GitHub Actions workflow in [`../.github/workflows/pages.yml`](../.github/workflows/pages.yml) publishes this folder to GitHub Pages on every push to `main`. There is no build step.

You only need to edit files in [`content/`](content/). Everything else is the template.

## Folder overview

```text
src/
├── index.html                 # Page skeleton (title, top bar, containers)
├── manifest.webmanifest       # App manifest (install on home screen)
├── favicon.svg                # Browser tab icon
├── .nojekyll                  # Keeps GitHub Pages from running Jekyll
├── assets/
│   ├── css/
│   │   ├── style.css          # Spotify-flat theme and responsive layout
│   │   ├── components.css     # Fullscreen player and expandable description
│   │   └── enhancements.css   # Animations, modes, share button, gestures, track menu, contrast
│   ├── i18n/
│   │   ├── en.json            # English interface texts
│   │   └── de.json            # German interface texts
│   ├── js/
│   │   ├── core.js            # Constants, icons, helper functions
│   │   ├── i18n.js            # Loads the JSON language files
│   │   ├── config.js          # Loads js-yaml and the album YAML, validates fields
│   │   ├── player.js          # Player markup, state, playback actions, fullscreen view
│   │   ├── player-extras.js   # Shuffle, repeat, sharing, automatic durations
│   │   ├── player-events.js   # DOM, audio, gestures, keyboard, Media Session events
│   │   ├── track-menu.js      # Track ••• menu and "only in Speciely" notice
│   │   └── app.js             # Renders the album page and starts the app
│   └── img/                   # Placeholder cover and app icons
└── content/                   # ← Your album lives here
    ├── album.yml              # Album details and track order
    ├── tracks/                # One YAML file per track
    ├── audio/                 # Your audio files
    └── covers/                # Your cover art
```

All paths inside YAML files are relative to `content/`. For example, `covers/album.jpg` means `src/content/covers/album.jpg` and `audio/my-song.mp3` means `src/content/audio/my-song.mp3`.

## Publish your album in five steps

1. **Album details:** open `content/album.yml` and change `title`, `artist`, `year`, `language`, `description`, `cover`, and `accent`.
2. **Covers:** put your images into `content/covers/` (album cover and, if you want, one cover per track).
3. **Audio:** put your audio files into `content/audio/`.
4. **Tracks:** create one YAML file per song in `content/tracks/` and list these files under `tracks` in `album.yml`. The order in that list is the order on the page.
5. **Commit and push** to `main`. The GitHub Actions workflow publishes the page automatically.

The files in `content/` currently contain a demo album called *Midnight Drive* with three tracks. Delete or replace them when you add your own release.

## `album.yml` reference

```yaml
title: "Midnight Drive"        # Required
artist: "Your Name"            # Required, main author of the album
year: 2026                     # Optional, release year
language: "en"                 # Optional, page language (file in assets/i18n/)
description: "Short album text." # Optional, shown under the artist line
cover: "covers/album.jpg"      # Optional, default cover for all tracks
accent: "#1ed760"              # Optional, highlight colour in hex

links:                         # Optional buttons next to the play button
  - label: "Website"
    url: "https://example.com"
  - label: "Email"
    url: "mailto:hello@example.com"

tracks:                        # Required, top to bottom
  - "tracks/01-midnight-drive.yml"
  - "tracks/02-neon-rain.yml"
  - "tracks/03-slow-tide.yml"
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Shows as the big album heading and in the browser tab. |
| `artist` | yes | Main author. Used for every track that has no `artist` of its own. |
| `year` | no | Number such as `2026`. Shows in the artist line. |
| `language` | no | Page language code such as `en` or `de`. Sampler loads `assets/i18n/<code>.json` and switches the page texts and the `lang` attribute. Default: `en`; missing files fall back to English. |
| `description` | no | Plain text. Line breaks become spaces. Text longer than three lines is clamped with a **More…** button that expands it. |
| `cover` | no | Image file path or `https://` URL. If it is missing or fails to load, a neutral placeholder appears. |
| `accent` | no | Hex colour such as `#1ed760`, `#f59e0b`, or `#ff4d6d`. Default: Spotify green. |
| `links` | no | List of `label` + `url` buttons. URLs must start with `http://`, `https://`, or `mailto:`. Remove the block if unused. |
| `tracks` | yes | List of track YAML files in display order. Can be empty (`tracks: []`) to show the album without songs. |

## Track file reference

Create a file such as `content/tracks/01-my-song.yml`:

```yaml
title: "My Song"                   # Required, display title
artist: "Your Name"                # Optional, defaults to album artist
audio: "audio/my-song.mp3"         # Required, audio file path or https:// URL
cover: "covers/my-song.jpg"        # Optional, defaults to the album cover
duration: "3:42"                   # Optional override, "m:ss", "h:mm:ss", or seconds
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Display title in the track list and player. |
| `artist` | no | Defaults to the album `artist`. Use it for features or different spellings. |
| `audio` | yes | Path relative to `content/`, or a full `https://` URL. |
| `cover` | no | Track cover in the player bar. Defaults to the album `cover`. |
| `duration` | no | Optional override. The page reads the real duration from the audio file automatically and shows it in the track list and in the album header total. |

## Add, reorder, or remove songs

- **Add:** copy your audio file to `content/audio/`, copy an existing track YAML in `content/tracks/`, edit `title` and `audio`, then add the YAML path to the `tracks` list in `album.yml`.
- **Reorder:** change the order of the entries in the `tracks` list. The page numbers tracks automatically.
- **Remove:** delete the entry from the `tracks` list. You can then delete the track YAML and audio file if you no longer need them.
- **Rename:** keep the path in `album.yml` identical to the file name in `content/tracks/`. Case matters, including on Windows.

## YAML tips for non-coders

- YAML uses **spaces** for indentation, never tabs. Two spaces per level is a good rule.
- Keep the colon after a field name, for example `title: "My Song"`.
- Put text in double quotes, especially when it contains `:`, `#`, `"`, or starts with a special character.
- List entries start with a dash and a space: `  - "tracks/01-song.yml"`.
- Comments start with `#`. They are ignored by the page.
- If a YAML file has a syntax error, the page shows a red error card with the file name and line number. Fix the line and reload.

## Audio and image recommendations

**Audio**

- **MP3** is the safest choice for all browsers (128–320 kbps).
- OGG, WAV, and M4A/AAC usually work too, but support differs by browser. Test on the browsers your visitors use.
- Files live in `content/audio/`. Keep the names simple (lowercase letters, numbers, hyphens).
- The browser only loads `metadata` at first and streams the rest when a track starts.

**Images**

- Square images work best, for example 800 × 800 to 1500 × 1500 pixels.
- JPG, PNG, WebP, and SVG are supported by the browser.
- Large images slow down the first load. Compress covers where possible; the demo cover is a small SVG under 5 KB.

## What the page does

- Loads the YAML parser from a pinned CDN script with SRI (skipped when `window.jsyaml` already exists).
- Loads `content/album.yml`, then all track files listed in `tracks`, and validates the fields.
- Reads the duration of every track from its audio file automatically and fills the track list and the total time in the album header.
- Renders the album header, track list, and a sticky player bar. Long album descriptions are clamped to three lines and can be expanded with **More…**.
- Plays the first track when you click the big play button. Clicking a row plays that track. Next/previous wrap around; the previous button restarts the current track after 3 seconds. Playback stops after the last track.
- Opens a fullscreen **Now playing** view with a large cover, seek bar, and controls when you click or tap the track info in the player bar. Close it with the down chevron or Escape; both players stay in sync.
- Plays tracks in order, in shuffle mode (each track once in random order), or with repeat off, all tracks, or current track. Shuffle and repeat buttons are in the fullscreen player and, from 600 px wide, in the bottom bar.
- Adds a `•••` button behind each track duration. Its entries (**Play next**, **Add to queue**, **Add to playlist**, **Save to your library**, **Go to artist**, **Go to album**, **Share**, **Show credits**) do not change playback; each opens a notice that these options only exist in the real Speciely, not in Sampler.
- Shares the page with the **Share** button in the album header or fullscreen player. Phones open the system share sheet; other browsers copy the link.
- Supports touch gestures: swipe up on the player bar to open the fullscreen player, swipe down to close it, and swipe left or right on the artwork or player bar to change tracks.
- Shows labels and messages in the language set in `album.yml`. Each language is a JSON file in `assets/i18n/` (English and German are included); missing files or keys fall back to English.
- Includes a web app manifest (`manifest.webmanifest`), so visitors can add the page to their home screen with its name and the Speciely logo (a rounded square with an **S** and a spark).
- Traps keyboard focus inside the fullscreen dialog, marks the page behind it as inactive for screen readers, announces track and mode changes, and picks readable accent colours for any `accent` value.
- Supports the space bar to play/pause when focus is not in a control, a seek bar, and desktop volume/mute controls. On phones, the player shows the track info, previous/play/next, and the seek bar; volume is controlled by the device.
- Uses the Media Session API where available, so lock-screen and headphone controls show the current track.
- Shows a neutral placeholder when a cover is missing or broken, and a clear error card when a YAML file is missing or invalid.
- Uses `prefers-reduced-motion` and visible focus styles for accessibility.

## Preview locally

YAML files are loaded with `fetch`, so the page must be served over HTTP. Opening `index.html` by double-clicking does not work.

```bash
cd src
python3 -m http.server 8000
# Open http://localhost:8000
```

Or with Node.js installed:

```bash
npx serve src
```

## Deploy with GitHub Pages

The workflow [`../.github/workflows/pages.yml`](../.github/workflows/pages.yml) deploys the site with GitHub Actions on every push to `main`. It uploads this `src/` folder as the Pages artifact; there is no build step.

1. Repository **Settings → Pages → Build and deployment**.
2. **Source:** `GitHub Actions`.
3. Push to `main`, or start the workflow manually: **Actions → Deploy to GitHub Pages → Run workflow**.
4. Wait for the workflow to finish. The site appears at `https://<user>.github.io/<repo>/`.

Keep `.nojekyll` inside `src/` so files and folders are served unchanged.

Classic static hosting also still works: choose **Source:** `Deploy from a branch`, **Branch:** `main`, **folder:** `/src`.

> The `main` branch is protected in the Speciely repository. Contributors open a branch and a pull request; see [`../CONTRIBUTING.md`](../CONTRIBUTING.md). Users who created their own repository from the template can commit to their own `main`.

## Change the look or the code

- **Accent colour:** set `accent` in `album.yml` (no CSS edit needed).
- **Global theme:** edit the CSS variables at the top of `assets/css/style.css` (`--bg`, `--text`, `--text-muted`, `--font-sans`, `--border`, and so on).
- **Fullscreen player and description toggle:** edit `assets/css/components.css`. It uses the same theme variables and accent colour.
- **Animations, modes, share button, and track menu:** edit `assets/css/enhancements.css`.
- **Page texts:** edit the JSON files in `assets/i18n/` (for example `en.json` and `de.json`), then set `language` in `content/album.yml`. To add a language, copy `en.json`, rename it to the language code (for example `fr.json`), and translate the values. Static text in `index.html` uses `data-i18n` attributes.
- **Brand and app icon:** edit the top bar in `index.html` (the inline SVG inside `.brand-mark`), the page `<title>`, and `favicon.svg`. Edit `manifest.webmanifest` and the icons in `assets/img/` for the home screen name and icon. Keep the mark in all four places in sync.
- **Behaviour or markup:** edit the scripts in `assets/js/`: `core.js` (constants, icons, helpers, colour contrast), `i18n.js` (loads the language JSON files), `config.js` (YAML loading and validation), `player.js` (player markup and playback), `player-extras.js` (shuffle, repeat, sharing, durations), `player-events.js` (events and gestures), `track-menu.js` (track ••• menu and notice), `app.js` (rendering and startup). Album and track text is inserted with `textContent`; keep it that way for safety. Icons are inline Lucide SVGs in `core.js` and `index.html`.
- **YAML parser:** `config.js` loads js-yaml 4.1.0 (MIT) from a pinned CDN script; see [YAML parser and self-hosting](#yaml-parser-and-self-hosting).

If you change which YAML fields exist, update this file, `../README.md`, and `../AGENTS.md` too.

## YAML parser and self-hosting

The template does not store a copy of the YAML parser. When the page opens, `assets/js/config.js` loads [js-yaml 4.1.0](https://github.com/nodeca/js-yaml) from jsDelivr. If that fails, it tries unpkg. Both requests are pinned to version 4.1.0 and verified with Subresource Integrity (SRI), so a modified file is rejected by the browser. If both CDNs are unreachable, the page shows a "Could not load the album" card with a parser message.

If you want **no third-party requests at runtime**, self-host the parser:

1. Download `js-yaml.min.js` 4.1.0 from <https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js>.
2. Save it as `src/assets/js/js-yaml.min.js`.
3. Add this line to `src/index.html` before the other script tags (the scripts use `defer` and run in order):

   ```html
   <script defer src="assets/js/js-yaml.min.js"></script>
   ```

When `window.jsyaml` already exists, `config.js` skips the CDN loader automatically. If you self-host it, keep the js-yaml license notice in your repository (MIT License, Copyright (C) 2011-2015 by Vitaly Puzrin).

## Problems?

- **"Could not load the album" card:** read its message. Common causes are a missing file, a wrong path, or a YAML indentation error (tabs or a missing space). Check that you opened the page through a web server, not `file://`.
- **Parser did not load:** the page could not reach the CDN for js-yaml. Check your internet connection or content blocker and reload, or [self-host the parser](#yaml-parser-and-self-hosting).
- **A track does not play:** confirm the `audio` path matches the file in `content/audio/` exactly and that the format is supported by your browser.
- **Cover does not show:** confirm the `cover` path matches the file in `content/covers/` exactly. Until then, the placeholder is shown.
- **404 on GitHub Pages:** check that **Settings → Pages** uses **Source:** `GitHub Actions` (or branch `main` and folder `/src` for classic hosting), that the **Deploy to GitHub Pages** workflow run succeeded, and that the URL includes the repository name.
- **Some texts are still English:** set `language: "de"` (or `"en"`) in `content/album.yml`. Sampler loads `assets/i18n/<code>.json`; missing files and missing keys fall back to English. To add a language, copy `assets/i18n/en.json` to `<code>.json` and translate the values.
- **Play next, Add to queue, and other track options only show a notice:** that is intentional. The track `•••` menu is a preview of Speciely features. Sampler does not queue tracks, save songs, open artist or album pages, share single tracks, or show credits, so every entry opens a notice that these options only exist in the real Speciely.
- **The share button copies the link instead of opening a menu:** browsers without the Web Share API copy the link to the clipboard and show a short message. Sharing needs `https://` and a supported browser (most phones).
- **Changes do not show up:** wait for the **Deploy to GitHub Pages** workflow run to finish, then reload with a hard refresh.

More help is in [`../SUPPORT.md`](../SUPPORT.md).
