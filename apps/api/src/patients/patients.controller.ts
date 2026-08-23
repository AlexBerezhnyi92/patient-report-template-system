import { Controller, Get, Inject, Param, ParseUUIDPipe } from '@nestjs/common';

import { PatientsService } from './patients.service.js';

@Controller('clinics/:clinicId/patients')
export class PatientsController {
  constructor(
    @Inject(PatientsService) private readonly patientsService: PatientsService,
  ) {}

  @Get()
  findAll(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
  ) {
    return this.patientsService.findAllForClinic(clinicId);
  }

  @Get(':patientId')
  findOne(
    @Param('clinicId', new ParseUUIDPipe({ version: '4' })) clinicId: string,
    @Param('patientId', new ParseUUIDPipe({ version: '4' })) patientId: string,
  ) {
    return this.patientsService.findOneForClinic(clinicId, patientId);
  }
}
