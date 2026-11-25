import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import {
  MidtransNotificationDto,
  PaymentWebhookDto,
  SimulatePaymentDto,
} from './dto/payment.dto';

@ApiTags('Payments (Midtrans Snap + Built-in Sandbox)')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('sessions/:token')
  getSession(@Param('token') token: string) {
    return this.paymentsService.getSession(token);
  }

  @Post('sessions/:token/midtrans-snap')
  createMidtransSnapSession(@Param('token') token: string) {
    return this.paymentsService.createMidtransSnapSession(token);
  }

  @Post('sessions/:token/midtrans-verify')
  verifyMidtransStatus(@Param('token') token: string) {
    return this.paymentsService.verifyMidtransStatus(token);
  }

  @Post('midtrans/webhook')
  handleMidtransWebhook(@Body() dto: MidtransNotificationDto) {
    return this.paymentsService.handleMidtransWebhook(dto);
  }

  @Post('sessions/:token/simulate')
  simulateCheckout(@Param('token') token: string, @Body() dto: SimulatePaymentDto) {
    return this.paymentsService.simulateCheckout(token, dto);
  }

  @Post('webhook')
  handleWebhook(
    @Headers('x-payment-signature') signature: string | undefined,
    @Body() dto: PaymentWebhookDto,
  ) {
    return this.paymentsService.handleWebhook(signature, dto);
  }
}
