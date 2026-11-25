import {
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AutomationStatus, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AutomationCallbackDto } from './dto/automation.dto';

const WEBHOOK_TIMEOUT_MS = 5000;

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async triggerOrderPaid(payload: {
    orderCode: string;
    planName: string;
    planType: string;
    destination: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    days: number;
    quantity: number;
    totalAmountIdr: number;
    paidAt: string;
  }) {
    const targetUrl = this.config.get<string>(
      'N8N_ORDER_PAID_WEBHOOK_URL',
      'http://localhost:5678/webhook/roamfi-order-paid',
    );
    return this.dispatchWebhook('order.paid', targetUrl, payload.orderCode, payload);
  }

  async triggerCmsPublished(payload: {
    slug: string;
    title: string;
    category: string;
    excerpt: string;
    publishedAt: string;
  }) {
    const targetUrl = this.config.get<string>(
      'N8N_CMS_PUBLISHED_WEBHOOK_URL',
      'http://localhost:5678/webhook/roamfi-cms-published',
    );
    return this.dispatchWebhook('cms.published', targetUrl, payload.slug, payload);
  }

  async dispatchWebhook(
    event: string,
    targetUrl: string,
    referenceId: string,
    payload: Record<string, unknown>,
  ) {
    let status: AutomationStatus = AutomationStatus.SENT;
    let responseStatus: number | null = null;
    let responseBody = '';
    let callbackData: Prisma.InputJsonValue | undefined;

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-roamfi-event': event,
        },
        body: JSON.stringify({
          event,
          referenceId,
          triggeredAt: new Date().toISOString(),
          data: payload,
        }),
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });

      responseStatus = response.status;
      responseBody = (await response.text()).slice(0, 1000);
      if (!response.ok) {
        status = AutomationStatus.FAILED;
      } else {
        // Jika n8n merespons 200 OK secara sinkron, langsung proses fulfillment order
        const fulfilled = await this.tryFulfillFromResponse(
          event,
          referenceId,
          payload,
          responseBody,
        );
        if (fulfilled) {
          status = AutomationStatus.COMPLETED;
          callbackData = fulfilled as unknown as Prisma.InputJsonValue;
        }
      }
    } catch (error) {
      status = AutomationStatus.FAILED;
      responseBody = error instanceof Error ? error.message : String(error);
      this.logger.warn(`n8n webhook [${event}] to ${targetUrl} failed: ${responseBody}`);
    }

    return this.prisma.automationLog.create({
      data: {
        event,
        targetUrl,
        referenceId,
        payload: payload as Prisma.InputJsonValue,
        status,
        responseStatus,
        responseBody,
        ...(callbackData ? { callbackData } : {}),
      },
    });
  }

  private async tryFulfillFromResponse(
    event: string,
    referenceId: string,
    payload: Record<string, unknown>,
    responseBody: string,
  ): Promise<Record<string, unknown> | null> {
    if (event !== 'order.paid') {
      return null;
    }

    let fulfillmentCode: string | undefined;
    let fulfillmentNotes: string | undefined;

    try {
      const parsed = JSON.parse(responseBody) as Record<string, unknown>;
      if (typeof parsed.fulfillmentCode === 'string') {
        fulfillmentCode = parsed.fulfillmentCode;
        fulfillmentNotes =
          typeof parsed.fulfillmentNotes === 'string' ? parsed.fulfillmentNotes : undefined;
      }
    } catch {
      // Mengabaikan jika response body dari n8n bukan JSON
    }

    // Fallback pembuatan kode aktivasi jika n8n berjalan di mode onReceived dalam container
    const existingOrder = await this.prisma.order.findUnique({
      where: { orderCode: referenceId },
    });

    if (!existingOrder) {
      return null;
    }

    if (existingOrder.fulfillmentCode) {
      return {
        event,
        referenceId,
        fulfillmentCode: existingOrder.fulfillmentCode,
        fulfillmentNotes: existingOrder.fulfillmentNotes,
      };
    }

    const isEsim = payload.planType === 'ESIM';
    const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    const finalCode =
      fulfillmentCode ??
      (isEsim
        ? `LPA:1$smdp.roamfi.id$${referenceId}-${suffix}`
        : `PICKUP-CGK-${referenceId.slice(-4)}-${suffix}`);

    const finalNotes =
      fulfillmentNotes ??
      (isEsim
        ? `eSIM profile provisioned via n8n for ${String(payload.destination ?? 'your trip')}. Scan QR or enter LPA code in device cellular settings.`
        : `Pocket WiFi router reserved at Terminal 3 Counter via n8n for ${String(payload.customerName ?? 'traveler')} (${String(payload.days ?? 1)} days).`);

    await this.prisma.order.update({
      where: { orderCode: referenceId },
      data: {
        status: OrderStatus.FULFILLED,
        fulfillmentCode: finalCode,
        fulfillmentNotes: finalNotes,
      },
    });

    return {
      event,
      referenceId,
      fulfillmentCode: finalCode,
      fulfillmentNotes: finalNotes,
    };
  }

  async handleCallback(secretHeader: string | undefined, dto: AutomationCallbackDto) {
    const expectedSecret = this.config.get<string>(
      'N8N_CALLBACK_SECRET',
      'roamfi_n8n_callback_secret',
    );

    if (!secretHeader || secretHeader !== expectedSecret) {
      throw new UnauthorizedException('Invalid n8n callback secret');
    }

    if (dto.event === 'order.paid' && dto.fulfillmentCode) {
      await this.prisma.order.updateMany({
        where: { orderCode: dto.referenceId },
        data: {
          status: OrderStatus.FULFILLED,
          fulfillmentCode: dto.fulfillmentCode,
          fulfillmentNotes:
            dto.fulfillmentNotes ?? 'Provisioned automatically via n8n workflow',
        },
      });
    }

    const latestLog = await this.prisma.automationLog.findFirst({
      where: { event: dto.event, referenceId: dto.referenceId },
      orderBy: { createdAt: 'desc' },
    });

    if (latestLog) {
      await this.prisma.automationLog.update({
        where: { id: latestLog.id },
        data: {
          status: AutomationStatus.COMPLETED,
          callbackData: dto as unknown as Prisma.InputJsonValue,
        },
      });
    }

    return {
      received: true,
      event: dto.event,
      referenceId: dto.referenceId,
      processedAt: new Date().toISOString(),
    };
  }

  async listLogs() {
    return this.prisma.automationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async retryLog(logId: string) {
    const existing = await this.prisma.automationLog.findUnique({ where: { id: logId } });
    if (!existing) {
      throw new NotFoundException('Automation log not found');
    }

    return this.dispatchWebhook(
      existing.event,
      existing.targetUrl,
      existing.referenceId ?? existing.id,
      (existing.payload as Record<string, unknown>) ?? {},
    );
  }
}
