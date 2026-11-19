import L, { DivIcon, PathOptions } from 'leaflet';
import { Theme } from '../../hooks/useTheme.js';

export type MarkerState = 'idle' | 'hover' | 'selected';

export interface TileLayerConfig {
  url: string;
  attribution: string;
  subdomains: string;
}

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const CARTO_API_KEY = import.meta.env.VITE_CARTO_API_KEY?.trim();
const STADIA_API_KEY = import.meta.env.VITE_STADIA_API_KEY?.trim();

function publicOsmLayer(): TileLayerConfig {
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: OSM_ATTRIBUTION,
    subdomains: 'abc',
  };
}

export const TILE_LAYERS: Record<Theme, TileLayerConfig> = {
  light: publicOsmLayer(),
  dark: publicOsmLayer(),
};

const ROUTE_INK: Record<Theme, string> = { light: '#18181B', dark: '#E4E4E7' };
const ROUTE_CASING: Record<Theme, string> = { light: '#FFFFFF', dark: '#161618' };

const iconCache = new Map<string, DivIcon>();

export function stopIcon(order: number, state: MarkerState, kind: 'visit' | 'meal' = 'visit'): DivIcon {
  const key = `stop-${order}-${state}-${kind}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const icon = L.divIcon({
    className: 'tv-marker-host',
    html: `<span class="tv-marker" data-state="${state}" data-kind="${kind}" aria-hidden="true">${order}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
  iconCache.set(key, icon);
  return icon;
}

export function transitStopIcon(lineColor: string, emphasis: 'normal' | 'active' | 'muted'): DivIcon {
  const key = `transit-stop-${lineColor}-${emphasis}`;
  const cached = iconCache.get(key);
  if (cached) return cached;
  const icon = L.divIcon({
    className: 'tv-marker-host',
    html: `<span class="tv-transit-stop" data-emphasis="${emphasis}" style="--line-color:${lineColor}" aria-hidden="true"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
  iconCache.set(key, icon);
  return icon;
}

export function dotIcon(): DivIcon {
  const cached = iconCache.get('dot');
  if (cached) return cached;
  const icon = L.divIcon({
    className: 'tv-marker-host',
    html: '<span class="tv-marker" data-kind="dot" aria-hidden="true"></span>',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
  iconCache.set('dot', icon);
  return icon;
}

export function labelIcon(text: string): DivIcon {
  const key = `label-${text}`;
  const cached = iconCache.get(key);
  if (cached) return cached;
  const safeText = text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
  const icon = L.divIcon({
    className: 'tv-marker-host',
    html: `<span class="tv-day-label">${safeText}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
  iconCache.set(key, icon);
  return icon;
}

export interface LegStyle {
  casing?: PathOptions;
  line: PathOptions;
}

export type SegmentKind = 'walk' | 'ride' | 'drive';

export function segmentStyle(
  kind: SegmentKind,
  lineColor: string | undefined,
  theme: Theme,
  emphasis: 'normal' | 'active' | 'muted'
): LegStyle {
  const opacity = emphasis === 'muted' ? 0.2 : 1;
  const widthBoost = emphasis === 'active' ? 1.5 : 0;

  if (kind === 'ride' && lineColor) {
    return {
      casing: { color: ROUTE_CASING[theme], weight: 9 + widthBoost, opacity: opacity * 0.95, lineCap: 'round', lineJoin: 'round' },
      line: { color: lineColor, weight: 5 + widthBoost, opacity, lineCap: 'round', lineJoin: 'round' },
    };
  }

  if (kind === 'drive') {
    return {
      casing: { color: ROUTE_CASING[theme], weight: 7 + widthBoost, opacity: opacity * 0.8, lineCap: 'round', lineJoin: 'round' },
      line: { color: ROUTE_INK[theme], weight: 3.5 + widthBoost, opacity: opacity * 0.9, dashArray: '10 8', lineCap: 'round', lineJoin: 'round' },
    };
  }

  return {
    line: {
      color: ROUTE_INK[theme],
      weight: 4 + widthBoost,
      opacity: opacity * 0.85,
      dashArray: '1 8',
      lineCap: 'round',
      lineJoin: 'round',
    },
  };
}

export function overviewSegmentStyle(kind: SegmentKind, lineColor: string | undefined, theme: Theme): PathOptions {
  if (kind === 'ride' && lineColor) {
    return { color: lineColor, weight: 3, opacity: 0.9, lineCap: 'round', lineJoin: 'round' };
  }
  return {
    color: ROUTE_INK[theme],
    weight: kind === 'walk' ? 3 : 2.5,
    opacity: 0.55,
    dashArray: kind === 'walk' ? '1 6' : '6 6',
    lineCap: 'round',
    lineJoin: 'round',
  };
}
