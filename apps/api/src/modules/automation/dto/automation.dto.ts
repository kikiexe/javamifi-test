import { IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AutomationCallbackDto {
  @ApiProperty({ example: 'order.paid' })
  @IsString()
  event: string;

  @ApiProperty({ example: 'RMF-20261125-AB12' })
  @IsString()
  referenceId: string;

  @ApiPropertyOptional({ example: 'LPA:1$smdp.roamfi.id$JP-5G-99281' })
  @IsOptional()
  @IsString()
  fulfillmentCode?: string;

  @ApiPropertyOptional({ example: 'Provisioned via n8n eSIM fulfillment workflow' })
  @IsOptional()
  @IsString()
  fulfillmentNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
