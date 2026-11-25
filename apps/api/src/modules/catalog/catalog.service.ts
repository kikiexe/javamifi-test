import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PlanType } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreatePlanDto, UpdatePlanDto } from './dto/plan.dto';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  findAllPublic(type?: PlanType, search?: string) {
    return this.prisma.plan.findMany({
      where: {
        isActive: true,
        ...(type ? { type } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { destination: { contains: search, mode: 'insensitive' } },
                { countryCode: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { pricePerDayIdr: 'asc' }],
    });
  }

  findAllAdmin() {
    return this.prisma.plan.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBySlug(slug: string) {
    const plan = await this.prisma.plan.findUnique({ where: { slug } });
    if (!plan) {
      throw new NotFoundException(`Plan "${slug}" not found`);
    }
    return plan;
  }

  async create(dto: CreatePlanDto) {
    const existing = await this.prisma.plan.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Slug "${dto.slug}" already exists`);
    }

    return this.prisma.plan.create({
      data: {
        ...dto,
        countryCode: dto.countryCode.toUpperCase(),
        features: dto.features ?? [],
      },
    });
  }

  async update(id: string, dto: UpdatePlanDto) {
    const existing = await this.prisma.plan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Plan not found');
    }

    return this.prisma.plan.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.countryCode ? { countryCode: dto.countryCode.toUpperCase() } : {}),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.plan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Plan not found');
    }

    return this.prisma.plan.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
