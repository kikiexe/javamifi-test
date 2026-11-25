import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ExternalService } from './external.service';

@ApiTags('External APIs')
@Controller('external')
export class ExternalController {
  constructor(private readonly externalService: ExternalService) {}

  @Get('rates')
  getExchangeRates() {
    return this.externalService.getExchangeRates();
  }

  @Get('countries/:code')
  getCountryInfo(@Param('code') code: string) {
    return this.externalService.getCountryInfo(code);
  }
}
