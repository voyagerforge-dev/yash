# hive-intelligence PR #22: add specialist local ML layer for text embed and NLI verify

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/22
- **Published:** 2026-12-15 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository, for the 0.11.0 work on a local ML layer. The hive-reader service gains two lazy, GPU-managed text endpoints: one that embeds text with a small English embedding model, and one that scores entailment with an NLI model. hive-ingest calls them through its reader client, and it can run the same kinds of model on CPU through an optional ONNX extra. The plan-splits command gets an embedder option that falls back to TF-IDF, and it writes no embeddings to disk. The pull request adds tests for the endpoints, the GPU arbiter and the client.
