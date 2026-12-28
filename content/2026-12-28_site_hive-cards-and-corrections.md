# Hive Intelligence: the OKF card format, card types and corrections

- **Source:** https://hive.voyagerforge.dev/docs/concepts/cards/
- **Published:** 2026-12-28 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The cards page says a card is a Markdown file with YAML frontmatter. Any editor or search script can read a corpus without a running server. A card's ID comes from its file path, so renaming a file breaks its links loudly. The format has five card types: concept, correction, dbobject, memory and issue. A correction overlays an outdated card only once it is approved, and the original card is never overwritten, which keeps the Git history of the change.
