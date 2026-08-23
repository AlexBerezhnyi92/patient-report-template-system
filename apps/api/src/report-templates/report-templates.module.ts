import { Module } from '@nestjs/common';

import { ClinicsModule } from '../clinics/clinics.module.js';
import { ReportTemplatesController } from './report-templates.controller.js';
import { ReportTemplatesService } from './report-templates.service.js';

@Module({
  imports: [ClinicsModule],
  controllers: [ReportTemplatesController],
  providers: [ReportTemplatesService],
})
export class ReportTemplatesModule {}
