import {
  Injectable,
  Inject,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { reportTemplateConfigSchema } from '@patient-report/shared';

import { ClinicsService } from '../clinics/clinics.service.js';
import { PrismaService } from '../database/prisma.service.js';
import type { TemplateWriteRequest } from './report-template-request.schema.js';

const CURRENT_TEMPLATE_SCHEMA_VERSION = 1;

const templateDetailSelect = {
  id: true,
  clinicId: true,
  name: true,
  schemaVersion: true,
  configuration: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class ReportTemplatesService {
  private readonly logger = new Logger(ReportTemplatesService.name);

  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(ClinicsService)
    private readonly clinicsService: ClinicsService,
  ) {}

  findAllForClinic(clinicId: string) {
    return this.prisma.reportTemplate.findMany({
      where: { clinicId },
      select: {
        id: true,
        name: true,
        schemaVersion: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOneForClinic(clinicId: string, templateId: string) {
    const template = await this.prisma.reportTemplate.findFirst({
      where: {
        id: templateId,
        clinicId,
      },
      select: templateDetailSelect,
    });

    if (!template) {
      throw new NotFoundException('Report template not found.');
    }

    return this.withValidatedConfiguration(template);
  }

  async create(clinicId: string, request: TemplateWriteRequest) {
    if (!(await this.clinicsService.exists(clinicId))) {
      throw new NotFoundException('Clinic not found.');
    }

    const template = await this.prisma.reportTemplate.create({
      data: {
        clinicId,
        name: request.name,
        schemaVersion: CURRENT_TEMPLATE_SCHEMA_VERSION,
        configuration: request.configuration,
      },
      select: templateDetailSelect,
    });

    return this.withValidatedConfiguration(template);
  }

  async update(
    clinicId: string,
    templateId: string,
    request: TemplateWriteRequest,
  ) {
    const template = await this.prisma.$transaction(async (transaction) => {
      const existingTemplate = await transaction.reportTemplate.findFirst({
        where: {
          id: templateId,
          clinicId,
        },
        select: { id: true },
      });

      if (!existingTemplate) {
        throw new NotFoundException('Report template not found.');
      }

      return transaction.reportTemplate.update({
        where: {
          id: templateId,
          clinicId,
        },
        data: {
          name: request.name,
          configuration: request.configuration,
        },
        select: templateDetailSelect,
      });
    });

    return this.withValidatedConfiguration(template);
  }

  private withValidatedConfiguration<
    T extends { id: string; configuration: unknown },
  >(template: T) {
    const configuration = reportTemplateConfigSchema.safeParse(
      template.configuration,
    );

    if (!configuration.success) {
      this.logger.error(
        `Report template ${template.id} has invalid persisted configuration: ${configuration.error.message}`,
      );
      throw new InternalServerErrorException(
        'Persisted report template configuration is invalid.',
      );
    }

    return {
      ...template,
      configuration: configuration.data,
    };
  }
}
