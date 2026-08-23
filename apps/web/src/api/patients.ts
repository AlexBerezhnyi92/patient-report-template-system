import { patientReportDataSchema } from '@patient-report/shared';

import { getJson, requireRecord, requireString } from './client';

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
