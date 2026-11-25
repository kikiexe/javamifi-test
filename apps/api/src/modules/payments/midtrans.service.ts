import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { MidtransNotificationDto, SimulatedOutcome } from './dto/payment.dto';

export interface MidtransSnapTransactionParams {
  midtransOrderId: string;
  grossAmount: number;
  itemDetails: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
  customerDetails: {
    firstName: string;
    email: string;
    phone: string;
  };
}

@Injectable()
export class MidtransService {
  private readonly logger = new Logger(MidtransService.name);

  constructor(private readonly config: ConfigService) {}

  private get serverKey(): string {
    return (
      this.config.get<string>('MIDTRANS_SERVER_KEY') ??
      this.config.get<string>('SERVER_KEY') ??
      ''
    ).trim();
  }

  get midtransClientKey(): string {
    return (
      this.config.get<string>('MIDTRANS_CLIENT_KEY') ??
      this.config.get<string>('CLIENT_KEY') ??
      ''
    ).trim();
  }

  get isMidtransProduction(): boolean {
    return this.config.get<string>('MIDTRANS_IS_PRODUCTION') === 'true';
  }

  get midtransSnapJsUrl(): string {
    return this.isMidtransProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
  }

  isMidtransConfigured(): boolean {
    return Boolean(this.serverKey && this.midtransClientKey);
  }

  private getAuthHeader(): string {
    return Buffer.from(`${this.serverKey}:`).toString('base64');
  }

  async createSnapTransaction(params: MidtransSnapTransactionParams) {
    if (!this.isMidtransConfigured()) {
      throw new BadRequestException(
        'Midtrans Server Key and Client Key are not configured in .env',
      );
    }

    const snapEndpoint = this.isMidtransProduction
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    const payload = {
      transaction_details: {
        order_id: params.midtransOrderId,
        gross_amount: params.grossAmount,
      },
      item_details: params.itemDetails,
      customer_details: {
        first_name: params.customerDetails.firstName,
        email: params.customerDetails.email,
        phone: params.customerDetails.phone,
      },
    };

    const response = await fetch(snapEndpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${this.getAuthHeader()}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
      token?: string;
      redirect_url?: string;
      error_messages?: string[];
    };

    if (!response.ok || !data.token) {
      const reason = data.error_messages?.join(', ') || `Midtrans HTTP ${response.status}`;
      this.logger.error(`Midtrans Snap creation failed: ${reason}`);
      throw new BadRequestException(`Midtrans Snap error: ${reason}`);
    }

    return {
      token: data.token,
      redirectUrl: data.redirect_url,
    };
  }

  async fetchTransactionStatus(midtransOrderId: string) {
    if (!this.isMidtransConfigured()) {
      throw new BadRequestException('No Midtrans transaction reference found for this session');
    }

    const statusUrl = this.isMidtransProduction
      ? `https://api.midtrans.com/v2/${encodeURIComponent(midtransOrderId)}/status`
      : `https://api.sandbox.midtrans.com/v2/${encodeURIComponent(midtransOrderId)}/status`;

    const response = await fetch(statusUrl, {
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${this.getAuthHeader()}`,
      },
    });

    return (await response.json()) as {
      transaction_status?: string;
      fraud_status?: string;
      payment_type?: string;
    };
  }

  verifyNotificationSignature(
    dto: Pick<
      MidtransNotificationDto,
      'order_id' | 'status_code' | 'gross_amount' | 'signature_key'
    >,
  ): boolean {
    const raw = `${dto.order_id}${dto.status_code}${dto.gross_amount}${this.serverKey}`;
    const expected = crypto.createHash('sha512').update(raw).digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const receivedBuf = Buffer.from(dto.signature_key ?? '', 'utf8');
    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  }

  mapTransactionStatusToOutcome(txStatus?: string): SimulatedOutcome | null {
    if (txStatus === 'capture' || txStatus === 'settlement') {
      return SimulatedOutcome.PAID;
    }
    if (txStatus === 'deny' || txStatus === 'cancel') {
      return SimulatedOutcome.FAILED;
    }
    if (txStatus === 'expire') {
      return SimulatedOutcome.EXPIRED;
    }
    return null;
  }
}
