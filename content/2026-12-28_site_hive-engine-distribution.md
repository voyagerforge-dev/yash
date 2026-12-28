# Hive Intelligence: how the engine is distributed and released

- **Source:** https://hive.voyagerforge.dev/docs/architecture/engine-distribution/
- **Published:** 2026-12-28 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The engine distribution page says nine Python packages ship together from one repository at one version. Consumers pin that version from PyPI, so deployment builds need no source-access credential. Publication uses PyPI Trusted Publishing with wheels only and no API tokens, and a release starts only when a version tag is pushed. The repository keeps no changelog file and no GitHub Releases, so each release's notes live in its annotated tag message.
