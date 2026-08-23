import {
  createPrismaClient,
  seedDatabase,
} from '../apps/api/src/database/seed.js';
import { removeE2ETemplates } from './database.js';

export default async function globalSetup(): Promise<void> {
  const prisma = createPrismaClient();

  try {
    await removeE2ETemplates(prisma);
    await seedDatabase(prisma);
  } finally {
    await prisma.$disconnect();
  }
}
