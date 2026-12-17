# hive-intelligence PR #27: clip oversized reader text and warn on hybrid-card contradictions

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/27
- **Published:** 2026-12-16 (merged, UTC)
- **Type:** github

## Summary

A merged fix in the public hive-intelligence repository. Its intent is that one oversized cited source cannot abort a verify-cards run. Text sent for verification is now cut to a 32,000-character limit before it goes out, so a long source no longer stops the whole run. A three-way contradiction on a card that cites both record and non-record sources is now a warning, with a note on how many cited sources were not verified. A card that cites only records still blocks on the same contradiction. The pull request says no new version was published.
