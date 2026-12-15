# hive-intelligence PR #15: enforce source fan-in cap with hub-and-child split plans

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/15
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-ingest): enforce source fan-in cap with hub-and-child split plans". Placement now applies a default soft cap of six substantive source documents per concept card. Documents under 400 bytes count as stubs and are ignored. When a card goes over the cap, hive-ingest writes a deterministic hub-and-child split plan. The default splitter works in memory with TF-IDF vectors and recursive Ward bisection, and no embeddings are written to disk. hive-gen's citation lint also warns when a concept card cites more than eight substantive source documents. Warnings do not change the exit code.
