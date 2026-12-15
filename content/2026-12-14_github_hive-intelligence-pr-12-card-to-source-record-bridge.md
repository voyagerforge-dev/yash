# hive-intelligence PR #12: bridge cards to source records and upgrade get_record

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/12
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-serve): bridge cards to source records and upgrade get_record". When source records are configured, get_card now appends a short notice that lists the source records a card cites, with their size, table count, top sections and technical anchors. If building that notice fails, the card text still returns. get_record gains an auto mode that returns a whole document inline when its body is 16 KB or less, an outline mode, a full mode, multi-section fetch, and compact Markdown tables. hive-ingest now stores each record's text size and anchors when it extracts the record.
