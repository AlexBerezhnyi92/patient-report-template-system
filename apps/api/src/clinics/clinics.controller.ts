import { Controller, Get, Inject } from '@nestjs/common';

import { ClinicsService } from './clinics.service.js';

@Controller('clinics')
export class ClinicsController {
  constructor(
    @Inject(ClinicsService) private readonly clinicsService: ClinicsService,
  ) {}

  @Get()
  findAll() {
    return this.clinicsService.findAll();
  }
}
