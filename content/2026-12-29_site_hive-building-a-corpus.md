# Hive Intelligence: building a corpus from seed and grow runs

- **Source:** https://hive.voyagerforge.dev/docs/guides/building-a-corpus/
- **Published:** 2026-12-29 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The building-a-corpus guide describes a seed run, which builds a first corpus batch from raw files, and a grow run, which adds new source folders. A grow run reuses earlier published decisions by content fingerprint and keeps model calls inside card drafting. The scan records every file, excludes credential files and masks secrets in extracted text. Database schemas and API specifications become cards deterministically, with no model call, under the product's db folder and outside the main concept index. Corrections and superseded cards stay in git for history, and a citation check flags any card whose cited source record has changed.
