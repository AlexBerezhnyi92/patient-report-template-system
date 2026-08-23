# Engineering Decisions

## Scope and product approach

The editor is a block-based report builder rather than a free-form canvas.
Clinics can change branding, section titles, visibility, composition, and
ordering while the application retains control over layout and supported data.
This provides useful customization without introducing arbitrary HTML, complex
layout state, or a WYSIWYG editing surface.

Node.js 24 LTS and pnpm are used across a TypeScript monorepo containing a Vite
React frontend, a NestJS API, and a shared domain-contract package.

## Domain model

`Clinic` is the tenant boundary. Every `Patient` and `ReportTemplate` belongs to
exactly one clinic, and API lookups include both the clinic ID and resource ID.

Patient report content and presentation are separate models. Structured
clinical content belongs to `PatientReportData`; presentation belongs to
`ReportTemplateConfig`. This lets multiple templates render the same patient
data without copying or mutating medical content.

## Template model

Template configuration is stored as JSONB, while `schemaVersion` is stored
explicitly on the `ReportTemplate` record and managed by the server. JSONB
keeps the ordered, nested configuration cohesive and avoids a relational table
for every presentation property; the trade-off is that application validation
and future schema migrations are required.

The configuration contains controlled block types, not arbitrary CSS or
medical data. Array order is authoritative. A hidden section stays configured
and can be shown again, while a removed section no longer appears in the
configuration. Each known section type can occur at most once. The report
header is system-controlled and sits outside the configurable block array.

## Validation

Shared Zod schemas are the runtime source of truth for patient data, template
configuration, and template write requests. TypeScript types are inferred from
those schemas. The frontend validates drafts before sending them, and the API
validates again before persistence so malformed clients cannot bypass the
contract.

## API

REST was chosen because the current resource model and access patterns are
small and predictable, so GraphQL would add complexity without a clear benefit.
Routes are nested under clinics, and cross-tenant or missing resources return
the same `404 Not Found` response to avoid disclosing resource existence.

`PUT` fully replaces the editable template name and configuration. The editor
owns the complete template draft, and the configuration is small enough that
full replacement is simpler and more predictable than field-level patching.
There is no public `DELETE` endpoint because deletion is not part of the
assignment. Controllers stay thin and focused services own Prisma access; an
additional repository abstraction would add indirection without a clear
benefit.

## Frontend

`ReportRenderer` is a pure presentation component with no data fetching. The
patient report page and editor preview use the same renderer, preventing preview
and saved output from drifting apart.

TanStack Query owns server state and cache invalidation. The editor keeps a
local draft so changes remain isolated until explicit Save. React Router makes
clinic, template, and patient report context URL-addressable. dnd-kit provides
pointer and keyboard section ordering while the block array remains the source
of truth.

The first patient in a clinic supplies preview data for this take-home. Editing
still works with an unavailable preview when no patient data exists.

## Persistence

PostgreSQL provides durable relational ownership and JSONB configuration
storage. Prisma supplies typed access and committed migrations so a clean
database can be reproduced without `db push`.

Clinic deletion uses `RESTRICT` while patients or templates exist. This avoids
accidentally cascading removal of patient data and requires explicit handling
of dependent records.

## Trade-offs and production evolution

The following are intentionally not implemented. A production system would
likely add:

- Authentication, role-based authorization, and richer tenant context
- Audit logs, template history/versioning, publishing workflows, and schema
  migrations
- Dedicated preview patients or selectable preview datasets
- Richer controlled layouts if customer needs justify the added complexity
- Logo and asset storage backed by object storage
- Server-side PDF generation and print-oriented pagination
- More sophisticated clinical review and template lifecycle workflows

These are evolution paths, not claims about current functionality.
