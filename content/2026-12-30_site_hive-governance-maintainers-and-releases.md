# Hive Intelligence: governance, maintainer limits and release rules

- **Source:** https://hive.voyagerforge.dev/docs/project/governance/
- **Published:** 2026-12-30 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The governance page says a small team at VoyagerForge maintains Hive, and that the same people review pull requests, cut releases and answer security mail. A maintainer must not merge a pull request that is not green on CI, unless the change repairs CI itself. A maintainer must not publish a release whose wheels were not built, installed and smoke-run from the artifact. Releases are irreversible once pushed, because PyPI does not allow a version to be uploaded again, so the release owner audits the wheels before tagging. Disagreements are settled on the pull request thread, and a proposal without consensus stays an open question rather than merging by whoever is fastest.
