# hive-intelligence PR #7: add a search index that hive serve reads

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/7
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

hive index build writes one SQLite file over cards, database objects and records, with no vectors or embeddings. When the index path is set, hive serve reads it read-only and returns the same results, client scoping and refusals. A changed file, a damaged index or an index built by other engine code falls back to the folders, and the log says why. On a synthetic corpus of 20,500 cards, 100,000 database objects and 800 record versions, the first card search fell from 33.8 s to 3.3 s, and peak memory from 1266 MB to 265 MB.
