# hive-intelligence PR #17: keep replaced and retired shared cards in the export

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/17
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

Hive App's export now keeps replaced and retired shared cards, each with its status, so they stay valid and traceable outside the app. A server that reads the export answers a direct request for such a card with its text and the card to read instead, while search still leaves it out. hive corpus check accepts the retired status for shared cards and project notes. Before the change, the check gave three status errors for three retired cards. The pull request says to upgrade hive serve before Hive App, or with it, because release 0.14.0 and earlier return every shared concept in search.
