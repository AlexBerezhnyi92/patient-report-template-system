import { reportTemplateConfigSchema } from '@patient-report/shared';

import { getJson, requireRecord, requireString } from './client';

export async function getTemplate(clinicId: string, templateId: string) {
  const payload = requireRecord(
    await getJson(`/clinics/${clinicId}/templates/${templateId}`),
  );

  return {
    id: requireString(payload, 'id'),
    clinicId: requireString(payload, 'clinicId'),
    name: requireString(payload, 'name'),
    configuration: reportTemplateConfigSchema.parse(payload.configuration),
  };
}

export type TemplateDetail = Awaited<ReturnType<typeof getTemplate>>;
