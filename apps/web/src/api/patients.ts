import { patientReportDataSchema } from '@patient-report/shared';

import { getJson, requireRecord, requireString } from './client';

export const patientQueryKeys = {
  list: (clinicId: string) => ['patients', clinicId] as const,
  detail: (clinicId: string, patientId: string) =>
    ['patient', clinicId, patientId] as const,
};

function parsePatientSummary(value: unknown) {
  const payload = requireRecord(value);

  return {
    id: requireString(payload, 'id'),
    firstName: requireString(payload, 'firstName'),
    lastName: requireString(payload, 'lastName'),
  };
}

export async function getPatients(clinicId: string) {
  const payload: unknown = await getJson(`/clinics/${clinicId}/patients`);

  if (!Array.isArray(payload)) {
    throw new Error('The API returned an invalid response.');
  }

  return payload.map(parsePatientSummary);
}

export async function getPatient(clinicId: string, patientId: string) {
  const payload = requireRecord(
    await getJson(`/clinics/${clinicId}/patients/${patientId}`),
  );

  return {
    id: requireString(payload, 'id'),
    clinicId: requireString(payload, 'clinicId'),
    firstName: requireString(payload, 'firstName'),
    lastName: requireString(payload, 'lastName'),
    reportData: patientReportDataSchema.parse(payload.reportData),
  };
}

export type PatientDetail = Awaited<ReturnType<typeof getPatient>>;
export type PatientSummary = Awaited<ReturnType<typeof getPatients>>[number];
