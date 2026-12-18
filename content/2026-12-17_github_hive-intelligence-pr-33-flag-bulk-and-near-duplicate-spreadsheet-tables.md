# hive-intelligence PR #33: flag bulk and near-duplicate spreadsheet tables

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/33
- **Published:** 2026-12-17 (merged, UTC)
- **Type:** github

## Summary

A merged feature in the public hive-intelligence repository. Ingest now flags a spreadsheet table above 10,000 rows as bulk, and it lists near-duplicate pairs of table or mapping records. A pair counts as near-duplicate when the sheet headers match, the row counts differ by at most one row or 1%, and the content sketches overlap by at least 95%. The guard only reports: it drops no row or record, and no flag blocks extraction, placement or coverage. The sketches are cached, so later summaries reuse them instead of rereading every row.
