# hive-intelligence PR #32: prune db walk and warm indexes at startup

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/32
- **Published:** 2026-12-17 (merged, UTC)
- **Type:** github

## Summary

A merged performance fix in the public hive-intelligence repository. The concept index no longer reads database cards that it would then skip, which speeds up its first build on a corpus with a large database tier. When hive-serve starts, it now builds the concept index and the shared record manifests in the background, so the first search after a restart does not pay that cost. A failed background build is logged and does not stop startup or the health check. Client-scoped record manifests are still built on first use.
