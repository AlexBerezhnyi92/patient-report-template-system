# Decisions

- Node.js 24 LTS is the runtime.
- The latest stable, mutually compatible dependency versions are used.
- The repository is a pnpm TypeScript monorepo.
- React with Vite and NestJS are separate web and API applications.
- PostgreSQL and Prisma will provide persistence.
- Clinic is the tenant boundary.
- Every Patient and ReportTemplate belongs to exactly one Clinic.
- Patient report data and report template configuration are stored as PostgreSQL JSONB.
- Patient report content and report presentation are separate models. Clinical content belongs to `PatientReportData`; presentation belongs to `ReportTemplateConfig`.
- Shared Zod schemas are the runtime source of truth, and their TypeScript types are inferred rather than maintained separately.
- `PatientReportData` follows the major structural patterns of the supplied patient-report reference while using shortened synthetic content.
- Template configuration stores controlled presentation settings only, not medical data or an arbitrary CSS object.
- The report header is system-controlled rather than represented as a removable template block.
- Template block array order defines report section order.
- Biomarker classification counts are derived rather than persisted.
- Mixed human-readable measurement values remain strings because report metrics may be numeric-looking values or textual states.
- `ReportTemplate.schemaVersion` is the single source of truth for the template schema version and is not duplicated in configuration JSON.
- Clinic deletion is restricted while related patients or report templates exist. This prevents accidental deletion of patient medical data and requires explicit dependent-record handling.
- Database changes are committed as Prisma migrations instead of relying on `db push`, so schema changes are reproducible and reviewable.
- REST is used for the API because the current resource model and frontend data needs are small and predictable.
- API resources are scoped by Clinic as the tenant boundary.
- Cross-tenant resource access returns `404 Not Found` so the API does not reveal whether a resource exists in another clinic.
- Shared Zod schemas validate template write requests and template configuration at the API boundary.
- Template `PUT` requests fully replace the editable `name` and `configuration` fields.
- Template `schemaVersion` is server-managed and is currently set to `1`.
- No template `DELETE` endpoint is implemented because deletion is not required by the current assignment.
- Controllers remain thin, and focused NestJS services own Prisma access and application behavior.
- No repository abstraction is added over Prisma because it would add indirection without current value.

## Milestone 4

- A single `ReportRenderer` renders actual reports and will later serve as the editor preview renderer.
- `ReportRenderer` is a pure presentation component and performs no fetching.
- The report header is system-controlled and always rendered.
- Template array order controls section order, while each block's `visible` value controls section visibility.
- Health Deep Dive biomarker classification counts are derived at render time.
- Material UI provides accessible, consistent application and report primitives.
- TanStack Query owns frontend server-state fetching.
- React Router provides URL-addressable report views.
- The Milestone 4 report view is read-only.
- PDF pagination and output remain out of scope.

## Milestone 5

- Template creation has two explicit starting points: Base and Blank.
- The Base default contains all eight currently supported report section types.
- The Blank default contains no configurable sections; the report header remains system-controlled.
- The internal template name and patient-facing report title are separate concepts.
- Clinic selection intentionally substitutes for authenticated tenant context in this take-home.
- Creation uses a TanStack Query mutation followed by clinic-list invalidation.
- Default template configurations are centralized in the shared domain package and validated through the shared Zod schema.
- Template editing remains intentionally outside Milestone 5.

## Milestone 6

- Template editing operates on local draft state rather than mutating TanStack Query cache objects.
- Live preview reuses the same `ReportRenderer` as the patient report page.
- Preview changes remain local until Save is explicitly requested.
- Template `PUT` continues to fully replace the editable template name and configuration.
- The first patient in the selected clinic supplies preview data for this take-home; production could offer a selectable patient or dedicated preview fixtures.
- Shared Zod write contracts validate editor state before persistence.
- The template management name and patient-facing report title are independently editable.
- Blank templates remain valid and render a header-only preview.
- Section ordering, addition, and removal remain intentionally outside Milestone 6.

## Milestone 7

- dnd-kit provides accessible pointer and keyboard sortable section ordering.
- Block array order remains the authoritative report section order.
- Removing a section removes presentation configuration only and never patient report data.
- Hidden sections remain configured while removed sections do not; the states are intentionally distinct.
- Each supported block type may currently appear at most once.
- Add Section offers only missing supported section types.
- New sections use centralized canonical IDs and titles and start visible.
- Blank templates can be composed incrementally through Add Section.
- Reordering, addition, and removal remain local draft changes until explicit Save.
- Free-form and custom block types remain outside the current scope.
