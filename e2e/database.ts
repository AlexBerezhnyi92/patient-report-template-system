import type { PrismaClient } from '../apps/api/src/generated/prisma/client.js';

export const E2E_TEMPLATE_PREFIX = 'E2E acceptance - ';

export async function removeE2ETemplates(prisma: PrismaClient): Promise<void> {
  await prisma.reportTemplate.deleteMany({
    where: { name: { startsWith: E2E_TEMPLATE_PREFIX } },
  });
}
