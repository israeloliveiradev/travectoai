import { Activity, DayPlan, Itinerary, TimeSlot, TransitMode, TransitToNext } from '../types/index.js';

export const TIME_SLOT_LABEL: Record<TimeSlot, string> = {
  morning: 'Manhã',
  afternoon: 'Tarde',
  evening: 'Noite',
};

export interface DayStop {
  readonly activity: Activity;
  readonly order: number;
}

export interface DayLeg {
  readonly key: string;
  readonly from: DayStop;
  readonly to: DayStop;
  readonly leg: TransitToNext;
}

export function dayStops(day: DayPlan): DayStop[] {
  return [...day.morning, ...day.afternoon, ...day.evening].map((activity, index) => ({
    activity,
    order: index + 1,
  }));
}

export function dayLegs(day: DayPlan): DayLeg[] {
  const stops = dayStops(day);
  return stops.flatMap((stop, index) => {
    const next = stops[index + 1];
    const leg = stop.activity.transitToNext;
    return next && leg ? [{ key: stop.activity.id, from: stop, to: next, leg }] : [];
  });
}

export interface LegSegment {
  readonly kind: 'walk' | 'ride' | 'drive';
  readonly geometry: string;
  readonly lineColor?: string;
}

export function legSegments(leg: TransitToNext, mode: TransitMode): LegSegment[] {
  if (mode === 'transit' && leg.publicTransit) {
    return [
      { kind: 'walk', geometry: leg.publicTransit.walkToStop.geometry },
      { kind: 'ride', geometry: leg.publicTransit.rideGeometry, lineColor: leg.publicTransit.lineColor },
      { kind: 'walk', geometry: leg.publicTransit.walkFromStop.geometry },
    ];
  }
  if (mode === 'uber' && leg.rideHailing) return [{ kind: 'drive', geometry: leg.rideHailing.geometry }];
  if (leg.walking) return [{ kind: 'walk', geometry: leg.walking.geometry }];
  return [];
}

export function availableModes(leg: TransitToNext): TransitMode[] {
  const modes: TransitMode[] = [];
  if (leg.publicTransit) modes.push('transit');
  if (leg.rideHailing) modes.push('uber');
  if (leg.walking) modes.push('walk');
  return modes;
}

export function durationForMode(leg: TransitToNext, mode: TransitMode): number {
  if (mode === 'transit') return leg.publicTransit?.durationMinutes ?? leg.durationMinutes;
  if (mode === 'uber') return leg.rideHailing?.durationMinutes ?? leg.durationMinutes;
  return leg.walking?.durationMinutes ?? leg.durationMinutes;
}

export function tripStopCount(itinerary: Itinerary): number {
  return itinerary.days.reduce((sum, day) => sum + dayStops(day).length, 0);
}

export function relativeLuminance(hexColor: string): number {
  const channels = [1, 3, 5].map((offset) => parseInt(hexColor.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function readableTextOn(hexColor: string): string {
  return relativeLuminance(hexColor) > 0.2 ? '#18181B' : '#FFFFFF';
}
