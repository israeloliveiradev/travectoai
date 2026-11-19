import { CachedFetcher, USER_AGENT } from './cached-fetch.js';
import { LatLng, decodePolyline, encodePolyline, simplify } from './polyline.js';

const VALHALLA_ENDPOINT = 'https://valhalla1.openstreetmap.de/route';

export type ValhallaCosting = 'pedestrian' | 'auto' | 'bus';

export interface RouteStepData {
  readonly instruction: string;
  readonly distanceMeters: number;
}

export interface RoutePathData {
  readonly distanceMeters: number;
  readonly durationMinutes: number;
  readonly geometry: string;
  readonly steps: RouteStepData[];
}

interface ValhallaManeuver {
  instruction: string;
  length: number;
  type: number;
}

interface ValhallaResponse {
  trip: {
    legs: Array<{ shape: string; maneuvers: ValhallaManeuver[]; summary: { length: number; time: number } }>;
    summary: { length: number; time: number };
  };
}

const CJK = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\u30FC\\u3005（）]';
const CJK_NAME = `${CJK}[^\\s/.,]*`;
const NAME_WITH_CJK = `[^\\s.,]*${CJK}[^\\s.,]*`;

const GRAMMAR_FIXES: Array<[RegExp, string]> = [
  [new RegExp(`${CJK_NAME}/(\\p{Script=Latin}[^/.,]*)`, 'gu'), '$1'],
  [new RegExp(`/${CJK_NAME}`, 'gu'), ''],
  [new RegExp(`\\s(?:em|para|na|no|pela|pelo|at|onto|toward)\\s${NAME_WITH_CJK}(?=[.,]|$)`, 'gu'), ''],
  [new RegExp(`\\s(?:(?:em|para|na|no|pela|pelo|at|onto|toward)\\s)?${NAME_WITH_CJK}.*?(?=\\.?$)`, 'gu'), ''],
  [/\bBear (à (?:esquerda|direita))/g, 'Mantenha-se $1'],
  [/\bTurn (à (?:esquerda|direita))/g, 'Vire $1'],
  [/\bPegue a Balsa\b/g, 'Pegue a balsa'],
  [/\.\.$/, '.'],
  [/\bTake the stairs\b/g, 'Use a escada'],
  [/\bTake the escalator\b/g, 'Use a escada rolante'],
  [/\bTake the elevator\b/g, 'Use o elevador'],
  [/\bthe crosswalk\b/g, 'a faixa de pedestres'],
  [/\bEnter the roundabout and take the (\S+) exit onto\b/g, 'Entre na rotatória e pegue a $1 saída para'],
  [/\bEnter (.+?) and take the (\S+) exit onto\b/g, 'Entre em $1 e pegue a $2 saída para'],
  [/\s+toward\s+/g, ' em direção a '],
  [/\s+onto\s+/g, ' para '],
  [/\s+at\s+/g, ' em '],
  [/\bem a\b/g, 'na'],
  [/\bem o\b/g, 'no'],
  [/\bem as\b/g, 'nas'],
  [/\bem os\b/g, 'nos'],
  [/\bde a\b/g, 'da'],
  [/\bde o\b/g, 'do'],
  [/\bpara a calçada\b/g, 'pela calçada'],
  [/\. Então, V/g, '. Depois, v'],
];

function polishInstruction(text: string): string {
  return GRAMMAR_FIXES.reduce((current, [pattern, replacement]) => current.replace(pattern, replacement), text).trim();
}

const ARRIVAL_MANEUVER_TYPES = new Set([4, 5, 6]);

export async function routeWithValhalla(
  fetcher: CachedFetcher,
  costing: ValhallaCosting,
  points: readonly LatLng[]
): Promise<RoutePathData> {
  const request = {
    locations: points.map(([lat, lon]) => ({ lat, lon })),
    costing,
    directions_options: { language: 'pt-BR', units: 'kilometers' },
  };
  const url = `${VALHALLA_ENDPOINT}?json=${encodeURIComponent(JSON.stringify(request))}`;
  const response = await fetcher.json<ValhallaResponse>(`valhalla:${url}`, () =>
    fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(30000) })
  );

  const shape = response.trip.legs.flatMap((leg) => decodePolyline(leg.shape, 6));
  const steps = response.trip.legs
    .flatMap((leg) => leg.maneuvers)
    .filter((maneuver) => !ARRIVAL_MANEUVER_TYPES.has(maneuver.type) && maneuver.length > 0.005)
    .map((maneuver) => ({ instruction: polishInstruction(maneuver.instruction), distanceMeters: Math.round(maneuver.length * 1000) }));

  return {
    distanceMeters: Math.round(response.trip.summary.length * 1000),
    durationMinutes: Math.max(1, Math.round(response.trip.summary.time / 60)),
    geometry: encodePolyline(simplify(shape, 3)),
    steps,
  };
}
