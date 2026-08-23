import { getJson, requireRecord, requireString } from './client';

function parseClinic(value: unknown) {
  const payload = requireRecord(value);

  return {
    id: requireString(payload, 'id'),
    name: requireString(payload, 'name'),
  };
}

export async function getClinics() {
  const payload: unknown = await getJson('/clinics');

  if (!Array.isArray(payload)) {
    throw new Error('The API returned an invalid response.');
  }

  return payload.map(parseClinic);
}

export type ClinicSummary = Awaited<ReturnType<typeof getClinics>>[number];
