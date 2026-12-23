# hive-intelligence PR #41: keep Authlib below 1.10 and match its declared types

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/41
- **Published:** 2026-12-22 (merged, UTC)
- **Type:** github

## Summary

A merged fix in the public hive-intelligence repository. The Hive App now requires Authlib 1.9.x, so continuous integration and new installs keep the OAuth behaviour that its tests check. Two type annotations in the connector's OAuth module now match the types that Authlib declares. Nothing a person sees in the app changes.
