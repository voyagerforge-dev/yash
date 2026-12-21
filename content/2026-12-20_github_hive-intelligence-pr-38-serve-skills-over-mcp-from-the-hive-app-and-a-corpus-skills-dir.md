# hive-intelligence PR #38: serve Skills over MCP from the Hive App and a corpus SKILLS_DIR

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/38
- **Published:** 2026-12-20 (merged, UTC)
- **Type:** github

## Summary

A merged feature in the public hive-intelligence repository. Both Hive MCP servers now support the MCP Skills extension so assistants that support Skills load playbooks on demand instead of receiving full procedures upfront. The Hive App serves its contribute and review skills over MCP while still sending short instructions that keep card types, front matter and every filing and review rule for assistants without Skills support. hive-serve adds an optional SKILLS_DIR setting to serve a corpus's own skills folder, leaving the feature off when unset and refusing to start if the folder is missing, invalid or unreadable. Paths outside a skill, dotfiles, symlinks, oversized skills and non-UTF-8 files are refused rather than skipped.
