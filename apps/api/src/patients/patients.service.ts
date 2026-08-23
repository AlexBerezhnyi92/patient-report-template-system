import {
  Injectable,
  Inject,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { patientReportDataSchema } from '@patient-report/shared';

import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class PatientsService {
  private readonly logger = new Logger(PatientsService.name);

  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  findAllForClinic(clinicId: string) {
    return this.prisma.patient.findMany({
      where: { clinicId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
  }

  async findOneForClinic(clinicId: string, patientId: string) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        id: patientId,
        clinicId,
      },
      select: {
        id: true,
        clinicId: true,
        firstName: true,
        lastName: true,
        reportData: true,
      },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found.');
    }

    const reportData = patientReportDataSchema.safeParse(patient.reportData);

    if (!reportData.success) {
      this.logger.error(
        `Patient ${patient.id} has invalid persisted report data: ${reportData.error.message}`,
      );
      throw new InternalServerErrorException(
        'Persisted patient report data is invalid.',
      );
    }

    return {
      ...patient,
      reportData: reportData.data,
    };
  }
}
