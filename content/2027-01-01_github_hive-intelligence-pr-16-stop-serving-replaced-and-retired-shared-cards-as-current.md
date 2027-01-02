# hive-intelligence PR #16: stop serving replaced and retired shared cards as current

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/16
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

hive serve returned shared cards that had been replaced or retired beside the current ones, so an assistant could answer from outdated knowledge. On an invented corpus, search returned six replaced or retired shared cards beside four live ones. Now search, the card listing and link resolution leave out replaced and retired cards. Reading one by its ID gives its text, then names the current card to read, or says that there is none.
