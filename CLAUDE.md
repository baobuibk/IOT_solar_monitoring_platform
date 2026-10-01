# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository shape

`IOT_project` is **not a single codebase** — it's a plain directory (not a git repo itself) holding two unrelated, independently-managed projects. There is no root package.json, workspace config, or shared tooling. Always `cd` into the relevant subproject and follow *its own* `CLAUDE.md` for commands and architecture; do not assume anything here applies across both.

- `solar_farm_platform/` — a design/documentation project for a Solar Farm Cloud IoT monitoring platform, plus a React/Vite/Tailwind clickable mockup with mocked client-side data. A local Python/SQLite monitoring API and buffered edge client now live in `backend/`; hardware validation remains pending. No git repo (untracked, has a `.gitignore` but is not `git init`'d). See `solar_farm_platform/CLAUDE.md`.
- `sample_platform/world-cup-polls/` — an independent git repo (own GitHub remote), a Fastify+Prisma+SQLite backend, Next.js frontend, and Expo/React Native mobile app for a World Cup poll/betting tutorial project. Unrelated in domain and stack to `solar_farm_platform`. See `sample_platform/world-cup-polls/CLAUDE.md`.
- `sample_platform/Monitoring Web-20260915T154632Z-1-001/` — a bare folder of UI reference screenshots (a Google Drive export, judging by the folder name). Not referenced from either project's docs or code; treat as loose reference material only, not something to wire into a build.

## Working in this repo

Before making changes, identify which subproject the task belongs to and read that subproject's `CLAUDE.md` first — commands, architecture, and conventions are defined per-project, not globally.
