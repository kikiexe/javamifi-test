import { Injectable, Logger } from '@nestjs/common';

export interface ExchangeRatesResponse {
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

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const RATES_TTL_MS = 15 * 60 * 1000;
const COUNTRY_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4500;

const FALLBACK_RATES: Record<string, number> = {
  IDR: 1,
  USD: 0.000062,
  EUR: 0.000057,
  JPY: 0.0094,
  SGD: 0.000083,
};

const FALLBACK_COUNTRIES: Record<string, Omit<CountryMetadata, 'source'>> = {
  JP: {
    code: 'JP',
    name: 'Japan',
    officialName: 'Japan',
    region: 'Asia',
    capital: 'Tokyo',
    flagSvg: 'https://flagcdn.com/jp.svg',
    callingCode: '+81',
    timezones: ['UTC+09:00'],
  },
  FR: {
    code: 'FR',
    name: 'France',
    officialName: 'French Republic',
    region: 'Europe',
    capital: 'Paris',
    flagSvg: 'https://flagcdn.com/fr.svg',
    callingCode: '+33',
    timezones: ['UTC+01:00'],
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    officialName: 'Republic of Singapore',
    region: 'Asia',
    capital: 'Singapore',
    flagSvg: 'https://flagcdn.com/sg.svg',
    callingCode: '+65',
    timezones: ['UTC+08:00'],
  },
  US: {
    code: 'US',
    name: 'United States',
    officialName: 'United States of America',
    region: 'Americas',
    capital: 'Washington, D.C.',
    flagSvg: 'https://flagcdn.com/us.svg',
    callingCode: '+1',
    timezones: ['UTC-05:00', 'UTC-08:00'],
  },
  KR: {
    code: 'KR',
    name: 'South Korea',
    officialName: 'Republic of Korea',
    region: 'Asia',
    capital: 'Seoul',
    flagSvg: 'https://flagcdn.com/kr.svg',
    callingCode: '+82',
    timezones: ['UTC+09:00'],
  },
};

@Injectable()
export class ExternalService {
  private readonly logger = new Logger(ExternalService.name);
  private ratesCache: CacheEntry<ExchangeRatesResponse> | null = null;
  private readonly countryCache = new Map<string, CacheEntry<CountryMetadata>>();

  async getExchangeRates(): Promise<ExchangeRatesResponse> {
    if (this.ratesCache && Date.now() < this.ratesCache.expiresAt) {
      return this.ratesCache.value;
    }

    try {
      const response = await fetch(
        'https://api.frankfurter.app/latest?from=IDR&to=USD,EUR,JPY,SGD',
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
      );

      if (!response.ok) {
        throw new Error(`Frankfurter API HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        base: string;
        date: string;
        rates: Record<string, number>;
      };

      const result: ExchangeRatesResponse = {
        base: 'IDR',
        date: data.date,
        source: 'frankfurter_live',
        rates: { IDR: 1, ...data.rates },
      };

      this.ratesCache = { value: result, expiresAt: Date.now() + RATES_TTL_MS };
      return result;
    } catch (error) {
      this.logger.warn(`FX API unavailable, serving fallback rates: ${String(error)}`);
      return {
        base: 'IDR',
        date: new Date().toISOString().slice(0, 10),
        source: 'fallback_cache',
        rates: FALLBACK_RATES,
      };
    }
  }

  async getCountryInfo(rawCode: string): Promise<CountryMetadata> {
    const code = rawCode.trim().toUpperCase();
    const cached = this.countryCache.get(code);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.value;
    }

    try {
      const response = await fetch(
        `https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}?fields=name,region,capital,flags,idd,timezones`,
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
      );

      if (!response.ok) {
        throw new Error(`REST Countries HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        name?: { common?: string; official?: string };
        region?: string;
        capital?: string[];
        flags?: { svg?: string };
        idd?: { root?: string; suffixes?: string[] };
        timezones?: string[];
      };

      const callingCode = data.idd?.root
        ? `${data.idd.root}${data.idd.suffixes?.[0] ?? ''}`
        : 'N/A';

      const metadata: CountryMetadata = {
        code,
        name: data.name?.common ?? code,
        officialName: data.name?.official ?? data.name?.common ?? code,
        region: data.region ?? 'Global',
        capital: data.capital?.[0] ?? 'N/A',
        flagSvg: data.flags?.svg ?? `https://flagcdn.com/${code.toLowerCase()}.svg`,
        callingCode,
        timezones: data.timezones ?? [],
        source: 'restcountries_live',
      };

      this.countryCache.set(code, { value: metadata, expiresAt: Date.now() + COUNTRY_TTL_MS });
      return metadata;
    } catch (error) {
      this.logger.warn(`Country API unavailable for ${code}, serving fallback: ${String(error)}`);
      const fallback = FALLBACK_COUNTRIES[code] ?? {
        code,
        name: code,
        officialName: code,
        region: 'Global',
        capital: 'N/A',
        flagSvg: `https://flagcdn.com/${code.toLowerCase()}.svg`,
        callingCode: 'N/A',
        timezones: ['UTC'],
      };

      return { ...fallback, source: 'fallback_cache' };
    }
  }
}
