# Decisions

- Node.js 24 LTS is the runtime.
- The latest stable, mutually compatible dependency versions are used.
- The repository is a pnpm TypeScript monorepo.
- React with Vite and NestJS are separate web and API applications.
- PostgreSQL and Prisma will provide persistence.
- Clinic is the tenant boundary.
- Every Patient and ReportTemplate belongs to exactly one Clinic.
- Patient report data and report template configuration are stored as PostgreSQL JSONB.
- The JSON structures are intentionally minimal in Milestone 1; typed shared contracts will be introduced in Milestone 2.
- Clinic deletion is restricted while related patients or report templates exist. This prevents accidental deletion of patient medical data and requires explicit dependent-record handling.
- Database changes are committed as Prisma migrations instead of relying on `db push`, so schema changes are reproducible and reviewable.
