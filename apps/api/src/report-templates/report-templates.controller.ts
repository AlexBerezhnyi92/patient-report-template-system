import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';

import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  templateWriteRequestSchema,
  type TemplateWriteRequest,
} from './report-template-request.schema.js';
import { ReportTemplatesService } from './report-templates.service.js';

@Controller('clinics/:clinicId/templates')
export class ReportTemplatesController {
  constructor(
    @Inject(ReportTemplatesService)
    private readonly reportTemplatesService: ReportTemplatesService,
  ) {}

  @Get()
  findAll(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
  ) {
    return this.reportTemplatesService.findAllForClinic(clinicId);
  }

  @Get(':templateId')
  findOne(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
    @Param('templateId', new ParseUUIDPipe({ version: '4' }))
    templateId: string,
  ) {
    return this.reportTemplatesService.findOneForClinic(clinicId, templateId);
  }

  @Post()
  create(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
    @Body(new ZodValidationPipe(templateWriteRequestSchema))
    request: TemplateWriteRequest,
  ) {
    return this.reportTemplatesService.create(clinicId, request);
  }

  @Put(':templateId')
  update(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
    @Param('templateId', new ParseUUIDPipe({ version: '4' }))
    templateId: string,
    @Body(new ZodValidationPipe(templateWriteRequestSchema))
    request: TemplateWriteRequest,
  ) {
    return this.reportTemplatesService.update(clinicId, templateId, request);
  }
}
