import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, OrderStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AutomationService } from '../automation/automation.service';
import {
  CreateArticleDto,
  CreateBannerDto,
  UpdateArticleDto,
  UpdateBannerDto,
} from './dto/cms.dto';

@Injectable()
export class CmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly automationService: AutomationService,
  ) {}

  getPublicArticles() {
    return this.prisma.cmsArticle.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: { publishedAt: 'desc' },
    });
  }

  async getArticleBySlug(slug: string) {
    const article = await this.prisma.cmsArticle.findUnique({ where: { slug } });
    if (!article) {
      throw new NotFoundException(`Article "${slug}" not found`);
    }
    return article;
  }

  getAllArticlesAdmin() {
    return this.prisma.cmsArticle.findMany({
      orderBy: { updatedAt: 'desc' },
    });
  }

  async createArticle(dto: CreateArticleDto) {
    const existing = await this.prisma.cmsArticle.findUnique({ where: { slug: dto.slug } });
    if (existing) {
      throw new ConflictException(`Article slug "${dto.slug}" already exists`);
    }

    const isPublishing = dto.status === ContentStatus.PUBLISHED;
    const article = await this.prisma.cmsArticle.create({
      data: {
        ...dto,
        status: dto.status ?? ContentStatus.DRAFT,
        publishedAt: isPublishing ? new Date() : null,
      },
    });

    if (isPublishing) {
      void this.automationService.triggerCmsPublished({
        slug: article.slug,
        title: article.title,
        category: article.category,
        excerpt: article.excerpt,
        publishedAt: (article.publishedAt ?? new Date()).toISOString(),
      });
    }

    return article;
  }

  async updateArticle(id: string, dto: UpdateArticleDto) {
    const existing = await this.prisma.cmsArticle.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Article not found');
    }

    const transitioningToPublished =
      existing.status !== ContentStatus.PUBLISHED && dto.status === ContentStatus.PUBLISHED;

    const updated = await this.prisma.cmsArticle.update({
      where: { id },
      data: {
        ...dto,
        ...(transitioningToPublished ? { publishedAt: new Date() } : {}),
      },
    });

    if (transitioningToPublished) {
      void this.automationService.triggerCmsPublished({
        slug: updated.slug,
        title: updated.title,
        category: updated.category,
        excerpt: updated.excerpt,
        publishedAt: (updated.publishedAt ?? new Date()).toISOString(),
      });
    }

    return updated;
  }

  async deleteArticle(id: string) {
    const existing = await this.prisma.cmsArticle.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Article not found');
    }
    return this.prisma.cmsArticle.delete({ where: { id } });
  }

  getActiveBanners() {
    return this.prisma.cmsBanner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  getAllBannersAdmin() {
    return this.prisma.cmsBanner.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  createBanner(dto: CreateBannerDto) {
    return this.prisma.cmsBanner.create({ data: dto });
  }

  async updateBanner(id: string, dto: UpdateBannerDto) {
    const existing = await this.prisma.cmsBanner.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Banner not found');
    }
    return this.prisma.cmsBanner.update({ where: { id }, data: dto });
  }

  async deleteBanner(id: string) {
    const existing = await this.prisma.cmsBanner.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Banner not found');
    }
    return this.prisma.cmsBanner.delete({ where: { id } });
  }

  async getDashboardStats() {
    const [totalPlans, totalOrders, paidOrders, publishedArticles, automationLogs] =
      await Promise.all([
        this.prisma.plan.count({ where: { isActive: true } }),
        this.prisma.order.count(),
        this.prisma.order.aggregate({
          where: { status: { in: [OrderStatus.PAID, OrderStatus.FULFILLED] } },
          _sum: { totalAmountIdr: true },
          _count: true,
        }),
        this.prisma.cmsArticle.count({ where: { status: ContentStatus.PUBLISHED } }),
        this.prisma.automationLog.count(),
      ]);

    return {
      activePlans: totalPlans,
      totalOrders,
      paidOrdersCount: paidOrders._count,
      grossRevenueIdr: paidOrders._sum.totalAmountIdr ?? 0,
      publishedArticles,
      automationRuns: automationLogs,
    };
  }
}
