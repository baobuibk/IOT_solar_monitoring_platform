# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository shape

This repo is **not a running platform** — it's a design/documentation project for a Solar Farm Cloud Platform, plus a single clickable UI mockup that visualizes the design. A local development API now exists in `backend/`: Python standard library, SQLite configuration/telemetry, scoped tokens, gateway config ACK and buffered edge ingestion. See `backend/README.md` and `docs/local-monitoring.md`; physical hardware is not yet verified.

- `docs/` — the actual product: an mkdocs-material site describing market survey, proposed architecture, functional modules, and user stories for the platform. Written in Vietnamese. This is the source of truth for all product/domain decisions.
- `mockup/` — a React/TypeScript/Vite/Tailwind clickable prototype with **entirely mocked client-side data**, illustrating the pages/components/flows described in `docs/`. Prototype collections use a shared versioned localStorage store. `/connected-monitoring` reads the separate local API; other monitoring pages still use demo data.

When asked to "implement" something, clarify whether the request is (a) editing the design docs, or (b) extending the client-only mockup — they are different kinds of work in this repo.

## Commands (all run from `mockup/`)

```bash
npm install
npm run dev       # Vite dev server, default http://localhost:5173
npm run build     # tsc -b && vite build
npm run lint       # oxlint
npm run preview   # serve the production build
```

Run `npm test` with Node 22.12+ for store tests. From `backend/`, run `python3 -m unittest discover -s tests -v`; integration tests need loopback sockets.

For the docs site (`mkdocs.yml` at repo root, `docs_dir: docs`), use standard mkdocs commands (`mkdocs serve`, `mkdocs build`) if mkdocs is available in the environment; no lockfile/venv is checked into this repo for it.

## Docs architecture (`docs/`)

Structure mirrors `mkdocs.yml` nav: `survey/` (market research), `architecture/` (system design), `features/` (functional modules), `user-stories/` (per-role scenarios), plus `mockup.md` and `roadmap.md`. Key vocabulary (Tenant, Site, Asset, Gateway/Device, Asset Model, Data Point, Driver, Rule Engine) is defined in `docs/index.md` and used consistently across all docs — read that table before editing any architecture/feature doc.

Core design decisions that shape everything else in the repo:

- **Asset vs. Asset Model** (`docs/architecture/domain-model.md`): Asset Model is a reusable "template" (per device type/vendor) defining properties, metrics, units, and default alarm rules; an Asset is a concrete instance at a Site created from a published Asset Model. This is the mechanism that lets new device types be added via configuration, not code.
- **Model Registry is a separate subsystem** (`docs/architecture/model-registry.md`): Asset Models go through Draft → Sandbox Test → Published/Deprecated, in a DB/schema separate from the Core Platform. Only *Published* models are visible to Core Platform / usable when creating real Assets — this isolation is intentional so in-progress model work never touches production sites.
- **Gateway/Interface/Binding topology vs. Zone Config are different relations** (`docs/architecture/domain-model.md`): topology (Gateway → Modbus Interface → Asset via Unit ID) answers "where does raw data come from"; Zone Config (`meterIds[]` + `weatherStationId` on an `inverter_group`/Zone asset) answers "which data feeds PR/KPI calculations." Don't conflate the two when touching gateway or analytics features.
- **RBAC has 4 fixed roles**: `admin`, `installer`, `site_technician`, `site_owner`, each with a defined site-visibility scope (admin sees all; installer/technician see assigned sites; owner sees owned sites). The canonical permission matrix lives in `docs/features/user-access-management.md`.

## Mockup architecture (`mockup/`)

React 19 + react-router-dom v7 + Tailwind, Vite build, TypeScript project references (`tsconfig.app.json` / `tsconfig.node.json`), oxlint for linting. No state management library — shared collections use `src/state/platformStore.ts` and `usePlatformData.ts`, with versioned localStorage persistence.

- `src/types.ts` — canonical TypeScript types for every domain entity (Site, Asset, Gateway, ModbusBinding, AlarmRule, etc.), mirroring `docs/architecture/domain-model.md`. Check this file first when touching data shapes.
- `src/data/mockData.ts` — the entire "database": static mock data for sites, assets, gateways, alarms, users. Fixtures seed the shared store; collection mutations persist in localStorage, not in this fixture file. Personal chart templates remain page-local.
- `src/data/permissions.ts` — **must stay in sync with `docs/features/user-access-management.md`**; it's a direct code implementation of that permission matrix (`PERMISSIONS`, keyed by permission key → per-role level: `yes`/`scoped`/`no`). If you change one, change the other.
- `src/context/AuthContext.tsx` — simulates login via `Persona` selection (no real auth). `visibleSiteIds`/`canSeeSite` derive site-level scoping per role from `mockData`, matching the RBAC scope rules in the domain docs.
- `src/components/ui/GuardedButton.tsx` — the standard way UI enforces RBAC: wraps a button with a `permission` key, auto-disabling with an explanatory tooltip when `isAllowed(role, permission)` is false. Prefer this over ad hoc conditional rendering when gating an action.
- Routing (`src/App.tsx`) is a flat set of routes under `AppShell` (sidebar + topbar layout in `src/components/layout/`); page components live in `src/pages/` and delegate to feature components grouped by domain under `src/components/<domain>/` (e.g. `gateways/`, `zones/`, `model-registry/`, `alarms/`).
- `mockup/README.md` and `docs/mockup.md` both maintain a page ↔ component ↔ doc mapping table — update both if you add/rename a page or route, since they're read as the map from UI to design intent.

## Working across docs and mockup

The mockup is meant to be a faithful visualization of the docs, not an independent product. When a change affects both (e.g., a new role, a new permission, a new entity field), update `docs/` first as the source of truth, then propagate to `mockup/src/types.ts`, `mockup/src/data/permissions.ts`, and relevant components — don't let the mockup drift ahead of or out of sync with the documented design.
