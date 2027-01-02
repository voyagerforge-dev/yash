# hive-intelligence PR #12: stop naming where one operator keeps the Jev key

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/12
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

When no Jev key is set, hive ingest stops and explains how to supply one. That message, its reference page and two tests named a private key location. The pull request replaces it with a placeholder. Afterwards, a search of the tracked files and of both built wheels finds no match for the location. Only terminal text, one documentation page's wording and tests changed.
