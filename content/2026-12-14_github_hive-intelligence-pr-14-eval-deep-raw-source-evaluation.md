# hive-intelligence PR #14: add eval-deep multi-turn raw-source evaluation command

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/14
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-serve): add eval-deep multi-turn raw-source evaluation command". It adds a corpus-agnostic command, `hiveserve eval-deep`, that runs multi-turn assistant conversations over the live retrieval tools. It grades each answer against the raw source records, not only against the cards. The command is not on the serving path. It enforces strict client isolation, a hard USD spend cap, a per-turn tool-call cap and path checks on source references. It writes a results file, a summary file and a Markdown scorecard that lists the gaps between cards and raw sources. A guide to evaluating a corpus comes with it.
