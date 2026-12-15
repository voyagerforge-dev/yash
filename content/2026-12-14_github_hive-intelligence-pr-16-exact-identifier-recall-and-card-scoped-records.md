# hive-intelligence PR #16: add exact-identifier recall and card-scoped find_records

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/16
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-serve): add exact-identifier recall and card-scoped find_records". It adds a deterministic exact-identifier index shared by hive-gen and hive-serve. A search for an exact technical token goes straight to the concept cards that own it, alongside the BM25F scoring. It also adds find_records with a card_id argument. That search covers only the source records the opened card cites, keeps client isolation strict, and fails closed when the card is missing or out of scope. Table rows are now indexed in full, and the per-call file check is debounced by a five-second time-to-live.
