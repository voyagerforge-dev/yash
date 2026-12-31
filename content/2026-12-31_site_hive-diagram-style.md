# Hive Intelligence: diagram style and the checks that enforce it

- **Source:** https://hive.voyagerforge.dev/docs/reference/diagram-style/
- **Published:** 2026-12-31 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The diagram style page sets one house style for every Mermaid diagram in the Hive repository. Unclassed boxes are deterministic code, amber hexagons mark a human decision, and dashed lilac boxes mark a model call. Architecture maps and diagrams with a subgraph use the classic look, and the hand-drawn look is only for simple sketches without subgraphs. Two checks run in CI: one validates headers, accessibility text, the top-to-bottom spelling and the class roles, and the other renders every diagram and fails any that errors or is wider than 1100px.
