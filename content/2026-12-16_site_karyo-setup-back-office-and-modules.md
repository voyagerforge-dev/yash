# Karyo: local setup, Live Warehouse back office and the Extended modules

- **Source:** https://karyowms.com
- **Published:** 2026-12-16 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The Karyo home page now describes the local setup. The Compose stack runs the application, PostgreSQL and nginx, with managed Keycloak or an external OIDC provider. The operator sets the origin and secrets, then enrols the first administrator, and the site says there is no default production login. The page names the twelve Extended modules: waves, streaming, cross-docking, monitors, forecasting, slotting with Loci, simulation, cartonization, document templates, integrations, an extension catalogue and 3PL billing. The planned Live Warehouse adds a back office: when a bot cannot proceed, it records a run trace and opens a floor issue ticket for a person to review, and each finished simulated year publishes a report. The research principles state one process and one PostgreSQL schema, typed interfaces, in-process events, and a transactional outbox that feeds the webhooks. The Floor view, shipped in 2.1.1, shows stock and lock lenses, last-known people, dock trucks and room temperatures.
