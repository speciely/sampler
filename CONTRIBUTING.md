# Contributing to Speciely Sampler

Thanks for your interest in improving Sampler. Bug reports, documentation fixes, design tweaks, and template features are all welcome.

## Ways to contribute

- **Report a bug:** open an issue with what you expected, what happened, your browser and device, and the exact error message or steps to reproduce.
- **Suggest a feature:** open an issue that describes the problem for template users first, then the idea. Keep in mind that Sampler is intentionally small, static, and config-driven.
- **Improve documentation:** clearer steps in `README.md`, `src/README.md`, or `SUPPORT.md` are valuable contributions.
- **Send code or design changes:** open a pull request from a feature branch. Do not push to `main`; it is protected.

## Development setup

There is **no build step, no package installation, and no test framework**.

Requirements:

- Git
- A modern browser
- Python 3 (`python3 -m http.server`) **or** Node.js (`npx serve`) for a local web server
- Optional: Node.js for syntax checks (`for f in src/assets/js/*.js; do node --check "$f"; done`)

Run the site locally:

```bash
git clone https://github.com/speciely/sampler.git
cd sampler
python3 -m http.server 8000 --directory src
# Open http://localhost:8000
```

You must serve the site over HTTP. Opening `src/index.html` via `file://` fails because the YAML files are loaded with `fetch`.

## Project conventions

- **Static first:** plain HTML, CSS, and JavaScript. No frameworks, bundlers, package dependencies, or new CDNs. The only third-party runtime script is js-yaml 4.1.0, loaded by `config.js` from a pinned jsDelivr URL (fallback unpkg) with a SHA-384 integrity hash. If you change its version, update all URLs, hashes, and docs, and keep the self-host escape hatch.
- **`src/` is the web root:** keep every site asset inside `src/` and reference it with relative paths so the site works under `https://<user>.github.io/<repo>/`.
- **Content stays in YAML:** album and track data belong in `src/content/`. People should never need to edit HTML, CSS, or JS to publish music. If a feature needs new config, update `src/assets/js/config.js` and both READMEs.
- **Mobile-first CSS:** write base styles for small screens and add desktop adjustments in the existing `@media (min-width: ...)` blocks. Use the design tokens in `:root` at the top of `src/assets/css/style.css`.
- **Icons:** use Lucide shapes as inline SVG with `currentColor`. Do not add icon fonts or external icon scripts.
- **Accessibility:** keep visible `:focus-visible` outlines, `aria-label` on icon-only buttons, button semantics for track rows, and `prefers-reduced-motion` support. Test keyboard use.
- **Safe rendering:** YAML values are inserted with `textContent`, never `innerHTML`. Links must be `http://`, `https://`, or `mailto:`; `accent` must be a hex colour. Keep these checks when you touch the loader.
- **Small, focused changes:** one topic per pull request. Avoid unrelated reformatting.
- **Media:** keep demo files small and make sure you have the rights to anything you add. Do not add real copyrighted music or artwork.

## Branch naming

Branch from the latest `main`:

- `feat/<short-description>` for new functionality
- `fix/<short-description>` for bug fixes
- `docs/<short-description>` for documentation only
- `chore/<short-description>` for maintenance, assets, or tooling notes

Examples: `feat/accent-colour-options`, `fix/mobile-player-padding`, `docs/yaml-tips`.

## Commit messages

Use short, imperative summaries in the [Conventional Commits](https://www.conventionalcommits.org/) style:

```text
feat: add optional link buttons to the album header
fix: keep the player title in sync after skipping tracks
docs: explain how to preview the site locally
chore: compress the demo cover image
```

Add a body when the reason for the change is not obvious from the summary.

## Testing requirements

Every pull request should include a short manual test note (the PR template has a checklist). Before you open a PR:

1. Run `for f in src/assets/js/*.js; do node --check "$f"; done` if JavaScript changed.
2. Serve `src/` over HTTP and check the page in a browser with the demo album.
3. For player changes: test play/pause from the hero button, player button, and track rows; previous/next and wrap-around; seek; volume and mute; and the end of the last track.
4. For layout changes: check a phone width around 360 px and a desktop width around 1280 px, in portrait and landscape where relevant.
5. For loader or schema changes: test an edited YAML file, a missing cover, and an invalid YAML file (the error card must name the file and, for syntax errors, the line).
6. Confirm the browser console has no errors and no unexpected network failures.
7. Confirm `git status` contains only intended files.

If you cannot run a check, say so in the pull request.

## Pull request process

1. Open an issue first for larger features or behaviour changes, so the approach can be agreed on.
2. Create a feature branch from `main` and push your commits there.
3. Open a pull request against `main` and fill in `.github/PULL_REQUEST_TEMPLATE.md`.
4. Link related issues (for example `Closes #12`).
5. Add screenshots or a short screen recording for visual changes, showing mobile and desktop widths.
6. A maintainer reviews the pull request. Address review comments with new commits on the same branch.
7. Pull requests are merged by a maintainer once the checklist is satisfied. Squash merging is allowed; write a clear PR title because it can become the commit message.

## Code review

Reviewers look for:

- Correctness in the browser, including mobile widths and keyboard use
- No direct writes to `main` and no unrelated changes
- Config-driven content handling and clear error messages
- Safe DOM updates (no untrusted HTML injection)
- Consistent styling with the existing tokens and components
- Updated documentation and `CHANGELOG.md` (`Unreleased`) for user-facing changes
- No new dependencies without prior agreement

Review is a discussion. Ask questions when something is unclear.

## Documentation to update

| Change | Files |
| --- | --- |
| New or changed YAML field, default, or path | `src/README.md`, `README.md`, `AGENTS.md` |
| New user-visible feature or fix | `CHANGELOG.md` under `## [Unreleased]`, `README.md` features if notable |
| Contributor workflow or conventions | `CONTRIBUTING.md`, `AGENTS.md` |
| Third-party code or assets | `AUTHORS.md`; include license text for self-hosted third-party code |

## Community standards

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Please report security issues privately as described in [SECURITY.md](SECURITY.md), not in public issues. Questions about using the template belong in [SUPPORT.md](SUPPORT.md) or the issue tracker.
