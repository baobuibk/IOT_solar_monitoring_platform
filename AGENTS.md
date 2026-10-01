# Repository Guidelines

## Scope & Project Structure

Focus contributions on `solar_farm_platform/`, the solar monitoring design and clickable prototype. Read its `CLAUDE.md` first. `sample_platform/Monitoring Web/` contains reference screenshots; the World Cup sample is unrelated.

- `docs/`: Vietnamese architecture, features, surveys, user stories, and roadmap; `mkdocs.yml` defines navigation.
- `mockup/src/pages/`: monitoring routes, including dashboard, fleet map, site detail, alarms, reports, budgets, investor view, and model registry.
- `mockup/src/components/`: domain components, shared UI, charts, and site diagram editor.
- `mockup/src/types.ts` and `src/data/`: domain contracts, fixtures, and permissions.
- `mockup/src/lib/`: gateway JSON generation, simulated telemetry, synthetic series, model validation, and zone/site PR calculations.

## Current Implementation & Architecture

The prototype uses React 19, TypeScript, Vite 8, React Router 7, and Tailwind CSS. Prototype collections use a shared localStorage store. A separate Python/SQLite API in `backend/` supports scoped tokens, configuration ACK and buffered telemetry. `/connected-monitoring` reads it; physical hardware remains unverified. The selected demo persona persists in localStorage.

Keep the four roles (`admin`, `installer`, `site_technician`, `site_owner`) and site visibility aligned with `docs/features/user-access-management.md`. Use `GuardedButton` for permission-gated actions. Distinguish gateway/interface/device bindings from zone meter/weather-station assignments. Site PR uses summed actual/theoretical energy, rather than averaging zone percentages.

## Build & Development Commands

From `solar_farm_platform/mockup/`, use Node 20.19+ within the 20.x line or Node 22.12+:

- `npm install`: install dependencies.
- `npm run dev`: start Vite locally.
- `npm run build`: check TypeScript and generate `dist/`.
- `npm run lint`: run oxlint.
- `npm run preview`: serve the production build.

From `solar_farm_platform/`, run `mkdocs serve` or `mkdocs build` after installing MkDocs, mkdocs-material, and pymdown-extensions.

## Coding Style & Documentation

Use two-space indentation, single quotes, PascalCase component filenames, and camelCase functions. Follow existing Tailwind and TypeScript patterns; no formatter is configured. Update design docs and affected types/permissions together. When routes change, update both `mockup/README.md` and `docs/mockup.md`.

## Testing & Known Gaps

Run `npm test` with Node 22.12+ for store tests and `python3 -m unittest discover -s tests -v` from `backend/` for API/edge tests. No coverage threshold or CI exists. Run build/lint and manually verify all four personas, site scoping, commissioning, PR, and alarm transitions. Remaining gaps include UI/API configuration synchronization, verified hardware ingestion, production IAM, notifications, and report/export workers. Driver registration remains a demo placeholder.

## Commit & Pull Request Guidelines

Solar has no available Git history or established commit policy. Use specific imperative subjects. Describe affected screens/docs, link issues when applicable, include UI screenshots, and report checks plus remaining warnings.
