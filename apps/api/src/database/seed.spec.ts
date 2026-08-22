import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import type { PrismaClient } from '../generated/prisma/client.js';
import { createPrismaClient, seedDatabase, seedRecords } from './seed.js';

let prisma: PrismaClient;

before(() => {
  prisma = createPrismaClient();
});

after(async () => {
  await prisma.$disconnect();
});

test('seed creates the expected tenant-owned records and is idempotent', async () => {
  await seedDatabase(prisma);
  await seedDatabase(prisma);

  const clinicIds = seedRecords.map(({ clinic }) => clinic.id);
  const patientIds = seedRecords.map(({ patient }) => patient.id);
  const reportTemplateIds = seedRecords.map(
    ({ reportTemplate }) => reportTemplate.id,
  );

  const [clinics, patients, reportTemplates] = await Promise.all([
    prisma.clinic.findMany({
      where: { id: { in: clinicIds } },
      orderBy: { id: 'asc' },
    }),
    prisma.patient.findMany({
      where: { id: { in: patientIds } },
      orderBy: { id: 'asc' },
    }),
    prisma.reportTemplate.findMany({
      where: { id: { in: reportTemplateIds } },
      orderBy: { id: 'asc' },
    }),
  ]);

  assert.equal(clinics.length, 2);
  assert.equal(patients.length, 2);
  assert.equal(reportTemplates.length, 2);

  for (const [index, record] of seedRecords.entries()) {
    assert.equal(clinics[index]?.name, record.clinic.name);
    assert.deepEqual(patients[index], {
      id: record.patient.id,
      clinicId: record.clinic.id,
      firstName: record.patient.firstName,
      lastName: record.patient.lastName,
      reportData: record.patient.reportData,
      createdAt: patients[index]?.createdAt,
      updatedAt: patients[index]?.updatedAt,
    });
    assert.equal(reportTemplates[index]?.clinicId, record.clinic.id);
    assert.equal(reportTemplates[index]?.name, record.reportTemplate.name);
    assert.equal(reportTemplates[index]?.schemaVersion, 1);
    assert.deepEqual(
      reportTemplates[index]?.configuration,
      record.reportTemplate.configuration,
    );
  }
});
