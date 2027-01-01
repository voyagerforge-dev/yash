# Public Content Ledger (`content/`)

Raw already-public content ingested into the `/yash` persona repository lives here (one Markdown file per public item) alongside `content/MANIFEST.json` for hash-verified incremental pulls via `scripts/pull-yash.mjs`.

## Naming convention

```text
YYYY-MM-DD_<source>_<slug>.md
```

Examples:
- `2026-12-06_site_workbench-and-motto.md`
- `2026-12-10_substack_built-a-rack-in-the-corner.md`

## Hard public-only contract for Infinitary daily sync (the daily refresh)

1. **Public HTTPS URLs ONLY:** Ingest strictly from already-public sources explicitly allowlisted by Yash. The verifier rejects any other URL in persona files:
   - Live site: `https://yash.voyagerforge.dev`
   - Published Substack posts: `https://loomloki.substack.com/feed` (only items actually published in the live RSS feed)
   - Public GitHub repositories and release notes under `https://github.com/voyagerforge-dev` (`private: false` only; confirm before citing), plus `https://github.com/open-knowledge-format/open-knowledge-format`
   - Public project sites: `https://karyowms.com` and `https://hive.voyagerforge.dev`
   - Tim Minchin's 2013 UWA address (official UWA video): `https://www.youtube.com/watch?v=yoEezZD71sc`
   - Contact link only: `https://www.linkedin.com/in/yashvardhan95`
2. **Hard exclusion of private material:** the daily refresh must have **zero filesystem or git access** to any local private repository (never read CVs, cover letters, application folders, target company lists, or unpublished drafts). Even from a public page, never ingest results from the current role, descriptions of the tools built in it or the details of one of its client sites.
3. **Mandatory URL citation:** Every ledger file must include the exact live public `Source:` URL and publish date at the top.
4. Recompute SHA-256 hashes and update `content/MANIFEST.json`.
5. Tighten/merge any genuinely new public signal into `OPINIONS.md` and `VOICE.md` without bloating them.
6. Run `node scripts/verify-persona.mjs` and `node scripts/check-links.mjs`, then open a pull request gated by the CI persona check (never push directly to `main`, and abort if any privacy, binary, image, URL allowlist, or manifest check fails).
