# hive-intelligence PR #3: export a corpus as linked notes with hive cards export-notes

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/3
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

The pull request adds hive cards export-notes, a command that uses no model. It writes approved shared cards as plain notes with double-bracket links, grouped by taxonomy area, with an index file. Client cards, database objects and unapproved cards are left out, and a link to one of them is counted rather than written. The command refuses a missing or empty path and names the link it cannot follow.
