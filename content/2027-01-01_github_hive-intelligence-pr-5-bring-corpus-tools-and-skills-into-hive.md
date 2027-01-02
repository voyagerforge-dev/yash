# hive-intelligence PR #5: bring the corpus tools and skills into Hive

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/5
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

Corpus repositories each kept their own copy of the card lint, reference check, version guard, installer and assistant skills, and the copies had drifted apart. The pull request moves them into Hive. hive corpus checks a corpus, pins and installs Hive, and writes four assistant skills. A corpus states its folders, rules and skill choices as data, and a mistyped key is refused. Against the old scripts, the new checks match on 154 of 158 compared cases and refuse the other 4 more strictly.
