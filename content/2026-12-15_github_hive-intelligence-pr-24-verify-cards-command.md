# hive-intelligence PR #24: add verify-cards command and verify_cards MCP tool

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/24
- **Published:** 2026-12-15 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. It adds a read-only card verifier to hive-ingest, as a CLI command and as an MCP tool. Its exact-identifier gate blocks a card that names a concrete technical identifier which its cited source records do not contain. An optional NLI audit blocks high-confidence contradictions between a card and its sources, and warns when a caveat from the source is dropped. In automatic mode the local model reads only cached weights, so the check stays offline.
