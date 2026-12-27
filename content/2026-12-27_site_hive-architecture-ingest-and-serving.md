# Hive Architecture: Ingest, Records and the Serving Path

- **Source:** https://hive.voyagerforge.dev/docs/concepts/architecture/
- **Published:** 2026-12-27 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The architecture page says hive-ingest runs beside the source files and builds checked, secret-masked records and placement proposals. An assistant drafts cards through the Hive App connector, and reviewers approve them before they enter git. The ingest escalation ladder climbs from deterministic code to the optional Jev layer, then to the assistant session, and finally to a person queue. Credential files are excluded before any handler sees them, and every masking removal is logged. hive-ingest writes no concept card; its only corpus write is the API dbobject cards from hive-apispec.
