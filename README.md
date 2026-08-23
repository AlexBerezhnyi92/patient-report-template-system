# Patient Report Template System

Monorepo for the web application, API, shared TypeScript package, and local PostgreSQL database.

## Requirements

- Node.js 24.18.0
- pnpm 11.22.0
- Docker with Docker Compose

## Setup

Install dependencies:

```bash
corepack enable
pnpm install
```

Create the local environment file:

```bash
cp .env.example .env
```

Start PostgreSQL:

```bash
docker compose up -d
```

Apply database migrations and load deterministic local seed data:

```bash
pnpm prisma:migrate
pnpm prisma:seed
```

Start the frontend and backend development servers together:

```bash
pnpm dev
```

The frontend is available at `http://localhost:5173`. The API base URL defaults
to `http://localhost:3000` and can be changed with `VITE_API_BASE_URL`. The Nest
API enables CORS so the local Vite server can read it directly.

Open the seeded Longevia report at:

```text
http://localhost:5173/clinics/10000000-0000-4000-8000-000000000001/patients/20000000-0000-4000-8000-000000000001/report?templateId=30000000-0000-4000-8000-000000000001
```

Manage report templates for either seeded clinic at:

```text
http://localhost:5173/clinics/10000000-0000-4000-8000-000000000001/templates
http://localhost:5173/clinics/10000000-0000-4000-8000-000000000002/templates
```

Edit a clinic template at:

```text
http://localhost:5173/clinics/:clinicId/templates/:templateId/edit
```

The editor supports the internal template name, patient-facing report title,
accent color, section titles and visibility, plus section reordering, addition,
and removal. Its live preview uses the first available patient from the selected
clinic and the same `ReportRenderer` as the patient report page; editing remains
available with a clear unavailable state when the clinic has no patient data.

Template creation supports two starting points. **Base** includes the eight
supported report sections in their recommended order; **Blank** starts with no
configurable sections while retaining the system-controlled report header and
can be composed incrementally in the editor.

Implemented API endpoints:

- `GET /health`
- `GET /clinics`
- `GET /clinics/:clinicId/patients`
- `GET /clinics/:clinicId/patients/:patientId`
- `GET /clinics/:clinicId/templates`
- `GET /clinics/:clinicId/templates/:templateId`
- `POST /clinics/:clinicId/templates`
- `PUT /clinics/:clinicId/templates/:templateId`

Run only the backend in development:

```bash
pnpm --filter @patient-report/api dev
```

Smoke-test it with:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/clinics
```

Run the API integration tests against local PostgreSQL:

```bash
pnpm --filter @patient-report/api test
```

Run the frontend renderer and template-management tests:

```bash
pnpm --filter @patient-report/web test
```

To inspect local data in Prisma Studio:

```bash
pnpm prisma:studio
```

## Validation

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
pnpm prisma:generate
pnpm prisma:validate
pnpm prisma:migrate
pnpm prisma:seed
pnpm build
```
