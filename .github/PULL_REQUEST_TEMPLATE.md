## Changes made

<!-- What does this pull request change, and why? -->

## Related issues

<!-- e.g. Closes #12. Remove this section if not applicable. -->

## Testing performed

<!-- Say how you checked the change. For UI changes, list browsers and widths. -->

- [ ] Served `src/` over HTTP and opened the page locally
- [ ] Checked a mobile width (~360 px) and a desktop width (~1280 px)
- [ ] Played, paused, skipped, and sought a track (if the player changed)
- [ ] Tested an edited YAML config and an invalid YAML error case (if the loader or schema changed)
- [ ] `for f in src/assets/js/*.js; do node --check "$f"; done` passes (if JavaScript changed)
- [ ] No console errors

## Checklist for reviewers

- [ ] The pull request comes from a feature branch and does not write directly to `main`
- [ ] Changes are focused and match the existing mobile-first, Spotify-flat style
- [ ] Icons use Lucide inline SVG; no framework, bundler, CDN, or new dependency was added without agreement
- [ ] Album and track data stay config-driven in `src/content/`
- [ ] YAML values are rendered safely (no untrusted `innerHTML`)
- [ ] Documentation is updated (`README.md`, `src/README.md`, `AGENTS.md` for config or workflow changes)
- [ ] `CHANGELOG.md` mentions user-facing changes under `Unreleased`
- [ ] No secrets, personal data, or unlicensed media are included
