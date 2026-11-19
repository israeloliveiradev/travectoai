import { AlertTriangle, Clock3 } from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import { addToClock, toMinutes } from '../../lib/clock.js';
import { cn } from '../../lib/cn.js';
import { formatDayHeading, formatDuration, formatMeters, formatMoney, pluralize } from '../../lib/format.js';
import { DayLeg, DayStop, dayLegs, dayStops, durationForMode } from '../../lib/itinerary.js';
import { DayPlan, TransitMode } from '../../types/index.js';
import { LegDetails } from './LegDetails.js';
import { StopCard } from './StopCard.js';

const MIN_FREE_TIME_MINUTES = 15;

function arrivalTime(stop: DayStop, outgoing: DayLeg | undefined, modes: Record<string, TransitMode>): string {
  if (!outgoing) return stop.activity.endTime;
  const mode = modes[outgoing.key] ?? outgoing.leg.recommendedMode;
  return addToClock(outgoing.leg.departsAt, durationForMode(outgoing.leg, mode));
}

function SlackNote({ arrival, next }: { arrival: string; next: DayStop }) {
  const slack = toMinutes(next.activity.startTime) - toMinutes(arrival);
  if (slack < 0) {
    return (
      <p className="mt-2 flex items-start gap-1.5 text-xs text-danger">
        <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="tabular">
          Com este trajeto você chega às {arrival}, {formatDuration(-slack)} depois do horário sugerido para {next.activity.title}.
        </span>
      </p>
    );
  }
  if (slack < MIN_FREE_TIME_MINUTES) return null;
  return (
    <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-3">
      <Clock3 className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="tabular">
        Chegada às {arrival}. Sobram {formatDuration(slack)} livres antes de {next.activity.title}.
      </span>
    </p>
  );
}

export interface FocusRequest {
  activityId: string;
  nonce: number;
}

interface DayTimelineProps {
  day: DayPlan;
  travelersCount: number;
  hoveredActivityId: string | null;
  selectedActivityId: string | null;
  selectedLegKey: string | null;
  legModes: Record<string, TransitMode>;
  focusRequest: FocusRequest | null;
  reducedMotion: boolean;
  onHoverActivity: (activityId: string | null) => void;
  onSelectActivity: (activityId: string) => void;
  onSelectLeg: (legKey: string) => void;
  onChangeLegMode: (legKey: string, mode: TransitMode) => void;
}

function walkingMetersOf(legs: DayLeg[], modes: Record<string, TransitMode>): number {
  return legs.reduce((sum, leg) => {
    const mode = modes[leg.key] ?? leg.leg.recommendedMode;
    if (mode === 'walk') return sum + (leg.leg.walking?.distanceMeters ?? 0);
    if (mode === 'transit' && leg.leg.publicTransit) {
      return sum + leg.leg.publicTransit.walkToStop.distanceMeters + leg.leg.publicTransit.walkFromStop.distanceMeters;
    }
    return sum;
  }, 0);
}

export function DayTimeline(props: DayTimelineProps) {
  const { day } = props;
  const stops = dayStops(day);
  const legs = dayLegs(day);
  const cardRefs = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    if (!props.focusRequest) return;
    cardRefs.current.get(props.focusRequest.activityId)?.scrollIntoView({
      behavior: props.reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }, [props.focusRequest, props.reducedMotion]);

  const transitRides = legs.filter((leg) => (props.legModes[leg.key] ?? leg.leg.recommendedMode) === 'transit').length;
  const meals = stops.filter((stop) => stop.activity.kind === 'meal').length;

  return (
    <section aria-labelledby={`day-${day.dayNumber}-title`} className="timeline-enter">
      <header className="mb-5">
        <p className="text-sm text-ink-3 [overflow-wrap:anywhere]">
          {formatDayHeading(day.isoDate)} · {day.city}
        </p>
        <h2 id={`day-${day.dayNumber}-title`} className="mt-1 text-xl font-semibold text-ink [overflow-wrap:anywhere]">
          {day.theme}
        </h2>
        <dl className="tabular mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['Paradas', `${pluralize(stops.length - meals, 'visita', 'visitas')} · ${pluralize(meals, 'refeição', 'refeições')}`],
            ['A pé', formatMeters(walkingMetersOf(legs, props.legModes))],
            ['Transporte', transitRides > 0 ? pluralize(transitRides, 'viagem', 'viagens') : 'Sem ônibus/metrô'],
            ['Estimativa do dia', `~${formatMoney(day.dayCostEstimate, { compact: true })}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-hairline bg-surface px-3 py-2 shadow-card">
              <dt className="text-2xs font-medium uppercase tracking-[0.04em] text-ink-3">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-ink-3">
          Estimativa para {pluralize(props.travelersCount, 'pessoa', 'pessoas')}: ingressos, refeições e deslocamentos sugeridos.
        </p>
      </header>

      <ol className="list-none">
        {stops.map((stop, index) => {
          const outgoing = legs.find((leg) => leg.key === stop.activity.id);
          const next = stops[index + 1];
          const isSelected = props.selectedActivityId === stop.activity.id;
          return (
            <Fragment key={stop.activity.id}>
              <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-4">
                <div className="flex flex-col items-end pt-4 text-right">
                  <span className="tabular text-md font-semibold text-ink">{stop.activity.startTime}</span>
                  <span className="tabular text-xs text-ink-3">{stop.activity.endTime}</span>
                  <span
                    aria-hidden
                    className={cn(
                      'tabular mt-2 flex h-6 w-6 items-center justify-center text-2xs font-bold transition-[background-color,transform] duration-200 ease-out-strong',
                      stop.activity.kind === 'meal' ? 'rounded-md' : 'rounded-full',
                      isSelected ? 'scale-110 bg-accent text-accent-ink' : 'bg-ink text-ink-inverse'
                    )}
                  >
                    {stop.order}
                  </span>
                </div>
                <StopCard
                  ref={(element) => {
                    if (element) cardRefs.current.set(stop.activity.id, element);
                    else cardRefs.current.delete(stop.activity.id);
                  }}
                  stop={stop}
                  isHovered={props.hoveredActivityId === stop.activity.id}
                  isSelected={isSelected}
                  isFlashing={props.focusRequest?.activityId === stop.activity.id}
                  onHover={props.onHoverActivity}
                  onSelect={props.onSelectActivity}
                />
              </li>
              {next && (
                <li className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 py-3 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-4">
                  <span aria-hidden className="hidden sm:block" />
                  <div className="col-span-2 min-w-0 sm:col-span-1">
                    {outgoing ? (
                      <LegDetails
                        leg={outgoing}
                        mode={props.legModes[outgoing.key] ?? outgoing.leg.recommendedMode}
                        isSelected={props.selectedLegKey === outgoing.key}
                        onSelect={() => props.onSelectLeg(outgoing.key)}
                        onChangeMode={(mode) => props.onChangeLegMode(outgoing.key, mode)}
                      />
                    ) : (
                      <p className="text-xs text-ink-3">No mesmo local, sem deslocamento.</p>
                    )}
                    <SlackNote arrival={arrivalTime(stop, outgoing, props.legModes)} next={next} />
                  </div>
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </section>
  );
}
