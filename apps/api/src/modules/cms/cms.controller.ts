import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CmsService } from './cms.service';
import {
  CreateArticleDto,
  CreateBannerDto,
  UpdateArticleDto,
  UpdateBannerDto,
} from './dto/cms.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('CMS')
@Controller('cms')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('articles')
  getPublicArticles() {
    return this.cmsService.getPublicArticles();
  }

  @Get('articles/:slug')
  getArticleBySlug(@Param('slug') slug: string) {
    return this.cmsService.getArticleBySlug(slug);
  }

  @Get('banners')
  getActiveBanners() {
    return this.cmsService.getActiveBanners();
  }

  @Get('admin/stats')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getDashboardStats() {
    return this.cmsService.getDashboardStats();
  }

  @Get('admin/articles')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAllArticlesAdmin() {
    return this.cmsService.getAllArticlesAdmin();
  }

  @Post('admin/articles')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  createArticle(@Body() dto: CreateArticleDto) {
    return this.cmsService.createArticle(dto);
  }

  @Patch('admin/articles/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateArticle(@Param('id') id: string, @Body() dto: UpdateArticleDto) {
    return this.cmsService.updateArticle(id, dto);
  }

  @Delete('admin/articles/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deleteArticle(@Param('id') id: string) {
    return this.cmsService.deleteArticle(id);
  }

  @Get('admin/banners')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAllBannersAdmin() {
    return this.cmsService.getAllBannersAdmin();
  }

  @Post('admin/banners')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  createBanner(@Body() dto: CreateBannerDto) {
    return this.cmsService.createBanner(dto);
  }

  @Patch('admin/banners/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateBanner(@Param('id') id: string, @Body() dto: UpdateBannerDto) {
    return this.cmsService.updateBanner(id, dto);
  }

  @Delete('admin/banners/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deleteBanner(@Param('id') id: string) {
    return this.cmsService.deleteBanner(id);
  }
}
