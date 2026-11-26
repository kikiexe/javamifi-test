import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  const mockPlan = {
    id: 'plan-jp-1',
    slug: 'japan-unlimited-5g-esim',
    name: 'Japan Unlimited 5G eSIM',
    pricePerDayIdr: 45000,
    minDays: 3,
    maxDays: 30,
    isActive: true,
  };

  let prismaMock: {
    plan: { findUnique: jest.Mock };
    order: { create: jest.Mock; findUnique: jest.Mock };
  };
  let service: OrdersService;

  beforeEach(() => {
    prismaMock = {
      plan: {
        findUnique: jest.fn().mockResolvedValue(mockPlan),
      },
      order: {
        create: jest.fn().mockImplementation(({ data }) =>
          Promise.resolve({
            id: 'order-1',
            ...data,
            plan: mockPlan,
            payment: data.payment.create,
          }),
        ),
        findUnique: jest.fn(),
      },
    };
    service = new OrdersService(prismaMock as never);
  });

  it('computes inclusive trip duration and server-side total price accurately', async () => {
    const result = await service.createOrder({
      planSlug: 'japan-unlimited-5g-esim',
      customerName: 'Budi Santoso',
      customerEmail: 'budi@roamfi.id',
      customerPhone: '+6281234567890',
      startDate: '2026-12-01',
      endDate: '2026-12-05',
      quantity: 2,
    });

    expect(result.order.days).toBe(5);
    expect(result.order.totalAmountIdr).toBe(450000);
    expect(result.checkoutPath).toMatch(/^\/checkout\/[a-f0-9]{40}$/);
  });

  it('rejects trip duration shorter than plan minDays', async () => {
    await expect(
      service.createOrder({
        planSlug: 'japan-unlimited-5g-esim',
        customerName: 'Budi Santoso',
        customerEmail: 'budi@roamfi.id',
        customerPhone: '+6281234567890',
        startDate: '2026-12-01',
        endDate: '2026-12-02',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects order creation when plan is inactive or missing', async () => {
    prismaMock.plan.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.createOrder({
        planSlug: 'unknown-plan',
        customerName: 'Budi Santoso',
        customerEmail: 'budi@roamfi.id',
        customerPhone: '+6281234567890',
        startDate: '2026-12-01',
        endDate: '2026-12-05',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
