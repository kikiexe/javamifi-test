import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { MidtransService } from './midtrans.service';
import { PaymentsService } from './payments.service';
import { PaymentWebhookDto, SimulatedOutcome } from './dto/payment.dto';

describe('PaymentsService', () => {
  const mockPrisma = {
    payment: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    order: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockAutomation = {
    triggerOrderPaid: jest.fn(),
  };

  const config = new ConfigService({
    PAYMENT_WEBHOOK_SECRET: 'unit_test_hmac_secret',
    MIDTRANS_SERVER_KEY: 'SB-Mid-server-test123',
    MIDTRANS_CLIENT_KEY: 'SB-Mid-client-test123',
  });

  const midtransService = new MidtransService(config);

  const service = new PaymentsService(
    mockPrisma as never,
    config,
    mockAutomation as never,
    midtransService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('signs and verifies webhook payloads with HMAC-SHA256', () => {
    const payload: PaymentWebhookDto = {
      sessionToken: 'tok_123',
      status: SimulatedOutcome.PAID,
      externalReference: 'MOCK-GW-ABCD',
    };

    const sig = service.signPayload(payload);
    expect(service.verifySignature(payload, sig)).toBe(true);
    expect(service.verifySignature(payload, 'invalid-signature')).toBe(false);
  });

  it('verifies official Midtrans SHA-512 notification signatures', () => {
    const order_id = 'RMF-20261125-0001-AB12';
    const status_code = '200';
    const gross_amount = '180000.00';
    const signature_key = crypto
      .createHash('sha512')
      .update(`${order_id}${status_code}${gross_amount}SB-Mid-server-test123`)
      .digest('hex');

    expect(
      service.verifyMidtransSignature({
        order_id,
        status_code,
        gross_amount,
        signature_key,
      }),
    ).toBe(true);

    expect(
      service.verifyMidtransSignature({
        order_id,
        status_code,
        gross_amount,
        signature_key: 'tampered_signature',
      }),
    ).toBe(false);
  });

  it('rejects webhooks with invalid signature', async () => {
    await expect(
      service.handleWebhook('bad_sig', {
        sessionToken: 'tok_123',
        status: SimulatedOutcome.PAID,
        externalReference: 'MOCK-GW-ABCD',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('enforces idempotency when payment is already finalized', async () => {
    const payload: PaymentWebhookDto = {
      sessionToken: 'tok_already_paid',
      status: SimulatedOutcome.PAID,
      externalReference: 'MOCK-GW-9999',
    };
    const sig = service.signPayload(payload);

    mockPrisma.payment.findUnique.mockResolvedValue({
      id: 'pay_1',
      status: PaymentStatus.PAID,
      order: { orderCode: 'RMF-20261125-0001', status: OrderStatus.PAID },
    });

    const result = await service.handleWebhook(sig, payload);
    expect(result.idempotent).toBe(true);
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    expect(mockAutomation.triggerOrderPaid).not.toHaveBeenCalled();
  });
});
