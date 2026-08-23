import {
  reportTemplateConfigSchema,
  reportTemplateWriteRequestSchema,
  type ReportTemplateWriteRequest,
} from '@patient-report/shared';

import {
  getJson,
  postJson,
  putJson,
  requireNumber,
  requireRecord,
  requireString,
} from './client';

export const templateQueryKeys = {
  all: ['templates'] as const,
  list: (clinicId: string) => ['templates', clinicId] as const,
  detail: (clinicId: string, templateId: string) =>
    ['template', clinicId, templateId] as const,
};

function parseTemplateDetail(value: unknown) {
  const payload = requireRecord(value);

  return {
    id: requireString(payload, 'id'),
    clinicId: requireString(payload, 'clinicId'),
    name: requireString(payload, 'name'),
    schemaVersion: requireNumber(payload, 'schemaVersion'),
    configuration: reportTemplateConfigSchema.parse(payload.configuration),
    createdAt: requireString(payload, 'createdAt'),
    updatedAt: requireString(payload, 'updatedAt'),
  };
}

function parseTemplateSummary(value: unknown) {
  const payload = requireRecord(value);

  return {
    id: requireString(payload, 'id'),
    name: requireString(payload, 'name'),
    schemaVersion: requireNumber(payload, 'schemaVersion'),
    createdAt: requireString(payload, 'createdAt'),
    updatedAt: requireString(payload, 'updatedAt'),
  };
}

export async function getTemplates(clinicId: string) {
  const payload: unknown = await getJson(`/clinics/${clinicId}/templates`);

  if (!Array.isArray(payload)) {
    throw new Error('The API returned an invalid response.');
  }

  return payload.map(parseTemplateSummary);
}

export async function getTemplate(clinicId: string, templateId: string) {
  return parseTemplateDetail(
    await getJson(`/clinics/${clinicId}/templates/${templateId}`),
  );
}

export async function createTemplate(
  clinicId: string,
  request: ReportTemplateWriteRequest,
) {
  const validatedRequest = reportTemplateWriteRequestSchema.parse(request);

  return parseTemplateDetail(
    await postJson(`/clinics/${clinicId}/templates`, validatedRequest),
  );
}

export async function updateTemplate(
  clinicId: string,
  templateId: string,
  request: ReportTemplateWriteRequest,
) {
  const validatedRequest = reportTemplateWriteRequestSchema.parse(request);

  return parseTemplateDetail(
    await putJson(
      `/clinics/${clinicId}/templates/${templateId}`,
      validatedRequest,
    ),
  );
}

export type TemplateDetail = Awaited<ReturnType<typeof getTemplate>>;
export type TemplateSummary = Awaited<ReturnType<typeof getTemplates>>[number];
