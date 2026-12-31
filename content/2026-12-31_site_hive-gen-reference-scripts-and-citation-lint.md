# Hive Intelligence: hive-gen reference, its scripts and citation lint

- **Source:** https://hive.voyagerforge.dev/docs/reference/hive-gen/
- **Published:** 2026-12-31 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The hive-gen reference page lists ten active console scripts in the vf-hive-gen wheel. Seven run deterministically with no model, while facet-pass and two judge scripts are opt-in and call a model. The memory-conflict scorer is fail-safe: an unanswered request scores 1.0. Every script refuses an unset, empty or missing corpus directory before it writes anything. The citation lint fails on a cited record that does not exist, and it warns when one concept card cites more than eight substantive documents.
