import { cn } from '../../lib/cn.js';
import { formatDuration, pluralize } from '../../lib/format.js';
import { DayLeg, dayStops, durationForMode } from '../../lib/itinerary.js';
import { Itinerary, TransitMode } from '../../types/index.js';
import { TripView } from '../map/TripMap.js';

const MATERIAL = 'material rounded-card border border-hairline bg-surface/85 shadow-float backdrop-blur-xl backdrop-saturate-150';

function legLabel(leg: DayLeg, mode: TransitMode): string {
  const duration = formatDuration(durationForMode(leg.leg, mode));
  if (mode === 'transit' && leg.leg.publicTransit) {
    const { lineName, boardingStop, alightingStop } = leg.leg.publicTransit;
    return `${lineName} · ${boardingStop.name} → ${alightingStop.name} · ${duration}`;
  }
  if (mode === 'uber' && leg.leg.rideHailing) return `${leg.leg.rideHailing.serviceName} · ${duration}`;
  return `A pé · ${duration}`;
}

interface MapContextChipProps {
  itinerary: Itinerary | null;
  view: TripView;
  selectedLeg: DayLeg | null;
  selectedLegMode: TransitMode | null;
  isPlanning: boolean;
  previewLabel: string | null;
}

export function MapContextChip({ itinerary, view, selectedLeg, selectedLegMode, isPlanning, previewLabel }: MapContextChipProps) {
  let title: string;
  let detail: string | null = null;

  if (isPlanning) {
    title = previewLabel ?? 'Localizando destino…';
    detail = 'Montando o roteiro';
  } else if (!itinerary) {
    title = 'Escolha um destino';
    detail = 'Toque em uma sugestão no mapa ou use o formulário';
  } else if (view.kind === 'overview') {
    title = itinerary.title;
    detail = `${pluralize(itinerary.days.length, 'dia', 'dias')} · toque em um dia para abrir`;
  } else {
    const day = itinerary.days.find((candidate) => candidate.dayNumber === view.dayNumber) ?? itinerary.days[0];
    title = `Dia ${day.dayNumber} · ${day.city}`;
    detail =
      selectedLeg && selectedLegMode
        ? `${selectedLeg.from.order} → ${selectedLeg.to.order} · ${legLabel(selectedLeg, selectedLegMode)}`
        : pluralize(dayStops(day).length, 'parada', 'paradas');
  }

  return (
    <div className={cn(MATERIAL, 'pointer-events-auto min-w-0 max-w-[26rem] px-3.5 py-2.5')} aria-live="polite">
      <p className="truncate text-sm font-semibold text-ink">{title}</p>
      {detail && <p className="tabular truncate text-xs text-ink-2">{detail}</p>}
    </div>
  );
}

export function MapLegend() {
  return (
    <div className={cn(MATERIAL, 'pointer-events-auto flex items-center gap-4 px-3.5 py-2 text-xs text-ink-2')}>
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="h-0 w-5 rounded-full border-t-[3px] border-solid border-ink" />
        Ônibus e metrô
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="h-0 w-5 border-t-2 border-dashed border-ink" />
        Carro
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden className="h-0 w-5 border-t-[3px] border-dotted border-ink" />A pé
      </span>
    </div>
  );
}
