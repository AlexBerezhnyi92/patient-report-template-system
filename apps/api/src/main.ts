import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { SYSTEM_NAME } from '@patient-report/shared';

import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);

  app.enableShutdownHooks();
  app.enableCors();
  await app.listen(port);

  console.log(`${SYSTEM_NAME} API is running on port ${port}`);
}

void bootstrap();
