# PROJECTS.md

Public projects, open-source repositories, releases, and public writing by Yashvardhan Padhi. Every entry cites its live public URL.

_Last updated: 2026-12-16_  
_Sync contract for Infinitary's daily refresh: Open pull requests gated by `scripts/verify-persona.mjs` to refresh ONLY public, non-archived repositories and releases under `voyagerforge-dev` (`private: false` only) and already-public URLs from the allowlist in `README.md` (`https://yash.voyagerforge.dev`, `https://karyowms.com`, `https://hive.voyagerforge.dev`, `https://loomloki.substack.com/feed`, `https://github.com/open-knowledge-format/open-knowledge-format`). Never read private repositories or local application folders, and never remove entries marked `<!-- manual-keep -->`._

## Hive Intelligence

- **Site:** https://hive.voyagerforge.dev
- **Public source:** https://github.com/voyagerforge-dev/hive-intelligence (`private: false`, Apache-2.0)
- **Format foundation:** Open Knowledge Format (OKF): https://github.com/open-knowledge-format/open-knowledge-format
- **Current public release:** `0.9.0` on PyPI (7 Python packages, Python 3.12+, 28 cited documents and 3 policies on the site)
- **Why it exists:** Built (like Karyo) to help Yash get better and faster at his day job, motivated by the OKF design principles: human- and agent-readable plain Markdown + YAML frontmatter, git-native PR/diff review, vendor-neutral portability with zero lock-in, first-class provenance/trust/freshness, and direct usability with AI subscriptions without API serving costs.
- **How it works:** Turns documentation into reviewed, cross-linked, git-versioned OKF concept cards served to AI agents over REST and MCP read doors. Retrieves and ranks cards without generating answers: zero vector index, zero embeddings, and zero model calls at serving time by default. The `hive-app` connector (`0.9.0`) is the write route: assistants and reviewers file drafts and approve changes, and it opens pull requests a person merges. `hive-ingest` (local MCP ingest with optional Jev escalation ladder; it excludes credentials and masks secrets) and `hive-apispec` (OpenAPI, JSON Schema, XSD, WSDL and Postman specs to API records, no model) are coming after `0.9.0` and are not on PyPI yet. The next release deprecates `hive-author`, `hive-zendesk` and the model stages of `hive-gen` (site, read 2026-12-14).
- **Recent public work:** Seventeen pull requests merged on hive-intelligence between 9 and 14 Dec 2026, and eight more (PRs 19 to 26) on 15 and 16 Dec, with no release tag yet. Between 9 and 11 Dec, hive-ingest gained unified reader support, local picture triage, local screenshot reading, per-kind Jev calibration, reuse of published decision records and MySQL schema workbook support, and hive-serve gained a `get_asset` tool. On 14 Dec, the reader service moved into the repository and `hive-prep` was deprecated. Cards gained a notice listing their source records, and `get_record` gained an auto mode. Ingest added a cap of six source documents per card, with split plans above it. hive-serve added exact-identifier recall, a card-scoped `find_records` and the `eval-deep` command, which grades multi-turn answers against raw source records off the serving path. On 15 Dec, the docs were rewritten as a 19-file set with a checker for broken links and deprecated tools, hive-app began publishing client issue cards under `issues/`, and hive-ingest gained a specialist local ML layer with an optional offline ONNX extra, a Jev key read only from its environment variable, and a `verify-cards` command that blocks cards naming identifiers their sources lack. A later fix on 15 Dec cut its false positives. Version bumps to `0.10.0` (15 Dec) and `0.11.0` (16 Dec) merged on main, and the 0.11.0 pull request reports no git tag yet. The site still names `0.9.0` as the current release (site, read 2026-12-16; PRs 19 to 26 from the public repository, read 2026-12-16).

## Karyo WMS
<!-- manual-keep -->

- **Site:** https://karyowms.com
- **Licence & access:** Apache-2.0 on every module; source repository is private with read access granted by request via https://karyowms.com/access/
- **Current public release:** `2.1.2`
- **What it is:** A self-hosted WMS built to get better and faster at his day job and to research, tinker, and play around with applying emerging tech to logistics software.
- **Technical shape:** Kotlin on Quarkus (Java 21), PostgreSQL, 3 containers on 1 host (1.5 GB RAM to start), desktop console + handheld/phone floor scanner app, Core + 12 Admin-switched Extended capabilities (including optional Apache-2.0 slotting engine Loci), rule-based Floor Assessment, deterministic seven-stage warehouse flow model, and opt-in MCP tools where agents propose and people approve.
- **Release 2.1.2 (site, read 2026-12-12):** Adds a Floor Assessment card on the Monitors page that names the stage under most pressure and the records behind it. It is rule-based and calls no model. An API flow model projects the floor forward before any setting changes. Outside agents reach twelve read tools, six prepare tools and three proposal tools over MCP, and every write is a proposal a person approves. The optional judgment connection ships off by default. The demo warehouse uses synthetic data. Its two images are private GHCR images pulled by digest, with CycloneDX SBOMs, zero-CVE scans and reproducibility proof; approved readers build from source until a read-only pull is proved (site, read 2026-12-14).
- **Planned, not shipped (site, read 2026-12-14):** Floor Assessment across seven flow stages with a four-hour look ahead; five optional decision tools (replenishment, proximity, exceptions, wave timing and staffing) in shadow and person-confirmed modes, with undo and a kill switch; named strategies checked with Test a Flow; GS1 barcode scans and customer returns; serial capture with end-to-end serial tracking. (Source: https://karyowms.com)
- **Live Warehouse (planned, read 2026-12-13):** A simulated grocery and chilled-food distribution centre, planned to run on released Karyo strictly through its public REST API, with bots that sign in with their own accounts. It is a preview: the site says the live view is not live yet. Its stated aims are to find and fix real Karyo defects and to show Floor Assessment and the judgment component reacting to outside events. (Source: https://karyowms.com)
- **Scope and demo (site, read 2026-12-15):** The demo warehouse has six zones and 966 locations on synthetic data. Documentation counts 67 decision records at 2.1.2. Karyo has no yard or labour management, ships only a manual carrier adapter, and serves one company per instance. Building from source needs JDK 21, Node.js 24 and Python 3. (Source: https://karyowms.com)
- **Setup and back office (site, read 2026-12-16):** The Compose stack runs the application, PostgreSQL and nginx, with managed Keycloak or an external OIDC provider. The first administrator is enrolled after setup, and the site says there is no default production login. In the planned Live Warehouse, a bot that cannot proceed opens a floor issue ticket in a back office for a person to review, and each finished simulated year publishes a report. (Source: https://karyowms.com)
- **Modules and design (site, read 2026-12-16):** The twelve Extended modules are waves, streaming, cross-docking, monitors, forecasting, slotting with Loci, simulation, cartonization, document templates, integrations, an extension catalogue and 3PL billing. The design is one process and one PostgreSQL schema, with typed interfaces and in-process events, and a transactional outbox feeds the webhooks. (Source: https://karyowms.com)
- *Scope note:* Independent self-hosted research project, not a commercial customer deployment.

## Homelab stories (Substack)
<!-- manual-keep -->

- **Publication URL:** https://loomloki.substack.com
- **RSS feed (for the daily refresh):** https://loomloki.substack.com/feed
- **Public status as of 2026-12-12:** Publication is live; feed currently has 0 published posts. Selected upcoming titles previewed on https://yash.voyagerforge.dev:
  - *Why I Stopped Reading About Tech and Built a Rack in the Corner*
  - *Nine Networks for One Person, and the Afternoon I Locked Myself Out*
  - *55 Shell Scripts, One Stubborn Inode, and Why AI Does Not Run My Servers*
- Once posts are published publicly on https://loomloki.substack.com, the daily refresh opens pull requests gated by `scripts/verify-persona.mjs` to ingest them into `content/` with their live Substack URLs.
