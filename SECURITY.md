# Security Policy

Speciely Sampler is a static website template. It has no backend, no database, no user accounts, no cookies, and no analytics. It loads YAML configs and media files from the same static site and plays audio in the browser. That keeps the attack surface small, but we still take reports seriously.

## Supported versions

| Version | Supported |
| --- | --- |
| `main` branch (latest) | Yes |
| `0.1.x` | Yes |
| Older versions and forks | No |

Security fixes land on `main` and in the next release. If you maintain a site built from this template, update your copy of the template files when a fix is published.

## Reporting a vulnerability

**Do not open a public issue for security problems.**

Use GitHub's private vulnerability reporting:

1. Open the repository's **Security** tab: <https://github.com/speciely/sampler/security>
2. Click **Report a vulnerability** (direct link: <https://github.com/speciely/sampler/security/advisories/new>).
3. Describe the issue with:
   - affected file(s), browser, and version or commit
   - steps to reproduce or a small proof of concept
   - impact in your own words
   - any suggested fix

If private reporting is unavailable, contact the maintainers through the organization page and ask for a private channel before sharing details.

Please include only the information needed to reproduce the issue. Never paste real secrets or personal data.

## What to expect

- We aim to acknowledge reports within **5 working days**.
- We will confirm the issue, ask follow-up questions if needed, and tell you whether we accept it.
- Fix timelines depend on severity and maintainer availability. We will keep you updated on progress.
- When the fix is ready, we publish a GitHub Security Advisory with credit, unless you prefer to stay anonymous.
- We do not operate a paid bug bounty program.

## Scope

**In scope**

- Template code in `src/`: `index.html`, `src/assets/js/*.js`, `src/assets/css/*.css`, and inline SVG assets
- The pinned js-yaml 4.1.0 script loaded from jsDelivr/unpkg and its integrity hashes in `src/assets/js/core.js` (report upstream as well if the issue is in js-yaml itself)
- Documentation files in this repository

**Out of scope**

- Content, audio, images, or YAML added by people who use the template (contact the site owner)
- GitHub Pages or other hosting infrastructure (report to the respective provider)
- Demo media files
- Issues that require a malicious site owner to attack their own visitors without crossing a privilege boundary, for example intentionally broken YAML configs
- Reports generated only by automated scanners without a reproducible impact
- Unavailability or blocking of the jsDelivr or unpkg CDNs
- Social engineering, spam, or denial-of-service against GitHub

## Security model and design choices

- The site is fully static and sends no visitor data anywhere.
- YAML values are rendered with `textContent`; album and track text cannot inject HTML.
- Optional link buttons accept only `http://`, `https://`, and `mailto:` URLs. External HTTP(S) links open with `rel="noopener noreferrer"`.
- The `accent` colour must match a hex colour pattern before it is used as a CSS variable.
- Media paths may be relative paths inside the site or `http(s)://` URLs. The template does not fetch arbitrary protocols.
- No eval or dynamically generated code is used. The only remote script is js-yaml 4.1.0 (MIT), loaded via `<script>` elements created by `config.js` from jsDelivr, with unpkg as fallback. Both scripts are pinned to the exact version, use `crossorigin="anonymous"`, and are verified by the browser with a SHA-384 Subresource Integrity hash. A failed or tampered script is not executed; the next source is tried and, if all fail, an error card is shown.
- Site owners can eliminate the CDN request entirely by self-hosting js-yaml and loading it before the other scripts; the loader detects `window.jsyaml` and skips the CDN. See `src/README.md`.

## Security update policy

- Accepted vulnerabilities are fixed on a feature branch and merged into `main` through a pull request.
- A GitHub Security Advisory and `CHANGELOG.md` entry are published when the fix ships.
- Because there is no build pipeline, users receive fixes by pulling or syncing the updated files.
- Reports about js-yaml are forwarded to the js-yaml maintainers, and the pinned version and integrity hashes in `src/assets/js/core.js` are updated when a fixed release is available.

## Hardening tips for site owners

- Never store API keys, passwords, or other secrets in this repository or in `content/`.
- Only publish audio, images, and text that you own or are allowed to distribute.
- Keep GitHub Pages on HTTPS (the default) and enable two-factor authentication on the account that controls the repository.
- Review pull requests before merging: `main` is protected for a reason.
- Keep third-party scripts to a minimum. The template only loads js-yaml from a pinned CDN; for a site with no third-party requests at runtime, self-host js-yaml as described in `src/README.md`.

## Disclosure policy

We follow coordinated disclosure. Please give us a reasonable window to fix the issue before publishing details. We will coordinate the publication date with you and credit you in the advisory if you wish. Public issues that contain vulnerability details may be edited or removed to protect users.
