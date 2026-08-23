import 'reflect-metadata';

import assert from 'node:assert/strict';
import { after, afterEach, before, describe, it } from 'node:test';

import { type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  patientReportDataSchema,
  reportTemplateConfigSchema,
} from '@patient-report/shared';

import { AppModule } from './app.module.js';
import type { PrismaClient } from './generated/prisma/client.js';
import {
  createPrismaClient,
  seedDatabase,
  seedRecords,
} from './database/seed.js';

const TEST_TEMPLATE_PREFIX = 'Milestone 3 API test - ';
const nonexistentClinicId = '10000000-0000-4000-8000-000000000099';
const nonexistentPatientId = '20000000-0000-4000-8000-000000000099';

function getSeedRecord(index: number): (typeof seedRecords)[number] {
  const record = seedRecords[index];

  if (!record) {
    throw new Error('The API tests require two seeded clinics.');
  }

  return record;
}

const clinicA = getSeedRecord(0);
const clinicB = getSeedRecord(1);

const blankConfiguration = {
  theme: {
    reportTitle: 'Test Health Report',
    accentColor: '#2563EB',
  },
  blocks: [],
};

let app: INestApplication;
let baseUrl: string;
let prisma: PrismaClient;

async function removeTestTemplates(): Promise<void> {
  await prisma.reportTemplate.deleteMany({
    where: { name: { startsWith: TEST_TEMPLATE_PREFIX } },
  });
}

async function request(
  path: string,
  init?: RequestInit,
): Promise<{ response: Response; body: unknown }> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  const body: unknown = await response.json();

  return { response, body };
}

function asRecord(value: unknown): Record<string, unknown> {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value));
  return value as Record<string, unknown>;
}

async function createTestTemplate(
  suffix: string,
  clinicId = clinicA.clinic.id,
): Promise<Record<string, unknown>> {
  const { response, body } = await request(`/clinics/${clinicId}/templates`, {
    method: 'POST',
    body: JSON.stringify({
      name: `${TEST_TEMPLATE_PREFIX}${suffix}`,
      configuration: blankConfiguration,
    }),
  });

  assert.equal(response.status, 201);
  return asRecord(body);
}

before(async () => {
  prisma = createPrismaClient();
  await removeTestTemplates();
  await seedDatabase(prisma);

  app = await NestFactory.create(AppModule, { logger: ['error'] });
  await app.listen(0, '127.0.0.1');
  baseUrl = await app.getUrl();
});

afterEach(async () => {
  await removeTestTemplates();
});

after(async () => {
  await removeTestTemplates();
  await app.close();
  await prisma.$disconnect();
});

describe('health', () => {
  it('GET /health returns 200', async () => {
    const { response, body } = await request('/health');

    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ok' });
  });
});

describe('clinics', () => {
  it('GET /clinics returns the two lightweight seeded clinics', async () => {
    const { response, body } = await request('/clinics');

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.equal(body.length, 2);
    assert.deepEqual(
      new Set(body.map((clinic) => asRecord(clinic).id)),
      new Set(seedRecords.map((record) => record.clinic.id)),
    );
    assert.ok(
      body.every(
        (clinic) =>
          Object.keys(asRecord(clinic)).sort().join(',') === 'id,name',
      ),
    );
  });
});

describe('patients', () => {
  it('returns only patients belonging to the requested clinic', async () => {
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/patients`,
    );

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.deepEqual(body, [
      {
        id: clinicA.patient.id,
        firstName: clinicA.patient.firstName,
        lastName: clinicA.patient.lastName,
      },
    ]);
  });

  it('returns a clinic-scoped patient with contract-valid report data', async () => {
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/patients/${clinicA.patient.id}`,
    );
    const patient = asRecord(body);

    assert.equal(response.status, 200);
    assert.equal(patient.id, clinicA.patient.id);
    assert.equal(patient.clinicId, clinicA.clinic.id);
    assert.equal(
      patientReportDataSchema.safeParse(patient.reportData).success,
      true,
    );
  });

  it('returns 404 when a clinic A patient is requested through clinic B', async () => {
    const { response } = await request(
      `/clinics/${clinicB.clinic.id}/patients/${clinicA.patient.id}`,
    );

    assert.equal(response.status, 404);
  });

  it('returns 404 for a nonexistent patient', async () => {
    const { response } = await request(
      `/clinics/${clinicA.clinic.id}/patients/${nonexistentPatientId}`,
    );

    assert.equal(response.status, 404);
  });
});

describe('report templates', () => {
  it('returns only template metadata belonging to the requested clinic', async () => {
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
    );

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.equal(body.length, 1);

    const template = asRecord(body[0]);
    assert.equal(template.id, clinicA.reportTemplate.id);
    assert.equal(template.schemaVersion, 1);
    assert.equal('configuration' in template, false);
    assert.equal(typeof template.createdAt, 'string');
    assert.equal(typeof template.updatedAt, 'string');
  });

  it('returns template detail with contract-valid configuration', async () => {
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/templates/${clinicA.reportTemplate.id}`,
    );
    const template = asRecord(body);

    assert.equal(response.status, 200);
    assert.equal(template.id, clinicA.reportTemplate.id);
    assert.equal(template.clinicId, clinicA.clinic.id);
    assert.equal(
      reportTemplateConfigSchema.safeParse(template.configuration).success,
      true,
    );
  });

  it('returns 404 when a clinic A template is requested through clinic B', async () => {
    const { response } = await request(
      `/clinics/${clinicB.clinic.id}/templates/${clinicA.reportTemplate.id}`,
    );

    assert.equal(response.status, 404);
  });
});

describe('create report template', () => {
  it('creates a valid template with server-managed schema version', async () => {
    const configuration = {
      theme: {
        reportTitle: 'Detailed Test Report',
        accentColor: '#7C3AED',
      },
      blocks: [
        {
          id: 'health-status',
          type: 'healthStatus',
          title: 'Health Status',
          visible: true,
        },
      ],
    };
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `  ${TEST_TEMPLATE_PREFIX}valid  `,
          configuration,
        }),
      },
    );
    const template = asRecord(body);

    assert.equal(response.status, 201);
    assert.equal(template.name, `${TEST_TEMPLATE_PREFIX}valid`);
    assert.equal(template.clinicId, clinicA.clinic.id);
    assert.equal(template.schemaVersion, 1);
    assert.deepEqual(template.configuration, configuration);
  });

  it('creates a template with an empty blocks array', async () => {
    const template = await createTestTemplate('blank blocks');

    assert.deepEqual(template.configuration, blankConfiguration);
  });

  it('returns 400 for an invalid accent color', async () => {
    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}invalid color`,
          configuration: {
            ...blankConfiguration,
            theme: { ...blankConfiguration.theme, accentColor: 'blue' },
          },
        }),
      },
    );

    assert.equal(response.status, 400);
    assert.equal(asRecord(body).message, 'Request body validation failed.');
  });

  it('returns 400 for an unsupported block type', async () => {
    const { response } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}unsupported block`,
          configuration: {
            ...blankConfiguration,
            blocks: [
              {
                id: 'unknown',
                type: 'unknown',
                title: 'Unknown',
                visible: true,
              },
            ],
          },
        }),
      },
    );

    assert.equal(response.status, 400);
  });

  it('returns 400 for duplicate block IDs', async () => {
    const { response } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}duplicate blocks`,
          configuration: {
            ...blankConfiguration,
            blocks: [
              {
                id: 'duplicate',
                type: 'healthStatus',
                title: 'Health Status',
                visible: true,
              },
              {
                id: 'duplicate',
                type: 'story',
                title: 'Story',
                visible: true,
              },
            ],
          },
        }),
      },
    );

    assert.equal(response.status, 400);
  });

  it('returns 404 when the clinic does not exist', async () => {
    const { response } = await request(
      `/clinics/${nonexistentClinicId}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}missing clinic`,
          configuration: blankConfiguration,
        }),
      },
    );

    assert.equal(response.status, 404);
  });

  it('rejects client-controlled schemaVersion and other unknown fields', async () => {
    const { response } = await request(
      `/clinics/${clinicA.clinic.id}/templates`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}client version`,
          schemaVersion: 99,
          configuration: blankConfiguration,
        }),
      },
    );

    assert.equal(response.status, 400);
  });
});

describe('update report template', () => {
  it('fully replaces editable fields and persists configuration changes', async () => {
    const created = await createTestTemplate('update success');
    const templateId = String(created.id);
    const updatedConfiguration = {
      theme: {
        reportTitle: 'Updated Report',
        accentColor: '#7C3AED',
      },
      blocks: [
        {
          id: 'goals',
          type: 'goals',
          title: 'Updated Goals',
          visible: false,
        },
      ],
    };

    const { response, body } = await request(
      `/clinics/${clinicA.clinic.id}/templates/${templateId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}updated`,
          configuration: updatedConfiguration,
        }),
      },
    );
    const template = asRecord(body);
    const persisted = await prisma.reportTemplate.findUniqueOrThrow({
      where: { id: templateId },
    });

    assert.equal(response.status, 200);
    assert.equal(template.name, `${TEST_TEMPLATE_PREFIX}updated`);
    assert.equal(template.schemaVersion, 1);
    assert.deepEqual(template.configuration, updatedConfiguration);
    assert.deepEqual(persisted.configuration, updatedConfiguration);
  });

  it('returns 404 for a cross-clinic update', async () => {
    const created = await createTestTemplate('cross-clinic update');
    const { response } = await request(
      `/clinics/${clinicB.clinic.id}/templates/${String(created.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}must not update`,
          configuration: blankConfiguration,
        }),
      },
    );

    assert.equal(response.status, 404);
  });

  it('returns 400 for invalid replacement configuration', async () => {
    const created = await createTestTemplate('invalid update');
    const templateId = String(created.id);
    const { response } = await request(
      `/clinics/${clinicA.clinic.id}/templates/${templateId}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          name: `${TEST_TEMPLATE_PREFIX}invalid update changed`,
          configuration: {
            ...blankConfiguration,
            theme: { ...blankConfiguration.theme, accentColor: '#12345' },
          },
        }),
      },
    );
    const persisted = await prisma.reportTemplate.findUniqueOrThrow({
      where: { id: templateId },
    });

    assert.equal(response.status, 400);
    assert.equal(persisted.name, `${TEST_TEMPLATE_PREFIX}invalid update`);
    assert.deepEqual(persisted.configuration, blankConfiguration);
  });
});
