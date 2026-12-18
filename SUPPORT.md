# Support

Need help with Speciely Sampler? This page explains where to get help and how to fix common problems.

## How to get help

1. Read the guides first:
   - [`README.md`](README.md) — project overview, quick start, deployment
   - [`src/README.md`](src/README.md) — full configuration reference for `album.yml` and track files
2. Check the troubleshooting section below.
3. Still stuck? Open an issue: <https://github.com/speciely/sampler/issues>

When you open an issue, include:

- what you tried to do and what you expected
- what happened instead, including the exact error message shown on the page or in the browser console
- your browser and device (for example "Safari on iPhone 15" or "Firefox 130 on Windows 11")
- the relevant part of your `album.yml` or track YAML file, with any private information removed
- whether the problem also happens with the unmodified demo content

Please do not paste secrets, private links, or personal data into issues.

## Community resources

- Repository: <https://github.com/speciely/sampler>
- Live demo: <https://speciely.github.io/sampler/>
- Speciely organization: <https://github.com/speciely>
- GitHub Pages documentation: <https://docs.github.com/pages>
- YAML syntax basics: <https://yaml.org/spec/> (or use the short tips in [`src/README.md`](src/README.md#yaml-tips-for-non-coders))
- Icons: <https://lucide.dev/>
- GitHub Markdown for issues and pull requests: <https://docs.github.com/get-started/writing-on-github>

Support is provided by volunteers on a best-effort basis. There is no guaranteed response time and no paid support.

## FAQ and troubleshooting

### The page shows "Could not load the album" or stays on "Loading album…"

- **Opened the file directly?** The YAML files are loaded with `fetch`. Double-clicking `src/index.html` (`file://`) does not work. Serve the site over HTTP instead: `cd src && python3 -m http.server 8000`, then open <http://localhost:8000>.
- **YAML syntax error?** The error card names the file and, for syntax errors, the line number. Check for tabs (use spaces), missing colons, wrong indentation, or unclosed quotes.
- **Wrong path?** Paths in YAML are relative to `src/content/`. A track entry `tracks/01-song.yml` means `src/content/tracks/01-song.yml`.
- **Required field missing?** `title` and `artist` are required in `album.yml`; every track needs `title` and `audio`.
- **Invalid value?** `accent` must be a hex colour like `#1ed760`; link URLs must start with `http://`, `https://`, or `mailto:`; `duration` must look like `3:42` or be a number of seconds.
- **YAML parser did not load?** The page fetches js-yaml 4.1.0 from jsDelivr (fallback: unpkg). Check your internet connection or content blocker and reload, or [self-host the parser](src/README.md#yaml-parser-and-self-hosting).

### No tracks appear on the page

`album.yml` probably has no entries under `tracks`, or the files are listed with the wrong path. Add entries in the order you want them to appear:

```yaml
tracks:
  - "tracks/01-song.yml"
  - "tracks/02-song.yml"
```

### The cover is missing or shows a placeholder

- Check `cover` in `album.yml` (default cover) or in the track YAML (player cover for that track).
- The path is relative to `src/content/`: `covers/album.jpg` means `src/content/covers/album.jpg`.
- File names are case-sensitive on GitHub Pages, even if Windows or macOS hides that on your computer.
- If the image is missing or fails to load, the page intentionally shows a neutral placeholder.
- Use a common image format: JPG, PNG, WebP, or SVG.

### A track does not play

- The player shows a message naming the track. Check the `audio` path in that track's YAML file and confirm the file exists in `src/content/audio/`.
- File names and folders are case-sensitive on GitHub Pages.
- Try MP3 first (128–320 kbps); it is supported by every current browser. OGG, WAV, and M4A/AAC support varies by browser.
- Check the browser console and the Network tab for a 404 (wrong path) or a decode error (unsupported or broken file).
- Some browsers block playback until the visitor interacts with the page. Clicking a play button always counts as an interaction.

### The page is blank or returns 404 on GitHub Pages

- In **Settings → Pages → Build and deployment**, the source must be **GitHub Actions**. The included workflow `.github/workflows/pages.yml` publishes `src/` on every push to `main`.
- Open the **Actions** tab and check the latest **Deploy to GitHub Pages** run. Open its logs if it failed.
- The folder `/src` must contain `index.html`, `assets/`, and `content/`. Keep the `.nojekyll` file inside `src/`.
- The URL includes the repository name: `https://<user>.github.io/<repo>/`. If you renamed the repository, use the new name.
- Prefer classic hosting? Choose **Source: Deploy from a branch**, branch **`main`**, folder **`/src`** instead.

### Changes do not show up after I push

- Wait for the **Deploy to GitHub Pages** workflow run in the **Actions** tab to finish. A new run usually takes under a minute.
- Reload with a hard refresh (Ctrl+F5 or Cmd+Shift+R) to bypass the browser cache.
- YAML and audio files are requested with a revalidation cache policy, but GitHub Pages' content delivery network can still take a few minutes for some files.
- Confirm you edited files in `src/` on the branch that Pages publishes (`main`).

### On my phone I do not see a volume slider

That is intentional. On narrow screens the player shows previous, play/pause, next, and the seek bar; volume is controlled with the device buttons. On wider screens a volume slider and mute button appear in the player bar.

### The previous button restarts the song instead of going back

If a track has been playing for more than 3 seconds, previous restarts it. Press previous again (or within the first 3 seconds) to jump to the previous track.

### How do I change the page language?

Set `language` in `album.yml`, for example `"en"` or `"de"`. Sampler loads the matching JSON file from `src/assets/i18n/` (for example `de.json`). Buttons, labels, messages, the total time format, and the page language (`<html lang>`) switch automatically. If the file is missing, the page falls back to English. To add another language, copy `src/assets/i18n/en.json`, rename it to the language code (for example `fr.json`), translate the values, and set `language: "fr"` in `album.yml`.

### How do shuffle and repeat work?

- **Shuffle** plays every track once in random order, then stops when repeat is off.
- **Repeat** cycles through off → all tracks → current track. With repeat off, playback stops after the last track.
- On phones, open the fullscreen player to reach both buttons. On screens 600 px and wider they also appear in the bottom player bar.

### The share button copies the link instead of opening a share menu

On phones that support the Web Share API, **Share** opens the system share sheet. On browsers without it, the page copies the link to the clipboard and shows a short message. If copying fails, check the clipboard permission for the site. The fullscreen player has a share button too.

### Why do Play next, Add to queue, and other track options only show a notice?

That is intentional. The `•••` menu behind each track duration is a preview of Speciely options. Sampler is only a static album template, so **Play next**, **Add to queue**, **Add to playlist**, **Save to your library**, **Go to artist**, **Go to album**, **Share**, and **Show credits** do not change playback here. Each entry opens a popup that explains these options only exist in the real Speciely.

### Swipe gestures

- Swipe up on the track info in the bottom player bar to open the fullscreen player.
- Swipe left or right on the player bar, or on the artwork or track text in the fullscreen player, to go to the next or previous track.
- Swipe down on the fullscreen artwork or track text to close the player.

Every gesture has a button alternative (chevron, previous, next, close). Gestures only react to touch and pen input; mouse clicks work as before.

### Can visitors install the page as an app?

The page includes `src/manifest.webmanifest` and app icons. On phones, visitors can use **Add to Home Screen** to get a standalone icon that opens the album page. To change the app name, colours, or icons, edit `manifest.webmanifest` and replace the PNG files in `src/assets/img/`. The manifest name is static and is not read from `album.yml`.

### Can I turn off the animations?

The page follows the system setting **Reduce motion**. When it is on, the page and fullscreen animations are off and the fullscreen player opens and closes without delay. On Windows, macOS, iOS, and Android this setting is in the accessibility options.

### The album description is cut off with "More…"

When `description` in `album.yml` is longer than three lines, the page shows the first three lines and a **More…** button. Visitors can click it to read the full text. Shorten the description if you do not want the button.

### Where does the track duration come from?

The page reads each track's duration from the audio file automatically and shows it in the track list and in the album header total. The optional `duration` field in a track YAML file is only an override for the time before the metadata has loaded.

### Can I show more than one album on one page?

The template is focused on one album per site. Use one repository (or one copy of `src/`) per album. If you need multiple albums in one site, open an issue describing your use case.

### Can I link to Spotify, Apple Music, or my website?

Yes. Add entries under `links` in `album.yml`:

```yaml
links:
  - label: "Website"
    url: "https://example.com"
```

The buttons appear next to the play button.

### Can I remove the "Sampler" name and logo?

Yes. The template is MIT licensed. Edit the top bar in `src/index.html` and replace `src/favicon.svg`. Keep the license file and copyright notice in `LICENSE` for the template code.

### A font, icon, or script does not load from another site

The template's CSS, JavaScript, icons, and images are served from your own site. The only third-party request at runtime is the YAML parser script (js-yaml 4.1.0 from jsDelivr, with unpkg as fallback) described in [`src/README.md`](src/README.md#yaml-parser-and-self-hosting). If that request is blocked, the page shows a "Could not load the album" card. Check your connection or self-host the parser. External requests can also come from `https://` links or media URLs that you configure yourself in YAML; if one of those fails, check the URL.

### Where do I report a security problem?

Privately, through GitHub's vulnerability reporting. See [`SECURITY.md`](SECURITY.md). Do not open a public issue for security problems.

## Contact

- Bug reports and feature requests: <https://github.com/speciely/sampler/issues>
- Security: [`SECURITY.md`](SECURITY.md)
- Community behavior: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- Organization: [github.com/speciely](https://github.com/speciely)
