# hive-intelligence PR #17: wire retrieval, prompt caching, tool schemas and pricing in deep_eval

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/17
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "fix(hive-serve): wire Pillar 3 retrieval, prompt caching, tool schemas, and pricing in deep_eval". It fixes four defects in the evaluation command before release. The evaluation's retrieval tools now use the same record and card lookups as the MCP app, and their descriptions match it. The Anthropic client now sets ephemeral prompt caching on the system prompt, the last tool definition and the latest user turn, so long multi-turn runs do not pay again for uncached history. Default prices for the two 5-series Claude models are updated, and cached reads are billed at a fraction of the input price. The default answer length rises from 4096 to 8192 tokens, so dense answers are not cut off mid-sentence.
