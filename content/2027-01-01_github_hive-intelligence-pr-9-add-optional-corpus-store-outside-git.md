# hive-intelligence PR #9: add an optional corpus store outside Git

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/9
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

An optional CORPUS_STORE_DIR folder outside Git now receives the data the ingest, database and API-spec generators produce, such as records and run logs. hive store builds, verifies, compares and restores dated snapshots, with a SHA-256 hash for each file. hive index build can combine reviewed cards with a snapshot for hive serve. A corpus kept in Git works as before, and merging the change installs nothing until a later release ships it.
