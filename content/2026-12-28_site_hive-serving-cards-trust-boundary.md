# Hive Intelligence: serving cards and the trust boundary

- **Source:** https://hive.voyagerforge.dev/docs/guides/serving-cards/
- **Published:** 2026-12-28 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The serving guide says hive-serve makes no model calls by default and holds no Git write credential. It does not authenticate callers itself. It trusts an identity header without verifying it, so a proxy must terminate TLS and set that header. Client scoping filters retrieval and is not access control, so confidential client material stays out of the shared concepts folder. The guide also says the Postgres work ledger is not in Git and needs its own backups.
