import { pathToFileURL } from 'node:url';

import { PrismaPg } from '@prisma/adapter-pg';
import {
  patientReportDataSchema,
  reportTemplateConfigSchema,
} from '@patient-report/shared';
import { config } from 'dotenv';

import { PrismaClient } from '../generated/prisma/client.js';
import {
  longeviaPatientReportFixture,
  novaPatientReportFixture,
} from './fixtures/patient-reports.js';
import {
  comprehensiveHealthReportTemplateFixture,
  executiveWellnessReportTemplateFixture,
} from './fixtures/report-templates.js';

config({ path: new URL('../../../../.env', import.meta.url), quiet: true });

export const seedRecords = [
  {
    clinic: {
      id: '10000000-0000-4000-8000-000000000001',
      name: 'Longevia Health Clinic',
    },
    patient: {
      id: '20000000-0000-4000-8000-000000000001',
      firstName: 'Daniel',
      lastName: 'Carter',
      reportData: patientReportDataSchema.parse(longeviaPatientReportFixture),
    },
    reportTemplate: {
      id: '30000000-0000-4000-8000-000000000001',
      name: 'Comprehensive Health Report',
      schemaVersion: 1,
      configuration: reportTemplateConfigSchema.parse(
        comprehensiveHealthReportTemplateFixture,
      ),
    },
  },
  {
    clinic: {
      id: '10000000-0000-4000-8000-000000000002',
      name: 'Nova Wellness Center',
    },
    patient: {
      id: '20000000-0000-4000-8000-000000000002',
      firstName: 'Emma',
      lastName: 'Wilson',
      reportData: patientReportDataSchema.parse(novaPatientReportFixture),
    },
    reportTemplate: {
      id: '30000000-0000-4000-8000-000000000002',
      name: 'Executive Wellness Report',
      schemaVersion: 1,
      configuration: reportTemplateConfigSchema.parse(
        executiveWellnessReportTemplateFixture,
      ),
    },
  },
];

export function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is required to connect to PostgreSQL.');
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}

export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    for (const record of seedRecords) {
      await transaction.clinic.upsert({
        where: { id: record.clinic.id },
        update: { name: record.clinic.name },
        create: record.clinic,
      });

      await transaction.patient.upsert({
        where: { id: record.patient.id },
        update: {
          clinicId: record.clinic.id,
          firstName: record.patient.firstName,
          lastName: record.patient.lastName,
          reportData: record.patient.reportData,
        },
        create: {
          ...record.patient,
          clinicId: record.clinic.id,
        },
      });

      await transaction.reportTemplate.upsert({
        where: { id: record.reportTemplate.id },
        update: {
          clinicId: record.clinic.id,
          name: record.reportTemplate.name,
          schemaVersion: record.reportTemplate.schemaVersion,
          configuration: record.reportTemplate.configuration,
        },
        create: {
          ...record.reportTemplate,
          clinicId: record.clinic.id,
        },
      });
    }
  });
}

async function main(): Promise<void> {
  const prisma = createPrismaClient();

  try {
    await seedDatabase(prisma);
    console.log(
      `Seeded ${seedRecords.length} clinics with one patient and one report template each.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const entryPoint = process.argv[1];

if (entryPoint && import.meta.url === pathToFileURL(entryPoint).href) {
  await main();
}
