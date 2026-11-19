import { Bus, Car, ChevronDown, Clock, CreditCard, Footprints, MapPinned, TrainFront, TramFront } from 'lucide-react';
import { ComponentType, ReactNode, useState } from 'react';
import { addToClock } from '../../lib/clock.js';
import { cn } from '../../lib/cn.js';
import { formatDuration, formatMeters, formatMoney, formatPriceRange, pluralize } from '../../lib/format.js';
import { DayLeg, availableModes, durationForMode, readableTextOn } from '../../lib/itinerary.js';
import { PublicTransitOption, RouteStep, TransitMode, TransitVehicle } from '../../types/index.js';

const VEHICLE_ICON: Record<TransitVehicle, ComponentType<{ className?: string }>> = {
  metro: TrainFront,
  train: TrainFront,
  rapid_bus: Bus,
  bus: Bus,
  tram: TramFront,
};

const VEHICLE_NAME: Record<TransitVehicle, string> = {
  metro: 'o metrô',
  train: 'o trem',
  rapid_bus: 'o ônibus',
  bus: 'o ônibus',
  tram: 'o bonde',
};

const STATION = { one: 'estação', many: 'estações' };
const STOP = { one: 'parada', many: 'paradas' };

const STOP_WORDS: Record<TransitVehicle, { one: string; many: string }> = {
  metro: STATION,
  train: STATION,
  rapid_bus: STOP,
  bus: STOP,
  tram: STOP,
};

const MODE_LABEL: Record<TransitMode, string> = { transit: 'Transporte público', uber: 'Carro por app', walk: 'A pé' };

export function LineBadge({ transit, className }: { transit: Pick<PublicTransitOption, 'lineColor' | 'lineCode' | 'vehicle'>; className?: string }) {
  const Icon = VEHICLE_ICON[transit.vehicle];
  return (
    <span
      className={cn('tabular inline-flex h-6 min-w-[2.5rem] shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-bold', className)}
      style={{ backgroundColor: transit.lineColor, color: readableTextOn(transit.lineColor) }}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {transit.lineCode}
    </span>
  );
}

function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mt-1.5">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex items-start gap-1 rounded-md text-left text-xs font-medium text-ink-2 hover:text-ink"
      >
        <ChevronDown
          className={cn('mt-px h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-out-strong', isOpen && 'rotate-180')}
          aria-hidden
        />
        {label}
      </button>
      {isOpen && <div className="mt-2">{children}</div>}
    </div>
  );
}

function DirectionsList({ steps }: { steps: RouteStep[] }) {
  return (
    <ol className="space-y-1.5 border-l border-hairline pl-3">
      {steps.map((step, index) => (
        <li key={`${index}-${step.instruction}`} className="flex justify-between gap-3 text-xs text-ink-2">
          <span>{step.instruction}</span>
          <span className="tabular shrink-0 text-ink-3">{formatMeters(step.distanceMeters)}</span>
        </li>
      ))}
    </ol>
  );
}

interface StepRowProps {
  time: string;
  icon: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
  railStyle: 'walk' | 'ride' | 'drive' | 'none';
  lineColor?: string;
}

function StepRow({ time, icon, title, meta, children, railStyle, lineColor }: StepRowProps) {
  return (
    <li className="relative grid grid-cols-[3rem_1.5rem_minmax(0,1fr)] gap-x-2.5">
      <span className="tabular pt-0.5 text-right text-xs font-semibold text-ink-2">{time}</span>
      <span className="relative flex justify-center">
        {railStyle !== 'none' && (
          <span
            aria-hidden
            className="absolute bottom-0 top-6 left-1/2 -translate-x-1/2"
            style={
              railStyle === 'ride'
                ? { borderLeft: `4px solid ${lineColor}` }
                : railStyle === 'drive'
                  ? { borderLeft: '2px dashed rgb(var(--ink-3) / 0.7)' }
                  : { borderLeft: '3px dotted rgb(var(--ink-3) / 0.8)' }
            }
          />
        )}
        <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border border-hairline bg-surface text-ink-2">
          {icon}
        </span>
      </span>
      <div className="min-w-0 pb-4">
        <div className="flex flex-col gap-x-3 sm:flex-row sm:items-start sm:justify-between">
          <p className="text-sm font-medium text-ink [overflow-wrap:anywhere]">{title}</p>
          {meta && <p className="tabular text-xs text-ink-3 sm:shrink-0 sm:text-right">{meta}</p>}
        </div>
        {children}
      </div>
    </li>
  );
}

interface TransitStepsProps {
  departsAt: string;
  transit: PublicTransitOption;
  destinationName: string;
}

export function TransitSteps({ departsAt: start, transit, destinationName }: TransitStepsProps) {
  const atStop = addToClock(start, transit.walkToStop.durationMinutes);
  const boarding = addToClock(atStop, transit.waitMinutes);
  const alighting = addToClock(boarding, transit.rideMinutes);
  const arrival = addToClock(alighting, transit.walkFromStop.durationMinutes);
  const VehicleIcon = VEHICLE_ICON[transit.vehicle];

  const stopWord = STOP_WORDS[transit.vehicle];

  return (
    <ol className="mt-3">
      <StepRow
        time={start}
        icon={<Footprints className="h-3.5 w-3.5" aria-hidden />}
        title={<>Caminhe até a {stopWord.one} <strong className="font-semibold">{transit.boardingStop.name}</strong></>}
        meta={`${formatMeters(transit.walkToStop.distanceMeters)} · ${formatDuration(transit.walkToStop.durationMinutes)}`}
        railStyle="walk"
      >
        {transit.walkToStop.steps.length > 0 && (
          <Disclosure label={`Como chegar (${pluralize(transit.walkToStop.steps.length, 'passo', 'passos')})`}>
            <DirectionsList steps={transit.walkToStop.steps} />
          </Disclosure>
        )}
      </StepRow>

      <StepRow
        time={atStop}
        icon={<Clock className="h-3.5 w-3.5" aria-hidden />}
        title={
          <>
            Espere {VEHICLE_NAME[transit.vehicle]} <LineBadge transit={transit} className="mx-0.5 align-[-5px]" />
            {transit.direction && <> sentido <strong className="font-semibold">{transit.direction}</strong></>}
          </>
        }
        meta={`passa a cada ~${transit.headwayMinutes} min`}
        railStyle="ride"
        lineColor={transit.lineColor}
      >
        <p className="mt-0.5 text-xs text-ink-2">
          Para conferir o sentido: a próxima {stopWord.one} é {transit.intermediateStops[0] ?? transit.alightingStop.name}.
        </p>
        <p className="mt-0.5 text-xs text-ink-3">Embarque previsto por volta de {boarding} (horário estimado pela frequência da linha).</p>
      </StepRow>

      <StepRow
        time={boarding}
        icon={<VehicleIcon className="h-3.5 w-3.5" aria-hidden />}
        title={
          <>
            {transit.lineName} <span className="font-normal text-ink-3">· {transit.operator}</span>
          </>
        }
        meta={`${pluralize(transit.stopCount, stopWord.one, stopWord.many)} · ${formatDuration(transit.rideMinutes)}`}
        railStyle="walk"
      >
        <p className="mt-0.5 text-sm text-ink-2">
          Desça em <strong className="font-semibold text-ink">{transit.alightingStop.name}</strong> às {alighting}
        </p>
        {transit.intermediateStops.length > 0 && (
          <Disclosure
            label={`Ver ${pluralize(transit.intermediateStops.length, `${stopWord.one} intermediária`, `${stopWord.many} intermediárias`)}`}
          >
            <ol className="space-y-1 border-l-2 pl-3 text-xs text-ink-2" style={{ borderColor: transit.lineColor }}>
              {transit.intermediateStops.map((stop, index) => (
                <li key={`${index}-${stop}`}>{stop}</li>
              ))}
            </ol>
          </Disclosure>
        )}
      </StepRow>

      <StepRow
        time={alighting}
        icon={<Footprints className="h-3.5 w-3.5" aria-hidden />}
        title={<>Caminhe até <strong className="font-semibold">{destinationName}</strong></>}
        meta={`${formatMeters(transit.walkFromStop.distanceMeters)} · ${formatDuration(transit.walkFromStop.durationMinutes)}`}
        railStyle="none"
      >
        <p className="mt-0.5 text-xs text-ink-3">Chegada prevista às {arrival}</p>
        {transit.walkFromStop.steps.length > 0 && (
          <Disclosure label={`Como chegar (${pluralize(transit.walkFromStop.steps.length, 'passo', 'passos')})`}>
            <DirectionsList steps={transit.walkFromStop.steps} />
          </Disclosure>
        )}
      </StepRow>

      <li className="ml-[4.25rem] flex items-start gap-2 rounded-xl bg-surface-2/80 px-3 py-2.5 text-xs text-ink-2">
        <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden />
        <span>
          <strong className="tabular font-semibold text-ink">{formatMoney(transit.fareEstimate)} por pessoa.</strong> {transit.paymentTip}
        </span>
      </li>
    </ol>
  );
}

function RideSteps({ leg, originName, destinationName }: { leg: DayLeg; originName: string; destinationName: string }) {
  const ride = leg.leg.rideHailing!;
  const arrival = addToClock(leg.leg.departsAt, ride.durationMinutes);
  return (
    <ol className="mt-3">
      <StepRow
        time={leg.leg.departsAt}
        icon={<Car className="h-3.5 w-3.5" aria-hidden />}
        title={<>Peça um <strong className="font-semibold">{ride.serviceName}</strong> em {originName}</>}
        meta={`${ride.distanceKm.toLocaleString('pt-BR')} km · ${formatDuration(ride.durationMinutes)}`}
        railStyle="drive"
      >
        <p className="tabular mt-0.5 text-sm text-ink-2">
          ~{formatPriceRange(ride.estimatedPriceRange)} por carro <span className="text-ink-3">(até 4 pessoas)</span>
        </p>
        <p className="mt-0.5 text-xs text-ink-3">Inclui ~4 min de espera pelo motorista. O preço varia com a demanda.</p>
      </StepRow>
      <StepRow
        time={arrival}
        icon={<MapPinned className="h-3.5 w-3.5" aria-hidden />}
        title={<>Chegada em <strong className="font-semibold">{destinationName}</strong></>}
        railStyle="none"
      />
    </ol>
  );
}

function WalkSteps({ leg, destinationName }: { leg: DayLeg; destinationName: string }) {
  const walk = leg.leg.walking!;
  const arrival = addToClock(leg.leg.departsAt, walk.durationMinutes);
  return (
    <ol className="mt-3">
      <StepRow
        time={leg.leg.departsAt}
        icon={<Footprints className="h-3.5 w-3.5" aria-hidden />}
        title={<>Caminhe até <strong className="font-semibold">{destinationName}</strong></>}
        meta={`${formatMeters(walk.distanceMeters)} · ${formatDuration(walk.durationMinutes)}`}
        railStyle="walk"
      >
        {walk.steps.length > 0 && (
          <Disclosure label={`Como chegar (${pluralize(walk.steps.length, 'passo', 'passos')})`}>
            <DirectionsList steps={walk.steps} />
          </Disclosure>
        )}
      </StepRow>
      <StepRow
        time={arrival}
        icon={<MapPinned className="h-3.5 w-3.5" aria-hidden />}
        title={<>Chegada em <strong className="font-semibold">{destinationName}</strong></>}
        railStyle="none"
      />
    </ol>
  );
}

function ModeIcon({ mode, vehicle }: { mode: TransitMode; vehicle?: TransitVehicle }) {
  const Icon = mode === 'transit' ? VEHICLE_ICON[vehicle ?? 'bus'] : mode === 'uber' ? Car : Footprints;
  return <Icon className="h-3.5 w-3.5" aria-hidden />;
}

function headline(leg: DayLeg, mode: TransitMode): string {
  const duration = formatDuration(durationForMode(leg.leg, mode));
  if (mode === 'transit' && leg.leg.publicTransit) {
    return `${leg.leg.publicTransit.lineName} · ${duration}`;
  }
  if (mode === 'uber' && leg.leg.rideHailing) return `${leg.leg.rideHailing.serviceName} · ${duration}`;
  return `A pé · ${duration}`;
}

interface LegDetailsProps {
  leg: DayLeg;
  mode: TransitMode;
  isSelected: boolean;
  onSelect?: () => void;
  onChangeMode: (mode: TransitMode) => void;
}

export function LegDetails({ leg, mode, isSelected, onSelect, onChangeMode }: LegDetailsProps) {
  const modes = availableModes(leg.leg);
  const originName = leg.from.activity.title;
  const destinationName = leg.to.activity.title;

  return (
    <section
      aria-label={`Deslocamento de ${originName} até ${destinationName}`}
      className={cn(
        'rounded-card border bg-surface/70 p-4 transition-[border-color,background-color,box-shadow] duration-200',
        isSelected ? 'border-accent/50 bg-accent/[0.04] shadow-card' : 'border-dashed border-strong'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {mode === 'transit' && leg.leg.publicTransit ? (
            <LineBadge transit={leg.leg.publicTransit} />
          ) : (
            <span className="flex h-6 w-9 items-center justify-center rounded-md bg-surface-2 text-ink">
              <ModeIcon mode={mode} />
            </span>
          )}
          <p className="tabular truncate text-sm font-semibold text-ink">{headline(leg, mode)}</p>
        </div>
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            aria-pressed={isSelected}
            className={cn(
              'pressable inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium',
              isSelected ? 'border-accent bg-accent text-accent-ink' : 'border-hairline bg-surface text-ink-2 hover:border-strong hover:text-ink'
            )}
          >
            <MapPinned className="h-3.5 w-3.5" aria-hidden />
            {isSelected ? 'No mapa' : 'Ver no mapa'}
          </button>
        )}
      </div>

      {modes.length > 1 && (
        <div role="radiogroup" aria-label="Como ir" className="mt-3 flex flex-wrap gap-1.5">
          {modes.map((option) => {
            const isActive = option === mode;
            const isRecommended = option === leg.leg.recommendedMode;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isActive}
                title={MODE_LABEL[option]}
                onClick={() => onChangeMode(option)}
                className={cn(
                  'pressable tabular inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium',
                  isActive ? 'border-ink bg-ink text-ink-inverse' : 'border-hairline bg-surface text-ink-2 hover:border-strong hover:text-ink'
                )}
              >
                <ModeIcon mode={option} vehicle={leg.leg.publicTransit?.vehicle} />
                {formatDuration(durationForMode(leg.leg, option))}
                {isRecommended && <span className={cn('text-2xs', isActive ? 'text-ink-inverse/70' : 'text-ink-3')}>sugerido</span>}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'transit' && leg.leg.publicTransit && (
        <TransitSteps departsAt={leg.leg.departsAt} transit={leg.leg.publicTransit} destinationName={destinationName} />
      )}
      {mode === 'uber' && leg.leg.rideHailing && <RideSteps leg={leg} originName={originName} destinationName={destinationName} />}
      {mode === 'walk' && leg.leg.walking && <WalkSteps leg={leg} destinationName={destinationName} />}

      {leg.leg.geometrySource === 'straight' && (
        <p className="mt-1 text-xs text-ink-3">Trajeto estimado em linha reta: este destino ainda não tem rotas verificadas.</p>
      )}
    </section>
  );
}
