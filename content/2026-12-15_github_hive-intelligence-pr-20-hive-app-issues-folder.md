# hive-intelligence PR #20: publish client issue cards under plural issues folder

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/20
- **Published:** 2026-12-15 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "fix(hive-app): publish client issue cards under plural issues folder". Approved issue cards published by hive-app now land under the issues folder that hive-serve indexes, not the singular issue folder. Memory cards keep their own folder, and any other card type now raises an error instead of writing to a guessed path. Regression tests check the publication path and that hive-serve indexes the published card. Cards already published under the old folder keep their stored path.
