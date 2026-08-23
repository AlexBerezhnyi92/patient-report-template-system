import { Module } from '@nestjs/common';

import { ClinicsModule } from './clinics/clinics.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthController } from './health/health.controller.js';
import { PatientsModule } from './patients/patients.module.js';
import { ReportTemplatesModule } from './report-templates/report-templates.module.js';

@Module({
  imports: [
    DatabaseModule,
    ClinicsModule,
    PatientsModule,
    ReportTemplatesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
