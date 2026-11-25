import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AutomationService } from '../automation/automation.service';
import { MidtransService } from './midtrans.service';
import {
  MidtransNotificationDto,
  PaymentWebhookDto,
  SimulatePaymentDto,
  SimulatedOutcome,
} from './dto/payment.dto';

interface PaymentWithOrderPlan {
  id: string;
  orderId: string;
  method: string;
  order: {
    orderCode: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    days: number;
    quantity: number;
    totalAmountIdr: number;
    plan: { name: string; type: string; destination: string };
  };
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly automationService: AutomationService,
    private readonly midtransService: MidtransService,
  ) {}

  isMidtransConfigured(): boolean {
    return this.midtransService.isMidtransConfigured();
  }

  private async findPaymentWithOrderOrThrow(sessionToken: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { sessionToken },
      include: { order: { include: { plan: true } } },
    });
    if (!payment) throw new NotFoundException('Payment session not found');
    return payment;
  }

  async getSession(sessionToken: string) {
    const payment = await this.findPaymentWithOrderOrThrow(sessionToken);
    const cfg = this.midtransService.isMidtransConfigured();
    return {
      ...payment,
      midtransConfigured: cfg,
      midtransClientKey: cfg ? this.midtransService.midtransClientKey : null,
      midtransSnapJsUrl: this.midtransService.midtransSnapJsUrl,
    };
  }

  async createMidtransSnapSession(sessionToken: string) {
    const payment = await this.findPaymentWithOrderOrThrow(sessionToken);
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException(`Payment session is already ${payment.status}`);
    }

    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const midtransOrderId = `${payment.order.orderCode}-${suffix}`;

    const snapResult = await this.midtransService.createSnapTransaction({
      midtransOrderId,
      grossAmount: payment.amountIdr,
      itemDetails: [{
        id: payment.order.plan.slug.slice(0, 45),
        price: payment.order.unitPriceIdr,
        quantity: payment.order.days * payment.order.quantity,
        name: `${payment.order.plan.name} (${payment.order.days}d)`.slice(0, 48),
      }],
      customerDetails: {
        firstName: payment.order.customerName,
        email: payment.order.customerEmail,
        phone: payment.order.customerPhone,
      },
    });

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { provider: 'MIDTRANS_SNAP', externalReference: midtransOrderId },
    });

    return {
      snapToken: snapResult.token,
      redirectUrl: snapResult.redirectUrl,
      midtransOrderId,
      clientKey: this.midtransService.midtransClientKey,
    };
  }

  async verifyMidtransStatus(sessionToken: string) {
    const payment = await this.findPaymentWithOrderOrThrow(sessionToken);
    if (payment.status !== PaymentStatus.PENDING) {
      return { orderCode: payment.order.orderCode, paymentStatus: payment.status, orderStatus: payment.order.status };
    }

    const midtransOrderId = payment.externalReference;
    if (!midtransOrderId) {
      throw new BadRequestException('No Midtrans transaction reference found for this session');
    }

    const data = await this.midtransService.fetchTransactionStatus(midtransOrderId);
    const txStatus = data.transaction_status ?? 'pending';
    const method = (data.payment_type ?? payment.method).toUpperCase();

    const outcome = this.midtransService.mapTransactionStatusToOutcome(txStatus);
    if (outcome) {
      return this.finalizePaymentOutcome(payment, outcome, midtransOrderId, method);
    }

    return {
      orderCode: payment.order.orderCode,
      paymentStatus: payment.status,
      orderStatus: payment.order.status,
      midtransTransactionStatus: txStatus,
    };
  }

  async handleMidtransWebhook(dto: MidtransNotificationDto) {
    if (!this.verifyMidtransSignature(dto)) {
      throw new UnauthorizedException('Invalid Midtrans SHA-512 signature_key');
    }

    const baseOrderCode = dto.order_id.split('-').slice(0, 3).join('-');
    const order = await this.prisma.order.findUnique({
      where: { orderCode: baseOrderCode },
      include: { plan: true, payment: true },
    });

    if (!order || !order.payment) {
      throw new NotFoundException(`Order for Midtrans order_id "${dto.order_id}" not found`);
    }

    if (order.payment.status !== PaymentStatus.PENDING) {
      return {
        idempotent: true,
        orderCode: order.orderCode,
        paymentStatus: order.payment.status,
      };
    }

    const method = (dto.payment_type ?? order.payment.method).toUpperCase();
    const outcome = this.midtransService.mapTransactionStatusToOutcome(dto.transaction_status);
    if (outcome) {
      return this.finalizePaymentOutcome({ ...order.payment, order }, outcome, dto.order_id, method);
    }

    return {
      idempotent: false,
      orderCode: order.orderCode,
      paymentStatus: order.payment.status,
    };
  }

  verifyMidtransSignature(
    dto: Pick<MidtransNotificationDto, 'order_id' | 'status_code' | 'gross_amount' | 'signature_key'>,
  ): boolean {
    return this.midtransService.verifyNotificationSignature(dto);
  }

  async simulateCheckout(sessionToken: string, dto: SimulatePaymentDto) {
    const payment = await this.getSession(sessionToken);
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException(`Payment session already finalized with status ${payment.status}`);
    }

    const webhookPayload: PaymentWebhookDto = {
      sessionToken,
      status: dto.outcome,
      externalReference: `MOCK-GW-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      method: dto.method ?? payment.method,
    };

    const signature = this.signPayload(webhookPayload);
    const result = await this.handleWebhook(signature, webhookPayload);
    return { ...result, simulatedSignature: signature };
  }

  async handleWebhook(signatureHeader: string | undefined, dto: PaymentWebhookDto) {
    if (!signatureHeader || !this.verifySignature(dto, signatureHeader)) {
      throw new UnauthorizedException('Invalid payment webhook HMAC signature');
    }

    const payment = await this.findPaymentWithOrderOrThrow(dto.sessionToken);
    if (payment.status !== PaymentStatus.PENDING) {
      return {
        idempotent: true,
        orderCode: payment.order.orderCode,
        paymentStatus: payment.status,
        orderStatus: payment.order.status,
      };
    }

    return this.finalizePaymentOutcome(payment, dto.status, dto.externalReference, dto.method ?? payment.method);
  }

  private async finalizePaymentOutcome(
    payment: PaymentWithOrderPlan,
    outcome: SimulatedOutcome,
    externalReference: string,
    method: string,
  ) {
    const nextPaymentStatus = outcome === SimulatedOutcome.PAID ? PaymentStatus.PAID : outcome === SimulatedOutcome.FAILED ? PaymentStatus.FAILED : PaymentStatus.EXPIRED;
    const nextOrderStatus = outcome === SimulatedOutcome.PAID ? OrderStatus.PAID : outcome === SimulatedOutcome.FAILED ? OrderStatus.FAILED : OrderStatus.EXPIRED;
    const paidAt = outcome === SimulatedOutcome.PAID ? new Date() : null;

    const [updatedPayment, updatedOrder] = await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: nextPaymentStatus, externalReference, method, paidAt },
      }),
      this.prisma.order.update({
        where: { id: payment.orderId },
        data: { status: nextOrderStatus },
      }),
    ]);

    let automationLogId: string | null = null;
    if (outcome === SimulatedOutcome.PAID) {
      const log = await this.automationService.triggerOrderPaid({
        orderCode: payment.order.orderCode,
        planName: payment.order.plan.name,
        planType: payment.order.plan.type,
        destination: payment.order.plan.destination,
        customerName: payment.order.customerName,
        customerEmail: payment.order.customerEmail,
        customerPhone: payment.order.customerPhone,
        days: payment.order.days,
        quantity: payment.order.quantity,
        totalAmountIdr: payment.order.totalAmountIdr,
        paidAt: (paidAt ?? new Date()).toISOString(),
      });
      automationLogId = log.id;
    }

    const refreshedOrder = await this.prisma.order.findUnique({ where: { id: payment.orderId } });

    return {
      idempotent: false,
      orderCode: updatedOrder.orderCode,
      paymentStatus: updatedPayment.status,
      orderStatus: refreshedOrder?.status ?? updatedOrder.status,
      externalReference: updatedPayment.externalReference,
      automationLogId,
    };
  }

  signPayload(payload: PaymentWebhookDto): string {
    const secret = this.config.get<string>('PAYMENT_WEBHOOK_SECRET', 'roamfi_mock_payment_hmac_secret');
    return crypto.createHmac('sha256', secret).update(`${payload.sessionToken}:${payload.status}:${payload.externalReference}`).digest('hex');
  }

  verifySignature(payload: PaymentWebhookDto, receivedSignature: string): boolean {
    const expected = this.signPayload(payload);
    const expectedBuf = Buffer.from(expected, 'utf8');
    const receivedBuf = Buffer.from(receivedSignature, 'utf8');
    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  }
}
