import { Money, PriceRange } from '../types/index.js';

const LOCALE = 'pt-BR';

const CURRENCY_SYMBOLS: Record<string, string> = {
  BRL: 'R$',
  USD: 'US$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CHF: 'CHF',
  CAD: 'C$',
  AUD: 'A$',
  ARS: 'AR$',
  CLP: 'CLP$',
};

const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'CLP']);

export function currencySymbol(currency: string): string {
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

function formatNumber(value: number, maximumFractionDigits: number): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value);
}

export function formatMoney(money: Money, options: { compact?: boolean } = {}): string {
  const isWhole = Number.isInteger(money.amount) || ZERO_DECIMAL_CURRENCIES.has(money.currency);
  const fractionDigits = options.compact || isWhole ? 0 : 2;
  const amount = options.compact ? Math.round(money.amount) : money.amount;
  const number = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
  return `${currencySymbol(money.currency)} ${number}`;
}

export function formatPriceRange(range: PriceRange): string {
  return `${currencySymbol(range.currency)} ${formatNumber(range.min, 0)}–${formatNumber(range.max, 0)}`;
}

export function formatCost(money: Money): string {
  return money.amount === 0 ? 'Grátis' : formatMoney(money);
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`;
}

export function formatDistanceKm(km: number): string {
  return `${formatNumber(km, 1)} km`;
}

export function formatMeters(meters: number): string {
  return meters >= 1000 ? `${formatNumber(meters / 1000, 1)} km` : `${Math.round(meters)} m`;
}

const utcDate = (isoDate: string): Date => new Date(isoDate.length === 10 ? `${isoDate}T00:00:00.000Z` : isoDate);

export function formatDayHeading(isoDate: string): string {
  const label = utcDate(isoDate).toLocaleDateString(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatShortDay(isoDate: string): string {
  const date = utcDate(isoDate);
  const month = date.toLocaleDateString(LOCALE, { month: 'short', timeZone: 'UTC' }).replace('.', '');
  return `${date.getUTCDate()} ${month}`;
}

export function formatWeekday(isoDate: string): string {
  return utcDate(isoDate).toLocaleDateString(LOCALE, { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
}

export function formatDateRange(startIso: string, endIso: string): string {
  const start = utcDate(startIso);
  const end = utcDate(endIso);
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();
  const month = (date: Date) =>
    date.toLocaleDateString(LOCALE, { month: 'short', timeZone: 'UTC' }).replace('.', '');

  if (sameMonth) {
    return `${start.getUTCDate()}–${end.getUTCDate()} ${month(end)} ${end.getUTCFullYear()}`;
  }
  const startLabel = `${start.getUTCDate()} ${month(start)}${sameYear ? '' : ` ${start.getUTCFullYear()}`}`;
  return `${startLabel} – ${end.getUTCDate()} ${month(end)} ${end.getUTCFullYear()}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return `${time}.${String(date.getMilliseconds()).padStart(3, '0')}`;
}
