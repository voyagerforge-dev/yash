# hive-intelligence PR #11: add reader service and deprecate hive-prep

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/11
- **Published:** 2026-12-14 (merged, UTC)
- **Type:** github

## Summary

A merged public pull request in the public hive-intelligence repository. Its title reads "feat(hive-reader): add reader service and deprecate hive-prep". It moves the standalone document-and-image reading service into the repository's tooling folder, so self-hosted ingest deployments are self-contained. The reader is a Docker-image service and stays out of the released PyPI set. The pull request also deprecates hive-prep in favour of hive-ingest, using the same deprecation pattern as hive-author and hive-zendesk. Running the hive-prep command now prints a deprecation warning that names hive-ingest.
