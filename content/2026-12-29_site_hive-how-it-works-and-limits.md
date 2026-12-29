# Hive Intelligence: how Hive works, its two stores and its stated limits

- **Source:** https://hive.voyagerforge.dev/docs/concepts/how-hive-works/
- **Published:** 2026-12-29 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The how-hive-works page says Hive has three stages: deterministic extraction into exact records, human-reviewed card authoring through Hive App, and deterministic serving over REST and MCP. The Git corpus holds knowledge, while a Postgres ledger holds objectives, entries and personal memories, which reach shared knowledge only after promotion and review. The read door serves shared cards and holds no Git write credential, and Hive App is the only supported write route. The page lists its limits: default search is lexical (BM25F with exact-ID matching), client isolation is retrieval scope rather than access control, and the health check reports process liveness only.
