export type PlanType = 'ESIM' | 'POCKET_WIFI';
export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'FULFILLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED';
export type ContentStatus = 'DRAFT' | 'PUBLISHED';
export type AutomationStatus = 'SENT' | 'FAILED' | 'COMPLETED';

export interface Plan {
  id: string;
  slug: string;
  name: string;
  type: PlanType;
  countryCode: string;
  destination: string;
  dataQuota: string;
  speedSpec: string;
  pricePerDayIdr: number;
  minDays: number;
  maxDays: number;
  description: string;
  features: string[];
  imageUrl?: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

export interface CmsBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  badgeText?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface CmsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  coverImage?: string | null;
  status: ContentStatus;
  publishedAt?: string | null;
  updatedAt: string;
}

export interface ExchangeRates {
  base: string;
  date: string;
  source: 'frankfurter_live' | 'fallback_cache';
  rates: Record<string, number>;
}

export interface CountryMetadata {
  code: string;
  name: string;
  officialName: string;
  region: string;
  capital: string;
  flagSvg: string;
  callingCode: string;
  timezones: string[];
  source: 'restcountries_live' | 'fallback_cache';
}

export interface Payment {
  id: string;
  sessionToken: string;
  provider: string;
  method: string;
  amountIdr: number;
  status: PaymentStatus;
  externalReference?: string | null;
  paidAt?: string | null;
  expiresAt: string;
  order?: Order;
}

export interface Order {
  id: string;
  orderCode: string;
  planId: string;
  plan: Plan;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  startDate: string;
  endDate: string;
  days: number;
  quantity: number;
  unitPriceIdr: number;
  totalAmountIdr: number;
  currencyDisplay: string;
  status: OrderStatus;
  fulfillmentCode?: string | null;
  fulfillmentNotes?: string | null;
  createdAt: string;
  payment?: Payment | null;
}

export interface AutomationLog {
  id: string;
  event: string;
  targetUrl: string;
  referenceId?: string | null;
  payload: Record<string, unknown>;
  status: AutomationStatus;
  responseStatus?: number | null;
  responseBody?: string | null;
  callbackData?: Record<string, unknown> | null;
  createdAt: string;
}

export interface DashboardStats {
  activePlans: number;
  totalOrders: number;
  paidOrdersCount: number;
  grossRevenueIdr: number;
  publishedArticles: number;
  automationRuns: number;
}
