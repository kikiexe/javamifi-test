import { PlanType } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePlanDto {
  @ApiProperty({ example: 'thailand-unlimited-esim' })
  @IsString()
  slug: string;

  @ApiProperty({ example: 'Thailand Unlimited 5G eSIM' })
  @IsString()
  name: string;

  @ApiProperty({ enum: PlanType })
  @IsEnum(PlanType)
  type: PlanType;

  @ApiProperty({ example: 'TH' })
  @IsString()
  @Length(2, 2)
  countryCode: string;

  @ApiProperty({ example: 'Thailand' })
  @IsString()
  destination: string;

  @ApiProperty({ example: 'Unlimited 5G' })
  @IsString()
  dataQuota: string;

  @ApiProperty({ example: '5G via AIS' })
  @IsString()
  speedSpec: string;

  @ApiProperty({ example: 35000 })
  @IsInt()
  @Min(1000)
  pricePerDayIdr: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minDays?: number;

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxDays?: number;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePlanDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(PlanType)
  type?: PlanType;

  @IsOptional()
  @IsString()
  @Length(2, 2)
  countryCode?: string;

  @IsOptional()
  @IsString()
  destination?: string;

  @IsOptional()
  @IsString()
  dataQuota?: string;

  @IsOptional()
  @IsString()
  speedSpec?: string;

  @IsOptional()
  @IsInt()
  @Min(1000)
  pricePerDayIdr?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  minDays?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxDays?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
