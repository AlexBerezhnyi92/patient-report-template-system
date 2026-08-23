const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL as
  string | undefined;

export const API_BASE_URL = (
  configuredApiBaseUrl ?? 'http://localhost:3000'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public readonly status: number) {
    super('Unable to load report data.');
    this.name = 'ApiError';
  }
}

export async function getJson(path: string): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json() as Promise<unknown>;
}

export function requireRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('The API returned an invalid response.');
  }

  return value as Record<string, unknown>;
}

export function requireString(
  record: Record<string, unknown>,
  key: string,
): string {
  const value = record[key];

  if (typeof value !== 'string') {
    throw new Error('The API returned an invalid response.');
  }

  return value;
}
