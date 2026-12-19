# hive-intelligence PR #30: keep bulk table records summary-only in search

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/30
- **Published:** 2026-12-17 (merged, UTC)
- **Type:** github

## Summary

A merged fix in the public hive-intelligence repository. Its aim is that a search never loads every row of a large spreadsheet table, so one tool call cannot freeze the server. Tables above 10,000 rows now appear in search only as a summary: sheet names, headers, row count and source files. Smaller tables keep full row-level search and record lookup. Tool calls now run off the main server thread, so one slow call does not hold up the others.
