# hive-intelligence PR #36: move the Hive MCP servers to protocol 2026-07-28

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/36
- **Published:** 2026-12-17 (merged, UTC)
- **Type:** github

## Summary

A merged feature in the public hive-intelligence repository. The Hive MCP servers now speak version 2026-07-28 of the Model Context Protocol, and clients on the 2025 version keep working. A reviewer whose client can show forms now confirms a decision inside the request, and a declined decision records nothing. A decision the store refuses returns the same plain reply as before, and refusals from the ingest tools, such as a relative path, reach the caller with their words.
