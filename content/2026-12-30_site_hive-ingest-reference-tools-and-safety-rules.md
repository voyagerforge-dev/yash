# Hive Intelligence: hive-ingest reference, its tools and safety rules

- **Source:** https://hive.voyagerforge.dev/docs/reference/hive-ingest/
- **Published:** 2026-12-30 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The hive-ingest reference page says a local stdio MCP server exposes twenty tools that mirror its command line. Six operations run only from the command line, among them settle, restore and build-links. Credential files, such as private keys, certificates, .env files and password stores, are excluded at scan before any handler or model sees them. Tokens, API keys and passwords are masked in extracted records, including inside DOCX tracked changes, so masked values never reach a model. Every extracted element ends as recorded, left out or gap, and boilerplate removal keeps grey-zone passages rather than escalating to a model. An explicit local-ml embedder downloads about 130 MB of pinned ONNX weights on first run, while the auto setting uses them only if they are already cached.
