# hive-intelligence PR #18: keep search working when a card's header cannot be read

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/18
- **Published:** 2027-01-02 (merged, UTC)
- **Type:** github

## Summary

One card with a mistake in its YAML header, such as an unquoted colon in the title, made every search of hive serve fail, and nothing named the card. Now search, listing and resolve leave out a card they cannot read and answer with the others. The server log names the card and the reason. GET /healthz stays at status 200 and names unreadable cards, and GET /card answers with the card's text or with 404. Before the change, 1294 of 6000 GET /card requests during a file swap gave status 200 with the not-found text.
