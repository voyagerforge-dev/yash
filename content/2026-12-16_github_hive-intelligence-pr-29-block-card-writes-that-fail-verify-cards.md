# hive-intelligence PR #29: block card writes that fail verify-cards defects

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/29
- **Published:** 2026-12-16 (merged, UTC)
- **Type:** github

## Summary

A merged feature in the public hive-intelligence repository. Before a card write is committed, the ingest tool now runs the verify-cards checks on the proposed card text. A blocking identifier or contradiction finding refuses the whole batch and returns its findings, while warnings do not block. The write and the MCP write tool take a new verifier option, with auto as the default. The pull request says corrections, and additions to cards that have no sources, are not checked. If the saved settings or the target card cannot be read, the write is refused rather than committed unchecked.
