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

The frontend is available at `http://localhost:5173` and the API health endpoint at `http://localhost:3000/health`.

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
