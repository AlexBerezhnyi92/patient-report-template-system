import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { config } from 'dotenv';
import { defineConfig, env } from 'prisma/config';

const apiDirectory = fileURLToPath(new URL('.', import.meta.url));

config({ path: resolve(apiDirectory, '../../.env'), quiet: true });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx src/database/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
