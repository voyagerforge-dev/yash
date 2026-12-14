# Hive Intelligence: Hive App Connector, Ingest and Next-Release Deprecations

- **Source:** https://hive.voyagerforge.dev
- **Published:** 2026-12-14 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The Hive home page now names the Hive App connector as shipped at 0.9.0. It is the write route: assistants and reviewers file drafts and approve changes through it, and it opens pull requests that a person merges. The page says the connector works through OAuth or a proxy. The 0.9.0 release includes `vf-hive-app`, a web interface and MCP write connector. The page says the next release deprecates `vf-hive-author`, the legacy issue-filing MCP door, and `vf-hive-zendesk`, the legacy closed-ticket importer. Assistant-filed notes through Hive App replace the second one. The model stages of `vf-hive-gen` (taxonomy, assign and distill) are deprecated in the same release. Two packages are coming after 0.9.0 and are not on PyPI yet. `vf-hive-ingest` gives local MCP ingest tools that scan every file into a ledger, exclude credentials, mask secrets, build document, spreadsheet and diagram records, map corpus gaps and propose placements. `vf-hive-apispec` turns OpenAPI, JSON Schema, XSD, WSDL and Postman specs into API records, with no model. Serving still calls no model by default.

## In his words (short phrases)

- "Produced with review. Served without a model by default."
- "Reviewers approve, PR merged by a person."
- "Upcoming deprecations."
- "Coming after 0.9.0 (not on PyPI yet)."
