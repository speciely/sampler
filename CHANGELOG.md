# Changelog

All notable changes to Speciely Sampler are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-17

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
