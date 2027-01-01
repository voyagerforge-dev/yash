# Hive Intelligence: hive-serve reference, its tools and limits

- **Source:** https://hive.voyagerforge.dev/docs/reference/hive-serve/
- **Published:** 2027-01-01 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The hive-serve reference page describes a deterministic server for OKF cards, exact source records, database objects, visual assets and an optional Postgres work ledger, offered over REST and MCP. The REST door has six routes and serves shared concepts only, and the full tool profile registers 18 MCP tools and requires Postgres. The resolver bundles at most 8 cards and 40,000 characters, and card search uses weighted BM25F ranking with zero model calls. Bulk table records above 10,000 rows are indexed by their summary only, and a whole-document read inlines a body up to 16 KB. The semantic layer stays off unless a key is set, and an empty model reply counts as a missing measurement that makes the evaluation harnesses exit with status 1.
