import { Car, Footprints, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { useTheme } from '../../hooks/useTheme.js';
import { cn } from '../../lib/cn.js';
import { formatDayHeading, formatDuration, formatMeters, formatMoney } from '../../lib/format.js';
import { DayLeg, dayLegs, dayStops } from '../../lib/itinerary.js';
import { TripMap } from '../map/TripMap.js';
import { LineBadge } from '../trip/LegDetails.js';
import { SAMPLE_ITINERARY } from './sample-day.js';

const SAMPLE_DAY = SAMPLE_ITINERARY.days[0];
const MEAL_LABEL = { breakfast: 'Café da manhã', lunch: 'Almoço', dinner: 'Jantar' } as const;

function LegSummary({ leg }: { leg: DayLeg }) {
  const { publicTransit, rideHailing, walking, recommendedMode } = leg.leg;
  if (recommendedMode === 'transit' && publicTransit) {
    return (
      <>
        <LineBadge transit={publicTransit} />
        <span className="min-w-0 truncate">
          {publicTransit.lineName} · {publicTransit.boardingStop.name} → {publicTransit.alightingStop.name}
        </span>
        <span className="tabular ml-auto shrink-0 text-ink-3">
          {formatDuration(publicTransit.durationMinutes)} · {formatMoney(publicTransit.fareEstimate)}
        </span>
      </>
    );
  }
  if (recommendedMode === 'uber' && rideHailing) {
    return (
      <>
        <Car className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
        <span className="min-w-0 truncate">{rideHailing.serviceName}</span>
        <span className="tabular ml-auto shrink-0 text-ink-3">{formatDuration(rideHailing.durationMinutes)}</span>
      </>
    );
  }
  return (
    <>
      <Footprints className="h-4 w-4 shrink-0 text-ink-3" aria-hidden />
      <span className="min-w-0 truncate">A pé</span>
      <span className="tabular ml-auto shrink-0 text-ink-3">
        {formatDuration(walking?.durationMinutes ?? leg.leg.durationMinutes)} · {formatMeters(walking?.distanceMeters ?? leg.leg.distanceKm * 1000)}
      </span>
    </>
  );
}

export function ProductPreview() {
  const { theme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const [hoveredActivityId, setHoveredActivityId] = useState<string | null>(null);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [selectedLegKey, setSelectedLegKey] = useState<string | null>(null);
  const stops = dayStops(SAMPLE_DAY);
  const legs = dayLegs(SAMPLE_DAY);

  const toggleLeg = (legKey: string) => {
    setSelectedActivityId(null);
    setSelectedLegKey((current) => (current === legKey ? null : legKey));
  };

  const toggleStop = (activityId: string) => {
    setSelectedLegKey(null);
    setSelectedActivityId((current) => (current === activityId ? null : activityId));
  };

  const showStop = (activityId: string) => {
    setSelectedLegKey(null);
    setSelectedActivityId(activityId);
  };

  return (
    <figure className="overflow-hidden rounded-[18px] border border-hairline bg-surface shadow-float">
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <div className="order-2 p-4 sm:p-5 md:order-1">
          <p className="text-xs font-medium text-ink-3">
            Dia 1 · {formatDayHeading(SAMPLE_DAY.isoDate)} · {SAMPLE_DAY.city}
          </p>
          <p className="mt-0.5 text-md font-semibold text-ink">{SAMPLE_DAY.theme}</p>
          <ol className="mt-3">
            {stops.map((stop) => {
              const leg = legs.find((candidate) => candidate.key === stop.activity.id);
              const isMeal = stop.activity.kind === 'meal';
              const isActive = selectedActivityId === stop.activity.id || hoveredActivityId === stop.activity.id;
              return (
                <li key={stop.activity.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredActivityId(stop.activity.id)}
                    onMouseLeave={() => setHoveredActivityId(null)}
                    onClick={() => toggleStop(stop.activity.id)}
                    aria-pressed={selectedActivityId === stop.activity.id}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-150',
                      isActive ? 'bg-surface-2' : 'hover:bg-surface-2/70'
                    )}
                  >
                    <span className="tabular w-10 shrink-0 text-sm font-semibold text-ink">{stop.activity.startTime}</span>
                    <span
                      aria-hidden
                      className={cn(
                        'tabular flex h-6 w-6 shrink-0 items-center justify-center text-2xs font-bold',
                        isMeal ? 'rounded-md' : 'rounded-full',
                        selectedActivityId === stop.activity.id ? 'bg-accent text-accent-ink' : 'bg-ink text-ink-inverse'
                      )}
                    >
                      {stop.order}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">{stop.activity.title}</span>
                      <span className="flex items-center gap-1 truncate text-xs text-ink-3">
                        {isMeal && stop.activity.meal ? (
                          <>
                            <UtensilsCrossed className="h-3 w-3 shrink-0" aria-hidden />
                            {MEAL_LABEL[stop.activity.meal.type]} · {stop.activity.meal.cuisine}
                          </>
                        ) : (
                          `${stop.activity.category} · até ${stop.activity.endTime}`
                        )}
                      </span>
                    </span>
                  </button>
                  {leg && (
                    <button
                      type="button"
                      onClick={() => toggleLeg(leg.key)}
                      aria-pressed={selectedLegKey === leg.key}
                      aria-label={`Ver no mapa o trajeto de ${leg.from.activity.title} até ${leg.to.activity.title}`}
                      className={cn(
                        'ml-[3.25rem] flex w-[calc(100%-3.25rem)] items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs text-ink-2 transition-colors duration-150',
                        selectedLegKey === leg.key
                          ? 'border-accent/50 bg-accent/[0.06]'
                          : 'border-dashed border-strong hover:border-solid hover:bg-surface-2/60'
                      )}
                    >
                      <LegSummary leg={leg} />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="relative order-1 h-64 border-b border-hairline md:order-2 md:h-auto md:min-h-[26rem] md:border-b-0 md:border-l">
          <TripMap
            itinerary={SAMPLE_ITINERARY}
            view={{ kind: 'day', dayNumber: 1 }}
            previewCenters={[]}
            suggestions={[]}
            hoveredActivityId={hoveredActivityId}
            selectedActivityId={selectedActivityId}
            selectedLegKey={selectedLegKey}
            legModes={{}}
            theme={theme}
            reducedMotion={reducedMotion}
            scrollWheelZoom={false}
            onHoverActivity={setHoveredActivityId}
            onSelectActivity={toggleStop}
            onShowInTimeline={showStop}
            onSelectLeg={toggleLeg}
            onSelectDay={() => undefined}
            onPickSuggestion={() => undefined}
          />
        </div>
      </div>
      <figcaption className="border-t border-hairline px-4 py-2.5 text-xs text-ink-3 sm:px-5">
        Roteiro real gerado pelo Travecto. Toque em um trecho para ver o caminho no mapa.
      </figcaption>
    </figure>
  );
}
