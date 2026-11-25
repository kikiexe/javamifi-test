import {
  IsDateString,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: 'japan-unlimited-5g-esim' })
  @IsString()
  planSlug: string;

  @ApiProperty({ example: 'Budi Santoso' })
  @IsString()
  @MinLength(2)
  customerName: string;

  @ApiProperty({ example: 'budi@example.com' })
  @IsEmail()
  customerEmail: string;

  @ApiProperty({ example: '+6281234567890' })
  @IsString()
  @Matches(/^\+62[1-9]\d{8,12}$/, {
    message: 'customerPhone must be an Indonesian number in E.164 format (+62...)',
  })
  customerPhone: string;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-12-05' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  quantity?: number;

  @ApiPropertyOptional({ example: 'IDR' })
  @IsOptional()
  @IsString()
  currencyDisplay?: string;

  @ApiPropertyOptional({ example: 'QRIS' })
  @IsOptional()
  @IsString()
  paymentMethod?: string;
}
