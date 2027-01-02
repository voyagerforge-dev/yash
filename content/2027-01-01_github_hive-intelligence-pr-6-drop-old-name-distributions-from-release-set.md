# hive-intelligence PR #6: drop the old-name distributions from the release set

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/6
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

The old vf-hive-* names had stopped releasing but stayed in the release set, the build and the release workflow. Before the change, every release built and checked ten distributions, eight of them under old names. After it, every release builds and checks two distributions, vf-hive and vf-hive-prep, and the release workflow lists exactly those two. Only release tooling, the release docs and one lint fix changed, and no screen a person uses changed.
