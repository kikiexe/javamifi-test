import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SimulatedOutcome {
  PAID = 'PAID',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export class SimulatePaymentDto {
  @ApiProperty({ enum: SimulatedOutcome, example: SimulatedOutcome.PAID })
  @IsEnum(SimulatedOutcome)
  outcome: SimulatedOutcome;

  @ApiPropertyOptional({ example: 'QRIS' })
  @IsOptional()
  @IsString()
  method?: string;
}

export class PaymentWebhookDto {
  @ApiProperty({ example: 'session-token-hex' })
  @IsString()
  sessionToken: string;

  @ApiProperty({ enum: SimulatedOutcome })
  @IsEnum(SimulatedOutcome)
  status: SimulatedOutcome;

  @ApiProperty({ example: 'MOCK-TX-901283' })
  @IsString()
  externalReference: string;

  @ApiPropertyOptional({ example: 'QRIS' })
  @IsOptional()
  @IsString()
  method?: string;
}

export class MidtransNotificationDto {
  @ApiProperty({ example: 'RMF-20261125-AB12-17325' })
  @IsString()
  order_id: string;

  @ApiProperty({ example: '200' })
  @IsString()
  status_code: string;

  @ApiProperty({ example: '1513000.00' })
  @IsString()
  gross_amount: string;

  @ApiProperty({ example: 'sha512-signature-hex' })
  @IsString()
  signature_key: string;

  @ApiProperty({ example: 'settlement' })
  @IsString()
  transaction_status: string;

  @ApiPropertyOptional({ example: 'accept' })
  @IsOptional()
  @IsString()
  fraud_status?: string;

  @ApiPropertyOptional({ example: 'qris' })
  @IsOptional()
  @IsString()
  payment_type?: string;
}
