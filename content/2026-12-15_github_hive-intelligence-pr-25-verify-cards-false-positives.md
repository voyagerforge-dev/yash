# hive-intelligence PR #25: reduce verify-cards false positives

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/25
- **Published:** 2026-12-15 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. It cuts false alarms from the verify-cards command before 0.11.0. A card that mixes record citations with other sources now gets a warning instead of a block. Identifiers that a PDF table wraps mid-word, lowercase identifiers with spaced underscores, and REST paths with a leading component now match their sources. Template placeholders, plain capitalised words and raw table dumps no longer count as findings. The same change repairs spaced-underscore identifiers in hive-gen.
