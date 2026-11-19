import { LatLngBounds, LatLngTuple, latLngBounds } from 'leaflet';
import { Fragment, useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import { Theme } from '../../hooks/useTheme.js';
import { formatCost, formatDuration } from '../../lib/format.js';
import { DayLeg, DayStop, TIME_SLOT_LABEL, dayLegs, dayStops, legSegments } from '../../lib/itinerary.js';
import { cachedDecode } from '../../lib/polyline.js';
import { Coordinates, DayPlan, Itinerary, TransitMode } from '../../types/index.js';
import {
  MarkerState,
  TILE_LAYERS,
  dotIcon,
  labelIcon,
  overviewSegmentStyle,
  segmentStyle,
  stopIcon,
  transitStopIcon,
} from './map-styles.js';

export type TripView = { kind: 'day'; dayNumber: number } | { kind: 'overview' };

export interface MapSuggestion {
  id: string;
  label: string;
  center: Coordinates;
}

export interface TripMapProps {
  itinerary: Itinerary | null;
  view: TripView;
  previewCenters: Coordinates[];
  suggestions: MapSuggestion[];
  hoveredActivityId: string | null;
  selectedActivityId: string | null;
  selectedLegKey: string | null;
  legModes: Record<string, TransitMode>;
  theme: Theme;
  reducedMotion: boolean;
  onHoverActivity: (activityId: string | null) => void;
  onSelectActivity: (activityId: string) => void;
  onShowInTimeline: (activityId: string) => void;
  onSelectLeg: (legKey: string) => void;
  onSelectDay: (dayNumber: number) => void;
  onPickSuggestion: (suggestionId: string) => void;
  scrollWheelZoom?: boolean;
}

const WORLD_CENTER: LatLngTuple = [24, -20];
const WORLD_ZOOM = 2;
const WORLD_BOUNDS = latLngBounds([-85.05, -1080], [85.05, 1080]);
const FIT_PADDING: [number, number] = [56, 56];

const toTuple = (coordinates: Coordinates): LatLngTuple => [coordinates.lat, coordinates.lng];

function boundsOf(points: Coordinates[]): LatLngBounds | null {
  return points.length > 0 ? latLngBounds(points.map(toTuple)) : null;
}

interface ViewportTarget {
  key: string;
  bounds: LatLngBounds | null;
  maxZoom: number;
}

function MapViewport({ target, reducedMotion }: { target: ViewportTarget; reducedMotion: boolean }) {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!target.bounds) {
      map.setView(WORLD_CENTER, WORLD_ZOOM, { animate: !reducedMotion });
      return;
    }
    const options = { padding: FIT_PADDING, maxZoom: target.maxZoom };
    if (reducedMotion) {
      map.fitBounds(target.bounds, { ...options, animate: false });
    } else {
      map.flyToBounds(target.bounds, { ...options, duration: 0.75, easeLinearity: 0.2 });
    }
  }, [map, target.key, reducedMotion]);

  return null;
}

function StopPopup({ stop, onShowInTimeline }: { stop: DayStop; onShowInTimeline: (activityId: string) => void }) {
  const { activity } = stop;
  return (
    <div className="w-56">
      <p className="tabular text-xs font-medium text-ink-3">
        {activity.startTime} · {TIME_SLOT_LABEL[activity.timeSlot]} · {formatDuration(activity.durationMinutes)}
      </p>
      <p className="mt-1 text-md font-semibold leading-snug text-ink">{activity.title}</p>
      <p className="mt-0.5 text-sm text-ink-2">
        {activity.category} · {formatCost(activity.estimatedCostPerPerson)}
      </p>
      {activity.coordinatesPrecision === 'approximate' && (
        <p className="mt-1 text-xs text-ink-3">Localização aproximada</p>
      )}
      <button
        type="button"
        onClick={() => onShowInTimeline(activity.id)}
        className="pressable mt-3 inline-flex h-8 w-full items-center justify-center rounded-control bg-ink text-sm font-semibold text-ink-inverse"
      >
        Ver no roteiro
      </button>
    </div>
  );
}

function markerStateFor(activityId: string, hovered: string | null, selected: string | null): MarkerState {
  if (selected === activityId) return 'selected';
  if (hovered === activityId) return 'hover';
  return 'idle';
}

function DayLayer({ day, props }: { day: DayPlan; props: TripMapProps }) {
  const stops = dayStops(day);
  const legs = dayLegs(day);

  const emphasisFor = (leg: DayLeg) => {
    if (!props.selectedLegKey) return 'normal' as const;
    return leg.key === props.selectedLegKey ? ('active' as const) : ('muted' as const);
  };

  return (
    <>
      {legs.map((leg) => {
        const mode = props.legModes[leg.key] ?? leg.leg.recommendedMode;
        const emphasis = emphasisFor(leg);
        const handlers = { click: () => props.onSelectLeg(leg.key) };
        return legSegments(leg.leg, mode).map((segment, index) => {
          const style = segmentStyle(segment.kind, segment.lineColor, props.theme, emphasis);
          const positions = cachedDecode(segment.geometry);
          return (
            <Fragment key={`${leg.key}-${mode}-${index}-${props.theme}-${emphasis}`}>
              {style.casing && <Polyline positions={positions} pathOptions={style.casing} eventHandlers={handlers} />}
              <Polyline positions={positions} pathOptions={style.line} eventHandlers={handlers} />
            </Fragment>
          );
        });
      })}
      {legs.flatMap((leg) => {
        const mode = props.legModes[leg.key] ?? leg.leg.recommendedMode;
        const transit = leg.leg.publicTransit;
        if (mode !== 'transit' || !transit) return [];
        const emphasis = emphasisFor(leg);
        return [transit.boardingStop, transit.alightingStop].map((transitStop, index) => (
          <Marker
            key={`${leg.key}-stop-${index}`}
            position={toTuple(transitStop.coordinates)}
            icon={transitStopIcon(transit.lineColor, emphasis)}
            zIndexOffset={-500}
            title={`${index === 0 ? 'Embarque' : 'Desembarque'}: ${transitStop.name} (${transit.lineName})`}
            eventHandlers={{ click: () => props.onSelectLeg(leg.key) }}
          />
        ));
      })}
      {stops.map((stop) => {
        const state = markerStateFor(stop.activity.id, props.hoveredActivityId, props.selectedActivityId);
        return (
          <Marker
            key={stop.activity.id}
            position={toTuple(stop.activity.coordinates)}
            icon={stopIcon(stop.order, state, stop.activity.kind)}
            zIndexOffset={state === 'idle' ? 0 : 1000}
            title={`${stop.order}. ${stop.activity.title}`}
            alt={`${stop.order}. ${stop.activity.title}`}
            eventHandlers={{
              mouseover: () => props.onHoverActivity(stop.activity.id),
              mouseout: () => props.onHoverActivity(null),
              click: () => props.onSelectActivity(stop.activity.id),
            }}
          >
            <Popup closeButton={false} offset={[0, -4]}>
              <StopPopup stop={stop} onShowInTimeline={props.onShowInTimeline} />
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

interface CityCluster {
  city: string;
  firstDay: number;
  lastDay: number;
  center: Coordinates;
}

function clusterByCity(itinerary: Itinerary): CityCluster[] {
  const clusters: Array<CityCluster & { points: Coordinates[] }> = [];
  for (const day of itinerary.days) {
    const points = dayStops(day).map((stop) => stop.activity.coordinates);
    const current = clusters[clusters.length - 1];
    if (current && current.city === day.city) {
      current.lastDay = day.dayNumber;
      current.points.push(...points);
    } else {
      clusters.push({ city: day.city, firstDay: day.dayNumber, lastDay: day.dayNumber, center: points[0], points });
    }
  }
  return clusters.map(({ points, ...cluster }) => ({
    ...cluster,
    center: {
      lat: Math.max(...points.map((point) => point.lat)),
      lng: points.reduce((sum, point) => sum + point.lng, 0) / points.length,
    },
  }));
}

function OverviewLayer({ itinerary, props }: { itinerary: Itinerary; props: TripMapProps }) {
  return (
    <>
      {itinerary.days.map((day) => (
        <Fragment key={day.dayNumber}>
          {dayLegs(day).flatMap((leg) =>
            legSegments(leg.leg, leg.leg.recommendedMode).map((segment, index) => (
              <Polyline
                key={`${leg.key}-${index}-${props.theme}`}
                positions={cachedDecode(segment.geometry)}
                pathOptions={overviewSegmentStyle(segment.kind, segment.lineColor, props.theme)}
                interactive={false}
              />
            ))
          )}
          {dayStops(day).map((stop) => (
            <Marker key={stop.activity.id} position={toTuple(stop.activity.coordinates)} icon={dotIcon()} interactive={false} />
          ))}
        </Fragment>
      ))}
      {clusterByCity(itinerary).map((cluster) => {
        const days = cluster.firstDay === cluster.lastDay ? `Dia ${cluster.firstDay}` : `Dias ${cluster.firstDay}–${cluster.lastDay}`;
        return (
          <Marker
            key={`${cluster.city}-${cluster.firstDay}`}
            position={toTuple(cluster.center)}
            icon={labelIcon(`${cluster.city} · ${days}`)}
            zIndexOffset={500}
            title={`Abrir o dia ${cluster.firstDay}`}
            eventHandlers={{ click: () => props.onSelectDay(cluster.firstDay) }}
          />
        );
      })}
    </>
  );
}

function viewportTargetFor(props: TripMapProps): ViewportTarget {
  const { itinerary, view } = props;

  if (!itinerary) {
    if (props.previewCenters.length > 0) {
      const key = props.previewCenters.map((center) => `${center.lat},${center.lng}`).join('|');
      return { key: `preview-${key}`, bounds: boundsOf(props.previewCenters), maxZoom: 11 };
    }
    return { key: 'suggestions', bounds: boundsOf(props.suggestions.map((suggestion) => suggestion.center)), maxZoom: 3 };
  }

  if (view.kind === 'overview') {
    const allPoints = itinerary.days.flatMap((day) => dayStops(day).map((stop) => stop.activity.coordinates));
    return { key: `overview-${itinerary.id}`, bounds: boundsOf(allPoints), maxZoom: 13 };
  }

  const day = itinerary.days.find((candidate) => candidate.dayNumber === view.dayNumber) ?? itinerary.days[0];
  const selectedLeg = dayLegs(day).find((leg) => leg.key === props.selectedLegKey);
  if (selectedLeg) {
    const mode = props.legModes[selectedLeg.key] ?? selectedLeg.leg.recommendedMode;
    const segmentPoints = legSegments(selectedLeg.leg, mode).flatMap((segment) =>
      cachedDecode(segment.geometry).map(([lat, lng]) => ({ lat, lng }))
    );
    return {
      key: `leg-${selectedLeg.key}-${mode}`,
      bounds: boundsOf([selectedLeg.from.activity.coordinates, selectedLeg.to.activity.coordinates, ...segmentPoints]),
      maxZoom: 16,
    };
  }

  const selectedStop = dayStops(day).find((stop) => stop.activity.id === props.selectedActivityId);
  if (selectedStop) {
    return { key: `stop-${selectedStop.activity.id}`, bounds: boundsOf([selectedStop.activity.coordinates]), maxZoom: 15 };
  }

  return {
    key: `day-${itinerary.id}-${day.dayNumber}`,
    bounds: boundsOf(dayStops(day).map((stop) => stop.activity.coordinates)),
    maxZoom: 15,
  };
}

export function TripMap(props: TripMapProps) {
  const { itinerary, view, theme } = props;
  const target = viewportTargetFor(props);
  const tiles = TILE_LAYERS[theme];

  const activeDay = useMemo(() => {
    if (!itinerary || view.kind !== 'day') return null;
    return itinerary.days.find((day) => day.dayNumber === view.dayNumber) ?? itinerary.days[0];
  }, [itinerary, view]);

  return (
    <MapContainer
      center={WORLD_CENTER}
      zoom={WORLD_ZOOM}
      zoomControl={false}
      zoomSnap={0.5}
      scrollWheelZoom={props.scrollWheelZoom ?? true}
      maxBounds={WORLD_BOUNDS}
      maxBoundsViscosity={1}
      worldCopyJump
      className="h-full w-full"
    >
      <TileLayer
        key={`${theme}-${tiles.url}`}
        url={tiles.url}
        attribution={tiles.attribution}
        subdomains={tiles.subdomains || 'abc'}
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      <MapViewport target={target} reducedMotion={props.reducedMotion} />

      {activeDay && <DayLayer day={activeDay} props={props} />}
      {itinerary && view.kind === 'overview' && <OverviewLayer itinerary={itinerary} props={props} />}
      {!itinerary &&
        props.previewCenters.length === 0 &&
        props.suggestions.map((suggestion) => (
          <Marker
            key={suggestion.id}
            position={toTuple(suggestion.center)}
            icon={labelIcon(suggestion.label)}
            title={`Planejar ${suggestion.label}`}
            eventHandlers={{ click: () => props.onPickSuggestion(suggestion.id) }}
          />
        ))}
      {!itinerary &&
        props.previewCenters.map((center) => (
          <Marker key={`${center.lat},${center.lng}`} position={toTuple(center)} icon={dotIcon()} interactive={false} />
        ))}
    </MapContainer>
  );
}
