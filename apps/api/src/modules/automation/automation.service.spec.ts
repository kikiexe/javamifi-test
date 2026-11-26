import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AutomationStatus, OrderStatus } from '@prisma/client';
import { AutomationService } from './automation.service';

describe('AutomationService', () => {
  let prismaMock: {
    order: { updateMany: jest.Mock };
    automationLog: { findFirst: jest.Mock; update: jest.Mock };
  };
  let service: AutomationService;

  beforeEach(() => {
    prismaMock = {
      order: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      automationLog: {
        findFirst: jest.fn().mockResolvedValue({ id: 'log-1' }),
        update: jest.fn().mockResolvedValue({ id: 'log-1', status: AutomationStatus.COMPLETED }),
      },
    };
    const configService = new ConfigService({
      N8N_CALLBACK_SECRET: 'test_n8n_secret',
    });
    service = new AutomationService(prismaMock as never, configService);
  });

  it('fulfills order and marks log COMPLETED on valid n8n callback secret', async () => {
    const res = await service.handleCallback('test_n8n_secret', {
      event: 'order.paid',
      referenceId: 'RMF-20261125-ABCD',
      fulfillmentCode: 'LPA:1$smdp.roamfi.id$RMF-20261125-ABCD',
      fulfillmentNotes: 'eSIM QR ready',
    });

    expect(res.received).toBe(true);
    expect(prismaMock.order.updateMany).toHaveBeenCalledWith({
      where: { orderCode: 'RMF-20261125-ABCD' },
      data: {
        status: OrderStatus.FULFILLED,
        fulfillmentCode: 'LPA:1$smdp.roamfi.id$RMF-20261125-ABCD',
        fulfillmentNotes: 'eSIM QR ready',
      },
    });
    expect(prismaMock.automationLog.update).toHaveBeenCalled();
  });

  it('rejects n8n callback with missing or invalid secret', async () => {
    await expect(
      service.handleCallback('wrong_secret', {
        event: 'order.paid',
        referenceId: 'RMF-20261125-ABCD',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
