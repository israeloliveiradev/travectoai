import { CalendarDays, Cloud, CloudRain, CloudSun, Snowflake, Sun, Users, Wallet } from 'lucide-react';
import { ComponentType } from 'react';
import { formatDateRange, formatMoney, pluralize } from '../../lib/format.js';
import { Itinerary } from '../../types/index.js';
import { Pill } from '../ui/Field.js';

const WEATHER_ICON: Record<string, ComponentType<{ className?: string }>> = {
  'Chuvas frequentes': CloudRain,
  Frio: Snowflake,
  Fresco: Cloud,
  'Clima ameno': CloudSun,
  Quente: Sun,
  'Muito quente': Sun,
};

export function budgetLabel(itinerary: Itinerary): string {
  const { budget, currencyConversion } = itinerary;
  const base = formatMoney({ amount: budget.amount, currency: budget.currency }, { compact: true });
  if (currencyConversion.targetCurrency === budget.currency) return base;
  const converted = formatMoney(
    { amount: currencyConversion.convertedAmount, currency: currencyConversion.targetCurrency },
    { compact: true }
  );
  return `${base} ≈ ${converted}`;
}

export function TripHeader({ itinerary }: { itinerary: Itinerary }) {
  const { weatherInfo } = itinerary;
  const WeatherIcon = WEATHER_ICON[weatherInfo.condition] ?? CloudSun;
  const dayCount = itinerary.days.length;

  return (
    <header className="pt-1">
      <h1 className="text-balance text-2xl font-semibold text-ink [overflow-wrap:anywhere] sm:text-3xl">
        {itinerary.title}{' '}
        <span className="whitespace-nowrap font-normal text-ink-3">— {pluralize(dayCount, 'dia', 'dias')}</span>
      </h1>

      <div className="tabular mt-3 flex flex-wrap items-center gap-2">
        <Pill>
          <CalendarDays className="h-3.5 w-3.5 text-ink-3" aria-hidden />
          {formatDateRange(itinerary.dateRange.startDate, itinerary.dateRange.endDate)}
        </Pill>
        <Pill>
          <Users className="h-3.5 w-3.5 text-ink-3" aria-hidden />
          {pluralize(itinerary.travelersCount, 'viajante', 'viajantes')}
        </Pill>
        <Pill>
          <Wallet className="h-3.5 w-3.5 text-ink-3" aria-hidden />
          {budgetLabel(itinerary)}
        </Pill>
        <Pill>
          <WeatherIcon className="h-3.5 w-3.5 text-ink-3" aria-hidden />
          {weatherInfo.temperatureRange} · {weatherInfo.condition}
        </Pill>
      </div>
    </header>
  );
}
