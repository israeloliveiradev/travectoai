import { CurrencyCode } from '../../domain/types/common.types.js';
import { normalizePlaceName } from './place-name.js';

const FALLBACK_CURRENCY: CurrencyCode = 'USD';

const EUROZONE_COUNTRY_CODES = [
  'at', 'be', 'hr', 'cy', 'ee', 'fi', 'fr', 'de', 'gr', 'ie', 'it', 'lv', 'lt', 'lu', 'mt', 'nl', 'pt', 'sk', 'si', 'es',
] as const;

const CURRENCY_BY_COUNTRY_CODE: Readonly<Record<string, CurrencyCode>> = {
  ...Object.fromEntries(EUROZONE_COUNTRY_CODES.map((code) => [code, 'EUR'])),
  br: 'BRL',
  us: 'USD',
  jp: 'JPY',
  gb: 'GBP',
  ch: 'CHF',
  ca: 'CAD',
  au: 'AUD',
  ar: 'ARS',
  cl: 'CLP',
};

const COUNTRY_CODE_BY_NAME: Readonly<Record<string, string>> = {
  brasil: 'br',
  'estados unidos': 'us',
  japao: 'jp',
  'reino unido': 'gb',
  'pais de gales': 'gb',
  suica: 'ch',
  canada: 'ca',
  australia: 'au',
  argentina: 'ar',
  chile: 'cl',
  alemanha: 'de',
  austria: 'at',
  belgica: 'be',
  espanha: 'es',
  finlandia: 'fi',
  franca: 'fr',
  grecia: 'gr',
  irlanda: 'ie',
  italia: 'it',
  'paises baixos': 'nl',
  portugal: 'pt',
};

export function currencyForCountryCode(countryCode: string | undefined): CurrencyCode {
  if (!countryCode) return FALLBACK_CURRENCY;
  return CURRENCY_BY_COUNTRY_CODE[countryCode.toLowerCase()] ?? FALLBACK_CURRENCY;
}

export function currencyForRegion(region: string): CurrencyCode {
  const country = region.split(',').pop() ?? '';
  return currencyForCountryCode(COUNTRY_CODE_BY_NAME[normalizePlaceName(country)]);
}
