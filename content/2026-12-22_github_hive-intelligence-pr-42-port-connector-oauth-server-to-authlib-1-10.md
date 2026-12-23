# hive-intelligence PR #42: port connector OAuth server to Authlib 1.10

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/42
- **Published:** 2026-12-22 (merged, UTC)
- **Type:** github

## Summary

A merged change in the public hive-intelligence repository. The Hive App's connector moves to Authlib 1.10, and the app's upper limit for Authlib rises from below 1.10 to below 2, which lifts the cap that PR 41 had set. Authorization requests that use the plain PKCE method still fail at once with an HTTP 400 JSON error. The connector's invisible callback redirect changes from HTTP 302 to 303 See Other, following RFC 9700. People using the Hive App see no change in the web interface.
