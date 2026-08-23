# Patient Report Template System

A multi-tenant report-template application where clinics create independent
templates and render structured patient report data through them.

## Features

- Two independent clinic tenants with clinic-scoped patients and templates
- Base and Blank template creation
- Configurable report title, accent color, section titles, and visibility
- Add, remove, and drag-to-reorder report sections
- Live editor preview using the same renderer as saved patient reports
- Explicit template saving with persisted configuration
- Patient reports rendered from the clinic's saved template
- Generic `404`/unavailable behavior for cross-tenant resource access

## Tech stack

**Frontend:** React, TypeScript, Vite, Material UI, TanStack Query, React Router,
and dnd-kit.

**Backend:** Node.js, NestJS, Prisma, PostgreSQL, and Zod.

**Testing:** Vitest, React Testing Library, NestJS API/integration tests, and
Playwright E2E.

## Architecture

- `Clinic` is the tenant boundary for patients and report templates.
- Patient report data is separate from template presentation configuration.
- Template configuration is stored as versioned JSONB in PostgreSQL.
- The editor keeps a local draft and persists changes only on explicit save.
- The same `ReportRenderer` powers the live editor preview and saved patient
  reports.

## Prerequisites

- Node.js 24.18.0
- pnpm 11.22.0
- Docker with Docker Compose

## Running locally

From a clean clone:

```bash
corepack enable
pnpm install

cp .env.example .env

docker compose up -d

pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed

pnpm dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3000`
- Health check: `http://localhost:3000/health`

The default environment values in `.env.example` match `docker-compose.yml`.
Use `VITE_API_BASE_URL` to point the frontend at a different API origin.

## Local demo

These links point to the local development environment and are available only
after completing the setup in [Running locally](#running-locally) and starting
the app with:

```bash
pnpm dev
```

Template management:

- [Longevia Health Clinic](http://localhost:5173/clinics/10000000-0000-4000-8000-000000000001/templates)
- [Nova Wellness Center](http://localhost:5173/clinics/10000000-0000-4000-8000-000000000002/templates)

Seeded patient reports:

- [Daniel Carter — Comprehensive Health Report](http://localhost:5173/clinics/10000000-0000-4000-8000-000000000001/patients/20000000-0000-4000-8000-000000000001/report?templateId=30000000-0000-4000-8000-000000000001)
- [Emma Wilson — Executive Wellness Report](http://localhost:5173/clinics/10000000-0000-4000-8000-000000000002/patients/20000000-0000-4000-8000-000000000002/report?templateId=30000000-0000-4000-8000-000000000002)

## Testing

PostgreSQL must be running and migrated for the API integration tests and
Playwright E2E tests. Install the Playwright Chromium binary once after
installing dependencies:

```bash
pnpm exec playwright install chromium
```

Run the complete verification set:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm e2e
pnpm build
pnpm format:check
```

`pnpm test` keeps the fast workspace suites separate from Playwright. Use
`pnpm e2e:ui` for Playwright's interactive runner. E2E setup seeds canonical
records and removes only templates whose names use the dedicated E2E prefix;
teardown removes those templates and reseeds the demo records.

## Assumptions and scope

- Authentication is intentionally simplified; the clinic selector represents
  tenant context.
- Patient report content is mocked, structured data; input PDF parsing and
  output PDF generation are out of scope.
- The report header is system-controlled and cannot be removed.
- Templates support the eight known section types, with each type appearing at
  most once.
- The editor is a controlled block builder, not an arbitrary canvas or
  WYSIWYG layout tool.

See [DECISIONS.md](./DECISIONS.md) for the engineering trade-offs and likely
production evolution.
