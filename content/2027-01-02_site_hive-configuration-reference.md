# Hive Intelligence: configuration reference, its variables and defaults

- **Source:** https://hive.voyagerforge.dev/docs/reference/configuration/
- **Published:** 2027-01-02 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The configuration page says jobs read their settings from the environment or a local .env file, and each job's own config file is authoritative. hive serve refuses to start when CONCEPTS_DIR is unset or is not a directory, because a relative default once served arbitrary Markdown files. The full tool profile needs LEDGER_DSN and exposes 18 tools, while the retrieval profile exposes 8 read-only tools and needs no database. The optional semantic layer is off when its key is empty. Its relevance, sufficiency and confidence floors default to 0.5, 0.5 and 0.6, which the page calls calibratable placeholders, and a non-default model ID must also be listed as calibrated.
