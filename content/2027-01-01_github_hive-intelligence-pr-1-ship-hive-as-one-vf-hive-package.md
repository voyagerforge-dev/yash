# hive-intelligence PR #1: ship Hive as one vf-hive package with one hive command

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/1
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

The pull request replaces Hive's separate packages with one installable package, vf-hive, and one hive command that runs the server, app, ingest, index and card tools. Before it, Hive was nine distributions with nine lockfiles, and the search server's lockfile held cryptography 49.0.0. It retires hive-author and hive-zendesk, keeps hive-prep and the reader image, and gives each old package name one last release that keeps its imports and commands working. A search server now installs no document parser and no S3 library.
