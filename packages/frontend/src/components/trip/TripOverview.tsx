import { ArrowRight, Banknote, Shirt } from 'lucide-react';
import { cn } from '../../lib/cn.js';
import { formatMoney, formatShortDay, formatWeekday, pluralize } from '../../lib/format.js';
import { dayLegs, dayStops, tripStopCount } from '../../lib/itinerary.js';
import { Itinerary } from '../../types/index.js';

interface TripOverviewProps {
  itinerary: Itinerary;
  onOpenDay: (dayNumber: number) => void;
}

function SpendSummary({ itinerary }: { itinerary: Itinerary }) {
  const spent = itinerary.estimatedSpend.inBudgetCurrency.amount;
  const budget = itinerary.budget.amount;
  const share = budget > 0 ? Math.min(1, spent / budget) : 0;
  const remaining = budget - spent;
  const localTotals = itinerary.estimatedSpend.local.filter((money) => money.currency !== itinerary.budget.currency);

  return (
    <div className="rounded-card border border-hairline bg-surface p-5 shadow-card">
      <p className="text-sm font-medium text-ink-2">Gasto estimado com passeios, refeições e deslocamentos</p>
      <p className="tabular mt-1 text-2xl font-semibold text-ink">
        {formatMoney(itinerary.estimatedSpend.inBudgetCurrency, { compact: true })}
        {localTotals.length > 0 && (
          <span className="text-md font-normal text-ink-3">
            {' '}
            ≈ {localTotals.map((money) => formatMoney(money, { compact: true })).join(' + ')}
          </span>
        )}
      </p>
      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2"
        role="meter"
        aria-label="Parte do orçamento usada"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
      >
        <div
          className={cn('h-full rounded-full', remaining >= 0 ? 'bg-ink' : 'bg-danger')}
          style={{ width: `${Math.max(2, share * 100)}%` }}
        />
      </div>
      <p className="tabular mt-2 text-sm text-ink-3">
        {Math.round(share * 100)}% de {formatMoney({ amount: budget, currency: itinerary.budget.currency }, { compact: true })}
        {remaining >= 0
          ? ` · sobram ~${formatMoney({ amount: remaining, currency: itinerary.budget.currency }, { compact: true })} para hospedagem e extras`
          : ' · acima do orçamento'}
      </p>
    </div>
  );
}

function PracticalInfo({ itinerary }: { itinerary: Itinerary }) {
  const { weatherInfo, currencyConversion } = itinerary;
  const showsExchange = currencyConversion.targetCurrency !== currencyConversion.baseCurrency;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Shirt className="h-4 w-4 text-ink-3" aria-hidden />
          Clima · {weatherInfo.season}
        </p>
        <p className="tabular mt-2 text-md text-ink">
          {weatherInfo.temperatureRange} · {weatherInfo.condition}
        </p>
        <p className="mt-1 text-sm text-ink-2">{weatherInfo.bestClothing}</p>
        <p className="mt-2 text-xs text-ink-3">Chuva: {weatherInfo.rainyProbability}</p>
      </div>
      <div className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Banknote className="h-4 w-4 text-ink-3" aria-hidden />
          Dinheiro
        </p>
        {showsExchange && (
          <p className="tabular mt-2 text-md text-ink">
            1 {currencyConversion.baseCurrency} ≈ {currencyConversion.exchangeRate.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}{' '}
            {currencyConversion.targetCurrency}
          </p>
        )}
        <p className="mt-1 text-sm text-ink-2">{currencyConversion.practicalTip}</p>
      </div>
    </div>
  );
}

export function TripOverview({ itinerary, onOpenDay }: TripOverviewProps) {
  return (
    <section aria-labelledby="overview-title" className="timeline-enter space-y-6">
      <header>
        <h2 id="overview-title" className="text-xl font-semibold text-ink">
          Visão geral
        </h2>
        <p className="mt-1 text-base text-ink-2">
          {pluralize(itinerary.days.length, 'dia', 'dias')} · {pluralize(itinerary.cities.length, 'cidade', 'cidades')} ·{' '}
          {pluralize(tripStopCount(itinerary), 'parada', 'paradas')}
        </p>
      </header>

      <SpendSummary itinerary={itinerary} />
      <PracticalInfo itinerary={itinerary} />

      <div className="overflow-hidden rounded-card border border-hairline bg-surface shadow-card">
        <ul className="divide-y divide-[var(--hairline)]">
          {itinerary.days.map((day) => {
            const stops = dayStops(day);
            const transitLegs = dayLegs(day).filter((leg) => leg.leg.recommendedMode === 'transit').length;
            return (
              <li key={day.dayNumber}>
                <button
                  type="button"
                  onClick={() => onOpenDay(day.dayNumber)}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-surface-2/60"
                >
                  <span className="tabular w-[4.5rem] shrink-0 whitespace-nowrap">
                    <span className="block text-sm font-semibold text-ink">Dia {day.dayNumber}</span>
                    <span className="block text-xs text-ink-3">
                      {formatWeekday(day.isoDate)}, {formatShortDay(day.isoDate)}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-md font-medium text-ink">{day.theme}</span>
                    <span className="block truncate text-sm text-ink-3">
                      {day.city} · {stops.map((stop) => stop.activity.title).join(' · ')}
                    </span>
                  </span>
                  <span className="tabular hidden shrink-0 text-right text-sm text-ink-2 sm:block">
                    ~{formatMoney(day.dayCostEstimate, { compact: true })}
                    {transitLegs > 0 && (
                      <span className="block text-xs text-ink-3">{pluralize(transitLegs, 'trecho', 'trechos')} de ônibus/metrô</span>
                    )}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
