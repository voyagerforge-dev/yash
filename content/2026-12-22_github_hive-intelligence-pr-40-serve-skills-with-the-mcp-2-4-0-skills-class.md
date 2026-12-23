# hive-intelligence PR #40: serve Skills with the mcp 2.4.0 Skills class

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/40
- **Published:** 2026-12-22 (merged, UTC)
- **Type:** github

## Summary

A merged refactor in the public hive-intelligence repository. Both Hive MCP servers now serve skills through the mcp library's own Skills class, which replaces two copies of the same skills code. Assistants receive the same skills as before and can now also list a skill's folders. Skill listings tell clients to check again at once instead of caching for five minutes, and an unquoted date in a skill's header is served as text. A SKILLS_DIR that holds a symbolic link, an unreadable file, a skill over 512 files or 16 MiB, or a blank description now refuses to start, with a message that names SKILLS_DIR.
