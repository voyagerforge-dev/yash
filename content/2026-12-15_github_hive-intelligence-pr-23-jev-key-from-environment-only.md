# hive-intelligence PR #23: read the Jev key only from HIVE_INGEST_TYPESAFE_API_KEY

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/23
- **Published:** 2026-12-15 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "fix(hive-ingest): read the Jev key only from HIVE_INGEST_TYPESAFE_API_KEY". hive-ingest now reads its Jev API key only from that environment variable. The fallback to a password-manager entry is removed, because that entry never existed and the fallback could never succeed. With the variable unset, the run stops at once and names the command that sets it for one run. The key is never printed, and errors that echo it show a placeholder instead.
