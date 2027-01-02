# hive-intelligence PR #15: add a Requests page that builds API request text

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/15
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

Hive App gains a Requests page where a signed-in project member picks a recipe, fills in its values, chooses an environment and copies the exact request text. The page uses the same code as the connector's request tool, so the same input gives the same output. A built request can be saved as curl commands or as Postman files. The page sends nothing, refuses stored secrets, marks production and shows only the member's own projects.
