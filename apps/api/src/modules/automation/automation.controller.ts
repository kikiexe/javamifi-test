import { Body, Controller, Get, Headers, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AutomationService } from './automation.service';
import { AutomationCallbackDto } from './dto/automation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Automation (n8n)')
@Controller('automation')
export class AutomationController {
  constructor(private readonly automationService: AutomationService) {}

  @Post('callback')
  handleCallback(
    @Headers('x-n8n-secret') secret: string | undefined,
    @Body() dto: AutomationCallbackDto,
  ) {
    return this.automationService.handleCallback(secret, dto);
  }

  @Get('logs')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  listLogs() {
    return this.automationService.listLogs();
  }

  @Post('logs/:id/retry')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  retryLog(@Param('id') id: string) {
    return this.automationService.retryLog(id);
  }
}
