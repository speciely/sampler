# Speciely Sampler

[![License: MIT](https://img.shields.io/badge/License-MIT-1ed760.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-1ed760.svg)](https://speciely.github.io/sampler/)
[![No build step](https://img.shields.io/badge/build-none-181818.svg)](#quick-start)

Sampler is a small static website template for musicians and labels who want to show a new album or a handful of songs directly on their own website. No Spotify upload, no streaming account, no tracking, no cookie banner: visitors open the page and press play.

The template uses a clear, focused, Spotify-flat interface. It is built mobile-first, adapts to tablets and desktops, and is controlled by simple YAML files: put audio files, cover art, and short text configs into `src/content/`, and the page displays them. You do not need to write code to publish your album.

**Live demo:** <https://speciely.github.io/sampler/>

## Features

- Album header with cover, title, main artist, release year, and description
- Track list with per-track display title, artist, cover, and duration
- Track **•••** menu with Spotify-style options (Play next, Add to queue, Add to playlist, Save to your library, Go to artist, Go to album, Share, Show credits) that show a notice: these functions only exist in the real Speciely
- Sticky player bar with play/pause, previous/next, seek, volume, and mute
- One YAML file for the album and one YAML file per track under `src/content/`
- Audio files and cover images live in separate folders (`audio/`, `covers/`)
- Mobile-first, responsive layout with accessible labels, keyboard support, and reduced-motion support
- Spotify-flat dark theme with one configurable accent colour
- Custom Speciely logo (rounded square with an **S** and a spark) in the top bar, browser tab, and home screen icons
- [Lucide](https://lucide.dev/) icons, inlined as SVG (no icon font, no CDN)
- Fullscreen **Now playing** view with a large cover, opened from the bottom player bar (great on phones)
- Track durations and total running time are read from the audio files automatically
- Expandable album description: text longer than three lines is clamped with a **More…** button
- Shuffle and repeat modes (off, all tracks, current track) in the fullscreen player and, from 600 px wide, in the bottom bar
- Share button: opens the native share sheet on phones and copies the link everywhere else
- Touch gestures: swipe up on the player bar to open the fullscreen player, swipe down to close it, swipe left or right to change tracks
- Page languages: set `language` in `album.yml` to `en`, `de`, or any code with a JSON file in `src/assets/i18n/`; buttons, labels, and the page language switch automatically
- App manifest with icons, so visitors can add the page to their home screen
- Smooth entrance and fullscreen animations, with full `prefers-reduced-motion` support
- Accessibility: focus trap and inert background in the fullscreen dialog, readable accent colours for any `accent` value, and screen reader announcements for track and mode changes
- Media Session metadata for lock-screen and media-key controls
- Friendly error messages for missing or invalid config files
- No framework, no build step, no npm install: plain HTML, CSS, and JavaScript
- YAML parsing with js-yaml 4.1.0, loaded from a pinned CDN script with Subresource Integrity (SRI) and an automatic fallback CDN
- GitHub Actions workflow included: publishes `src/` to GitHub Pages on every push to `main`

## Quick start

1. Click **Use this template → Create a new repository** on GitHub (or fork this repository).
2. Replace the album details in [`src/content/album.yml`](src/content/album.yml).
3. Put your audio files in `src/content/audio/` and your cover art in `src/content/covers/`.
4. Add one YAML file per track in `src/content/tracks/` and list the files in the `tracks` list of `album.yml`.
5. Enable GitHub Pages: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
6. Commit or push your changes to `main`. The workflow `.github/workflows/pages.yml` publishes `src/`, then open `https://<your-user>.github.io/<your-repo>/`.

The demo album under `src/content/` is a complete working example. Replace it with your own release.

## Project structure

```text
.
├── src/                          # Web root for GitHub Pages
│   ├── index.html                # Page skeleton and metadata
│   ├── manifest.webmanifest      # App manifest for installing on a home screen
│   ├── .nojekyll                 # Tells GitHub Pages to skip Jekyll
│   ├── favicon.svg               # Browser tab icon
│   ├── assets/
│   │   ├── css/
│   │   │   ├── style.css         # Theme tokens, layout, responsive rules
│   │   │   ├── components.css    # Fullscreen player and expandable description
│   │   │   └── enhancements.css  # Animations, modes, share button, gestures, track menu, contrast
│   │   ├── i18n/
│   │   │   ├── en.json           # English interface texts
│   │   │   └── de.json           # German interface texts
│   │   ├── js/
│   │   │   ├── core.js           # Constants, icons, helpers
│   │   │   ├── i18n.js           # Loads the JSON language files
│   │   │   ├── config.js         # YAML parser loader, YAML loading, validation
│   │   │   ├── player.js         # Player markup, state, actions, fullscreen view
│   │   │   ├── player-extras.js  # Shuffle, repeat, sharing, duration probing
│   │   │   ├── player-events.js  # DOM, audio, gestures, keyboard, Media Session events
│   │   │   ├── track-menu.js     # Track ••• menu and "only in Speciely" notice
│   │   │   └── app.js            # Album rendering and startup
│   │   └── img/                  # Placeholder cover and app icons
│   ├── content/                  # Everything you edit for your album
│   │   ├── album.yml             # Album config and track order
│   │   ├── tracks/               # One YAML file per track
│   │   ├── audio/                # Audio files
│   │   └── covers/               # Cover art
│   └── README.md                 # Detailed guide for src/content
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/pages.yml       # GitHub Actions workflow: publishes src/ to GitHub Pages
├── AGENTS.md                     # Guide for AI coding agents
├── CONTRIBUTING.md
├── SECURITY.md
├── SUPPORT.md
├── AUTHORS.md
├── CHANGELOG.md
└── LICENSE
```

`src/` is the web root. Do not move `index.html` or the `assets/` and `content/` folders out of it.

## Configure your album

Everything is configured in `src/content/album.yml`. All asset paths are relative to `src/content/`.

| Field | Required | Description |
| --- | --- | --- |
| `title` | yes | Album title. |
| `artist` | yes | Main author of the album. Also the default artist for tracks. |
| `year` | no | Release year, for example `2026`. |
| `language` | no | Page language code such as `en` or `de`. Sampler loads `src/assets/i18n/<code>.json`; missing files fall back to English. |
| `description` | no | Short text below the artist line. Text longer than three lines is clamped with a **More…** button. |
| `cover` | no | Album cover, for example `covers/album.jpg`. A placeholder is shown when missing. |
| `accent` | no | Highlight colour as a hex value, for example `#1ed760`. Defaults to Spotify green. |
| `links` | no | Optional buttons next to the play button. Each entry needs a `label` and a `url` starting with `http://`, `https://`, or `mailto:`. |
| `tracks` | yes | Ordered list of track config files, for example `tracks/01-song.yml`. |

Each track has its own YAML file in `src/content/tracks/`:

```yaml
# src/content/tracks/01-my-song.yml
title: "My Song"
artist: "Your Name"                 # Optional. Defaults to the album artist.
audio: "audio/my-song.mp3"          # MP3, OGG, WAV, M4A, or AAC
cover: "covers/my-song.jpg"         # Optional. Defaults to the album cover.
duration: "3:42"                    # Optional override. Durations load automatically.
```

Then add the file to `album.yml` in the order you want:

```yaml
tracks:
  - "tracks/01-my-song.yml"
  - "tracks/02-next-song.yml"
```

See [`src/README.md`](src/README.md) for a walkthrough, YAML tips, and format recommendations.

## Add a track in three steps

1. Copy your audio file to `src/content/audio/`.
2. Copy an existing track YAML in `src/content/tracks/` and change `title`, `audio`, and optionally `artist`, `cover`, and `duration`.
3. Add the new YAML path to the `tracks` list in `src/content/album.yml`, then commit.

## Local preview

The page loads YAML files with `fetch`, so it must be served over HTTP. Opening `src/index.html` directly from disk does not work.

```bash
cd src
python3 -m http.server 8000
# Open http://localhost:8000
```

No Python? Any static file server works, for example:

```bash
npx serve src
```

## Customize the look

- **Accent colour:** set `accent` in `src/content/album.yml`. It changes the hero gradient, play buttons, active track, and slider hover.
- **Theme tokens:** edit the CSS variables at the top of `src/assets/css/style.css` (`--bg`, `--text`, `--text-muted`, `--font-sans`, and others).
- **Brand name:** change the top bar text and favicon in `src/index.html`.
- **Layout:** all layout rules are mobile-first; larger screens are handled with `@media (min-width: ...)` blocks in `style.css`.
- **Fullscreen player and description toggle:** edit `src/assets/css/components.css`. Both use the same CSS variables and accent colour as the rest of the page.
- **Animations, modes, share button, and track menu:** edit `src/assets/css/enhancements.css`.
- **Page texts:** edit or add JSON files in `src/assets/i18n/` (`en.json`, `de.json`), then set `language` in `src/content/album.yml`. `i18n.js` only loads the files.
- **Track ••• menu:** edit `src/assets/js/track-menu.js` for the entries and the notice. The entries are placeholders and do not change playback.
- **App name and icons:** edit `src/manifest.webmanifest` and replace the icons in `src/assets/img/`.

## Deploy on GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`. It publishes the `src/` folder to GitHub Pages on every push to `main` and can also be started by hand. Sampler needs no build step; the workflow only uploads the static files.

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Source: GitHub Actions**.
3. Push changes to `main`, or start the workflow manually: **Actions → Deploy to GitHub Pages → Run workflow**.
4. Wait for the workflow to finish. GitHub Pages publishes the site at `https://<your-user>.github.io/<your-repo>/`.

`src/` is the web root: the workflow uploads exactly this folder as the Pages artifact. Keep the empty `.nojekyll` file inside `src/` so GitHub Pages serves all files as they are.

If you prefer classic static hosting, choose **Source: Deploy from a branch**, branch `main`, folder `/src` instead. The page works the same way without a build step.

## Technologies

- HTML5, modern CSS (custom properties, grid, flexbox, `color-mix()`)
- Vanilla JavaScript (ES2020), no framework and no bundler
- [js-yaml 4.1.0](https://github.com/nodeca/js-yaml) (MIT), loaded at runtime from jsDelivr with unpkg as fallback, pinned by version and verified with a SHA-384 integrity hash
- [Lucide](https://lucide.dev/) icons (ISC), inlined as SVG
- GitHub Actions and GitHub Pages for deployment

## Browser support

Current versions of Chrome, Edge, Firefox, and Safari on phones and desktops. The page needs JavaScript and `fetch`. CSS `color-mix()` is used for the hero gradient; older browsers fall back to a plain dark hero. By default the YAML parser is fetched from a CDN; see [YAML parser and self-hosting](src/README.md#yaml-parser-and-self-hosting) if you prefer to host it yourself.

## Contributing

Contributions are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before you open a pull request. The `main` branch is protected, so every change goes through a feature branch and a pull request. For help, see [`SUPPORT.md`](SUPPORT.md). For security reports, see [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE) © Speciely. The demo cover art and the synthesized demo audio tracks were created for this template and are released under the same license. Lucide icons are ISC licensed; js-yaml is MIT licensed and loaded from a CDN.
