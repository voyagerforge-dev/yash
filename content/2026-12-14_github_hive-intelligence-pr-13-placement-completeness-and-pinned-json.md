# hive-intelligence PR #13: add placement completeness, JSON pins, PDF identifier cleanup and near-duplicate scan

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/13
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-ingest): add placement completeness, JSON pins, PDF identifier cleanup and near-duplicate scan". It adds four deterministic guards to hive-ingest. Placement now reports how many documents and records stayed unplaced, so partial placement cannot pass as complete. A record counts as placed only when every text-holding element has a decided placement. Explicitly pinned JSON files are accepted and kept as written. The PDF cleaner normalizes spaced technical identifiers before it writes record text. A new scan step flags near-duplicate documents across the corpus, using a fast stdlib SimHash with an exact Jaccard check.
