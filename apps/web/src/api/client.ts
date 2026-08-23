const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL as
  string | undefined;

export const API_BASE_URL = (
  configuredApiBaseUrl ?? 'http://localhost:3000'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message = 'The request could not be completed.',
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getErrorMessage(payload: unknown): string | undefined {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    Array.isArray(payload)
  ) {
    return undefined;
  }

  const message = (payload as Record<string, unknown>).message;

  if (typeof message === 'string') {
    return message;
  }

  if (
    Array.isArray(message) &&
    message.every((item) => typeof item === 'string')
  ) {
    return message.join(' ');
  }

  return undefined;
}

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    throw new ApiError(response.status, getErrorMessage(payload));
  }

  return payload;
}

export function getJson(path: string): Promise<unknown> {
  return requestJson(path);
}

export function postJson(path: string, body: unknown): Promise<unknown> {
  return requestJson(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function putJson(path: string, body: unknown): Promise<unknown> {
  return requestJson(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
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

export function requireNumber(
  record: Record<string, unknown>,
  key: string,
): number {
  const value = record[key];

  if (typeof value !== 'number') {
    throw new Error('The API returned an invalid response.');
  }

  return value;
}
