# Hive Intelligence: Hive App reference, its tools and review limits

- **Source:** https://hive.voyagerforge.dev/docs/reference/hive-app/
- **Published:** 2026-12-30 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The hive-app reference page says Hive App is the only supported write and review route for a Hive corpus. It stores drafts and approvals in Postgres, and it neither mounts a corpus nor calls a model. Its OAuth connector exposes thirteen tools: six for filing and contributing, and seven for human review. A reviewer decides a card at one level only, a batch records at most twenty-five exact cards, and a decision can be undone within a two-minute hold. Approved cards publish to a local outbox or to a GitHub pull request that a person merges, without bypassing branch protection. Its Overview page raises an alarm when the email digest has not run for 24 hours or when no encrypted backup is newer than 26 hours.
