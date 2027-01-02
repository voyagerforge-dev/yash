# Hive Intelligence: deprecated packages, old distribution names and the move to one package

- **Source:** https://hive.voyagerforge.dev/docs/deprecated/
- **Published:** 2027-01-02 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The page covers the old vf-hive-* distribution names, jobs Hive no longer does, and the deprecated model stages of hive-gen, and says not to use any of them for new corpora or deployments. Releases up to 0.12.0 shipped one distribution per job. Later releases ship one vf-hive distribution with one hive command, and each old name gets one last release that depends on vf-hive and keeps its old imports and commands working. hive-author and hive-zendesk are retired, and 0.12.0 is the last release that runs them. hive-prep stays deprecated until hive-ingest converts legacy .doc, .xls and .ppt files directly and has a route for scripted runs.
