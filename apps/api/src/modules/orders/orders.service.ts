import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateOrderDto } from './dto/order.dto';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const PAYMENT_SESSION_TTL_MS = 30 * 60 * 1000;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(dto: CreateOrderDto) {
    const plan = await this.prisma.plan.findUnique({ where: { slug: dto.planSlug } });
    if (!plan || !plan.isActive) {
      throw new NotFoundException(`Active plan "${dto.planSlug}" not found`);
    }

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / MS_PER_DAY) + 1;

    if (Number.isNaN(diffDays) || diffDays < plan.minDays || diffDays > plan.maxDays) {
      throw new BadRequestException(
        `Trip duration must be between ${plan.minDays} and ${plan.maxDays} days for this plan`,
      );
    }

    const quantity = dto.quantity ?? 1;
    const totalAmountIdr = plan.pricePerDayIdr * diffDays * quantity;
    const orderCode = this.generateOrderCode();
    const sessionToken = crypto.randomBytes(20).toString('hex');

    const order = await this.prisma.order.create({
      data: {
        orderCode,
        planId: plan.id,
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        customerPhone: dto.customerPhone,
        startDate,
        endDate,
        days: diffDays,
        quantity,
        unitPriceIdr: plan.pricePerDayIdr,
        totalAmountIdr,
        currencyDisplay: (dto.currencyDisplay ?? 'IDR').toUpperCase(),
        payment: {
          create: {
            sessionToken,
            method: dto.paymentMethod ?? 'QRIS',
            amountIdr: totalAmountIdr,
            expiresAt: new Date(Date.now() + PAYMENT_SESSION_TTL_MS),
          },
        },
      },
      include: {
        plan: true,
        payment: true,
      },
    });

    return {
      order,
      checkoutPath: `/checkout/${sessionToken}`,
    };
  }

  async findByCode(orderCode: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderCode },
      include: { plan: true, payment: true },
    });

    if (!order) {
      throw new NotFoundException(`Order "${orderCode}" not found`);
    }
    return order;
  }

  findAllAdmin() {
    return this.prisma.order.findMany({
      include: { plan: true, payment: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  private generateOrderCode(): string {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
    return `RMF-${datePart}-${randomPart}`;
  }
}
