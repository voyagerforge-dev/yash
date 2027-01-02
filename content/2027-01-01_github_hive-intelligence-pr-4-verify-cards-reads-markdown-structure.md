# hive-intelligence PR #4: read cards by their Markdown structure in verify-cards

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/4
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

The card checker now reads a card's Markdown structure rather than single lines, so code blocks, link targets, comments and cited records no longer raise false blocks. Invented identifiers are still caught, including after mismatched code fences, in underscore emphasis and in compact tables. On 16 made-up cards, the checker raised 11 false blocks and missed 7 invented identifiers before the change. After it, the same cards raise no false block and all 10 invented identifiers are blocked.
