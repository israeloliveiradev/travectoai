import { CachedFetcher, NonRetryableError, USER_AGENT } from './cached-fetch.js';
import { LatLng, distanceMeters } from './polyline.js';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

interface OverpassMember {
  type: 'node' | 'way' | 'relation';
  ref: number;
  role: string;
  lat?: number;
  lon?: number;
  geometry?: Array<{ lat: number; lon: number }>;
}

interface OverpassRelation {
  type: 'relation';
  id: number;
  tags?: Record<string, string>;
  members: OverpassMember[];
}

interface OverpassNode {
  type: 'node';
  id: number;
  lat: number;
  lon: number;
  tags?: Record<string, string>;
}

export interface LineStop {
  readonly name: string;
  readonly position: LatLng;
}

export interface LineDirection {
  readonly ref: string;
  readonly towards: string;
  readonly stops: readonly LineStop[];
  readonly path: readonly LatLng[];
}

export interface CityTransitQuery {
  readonly bbox: string;
  readonly selectors: readonly string[];
}

const NEAR_METERS = 25;

function overpassRequest(query: string, attempt: { value: number }) {
  return () => {
    const endpoint = OVERPASS_ENDPOINTS[attempt.value++ % OVERPASS_ENDPOINTS.length];
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'User-Agent': USER_AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(300000),
    });
  };
}

function stitchWays(members: OverpassMember[]): LatLng[] {
  const ways = members
    .filter((member) => member.type === 'way' && member.geometry && member.geometry.length > 1)
    .map((member) => member.geometry!.map((point): LatLng => [point.lat, point.lon]));
  if (ways.length === 0) return [];

  const isNear = (first: LatLng, second: LatLng) => distanceMeters(first, second) < NEAR_METERS;
  let path = [...ways[0]];

  if (ways.length > 1) {
    const second = ways[1];
    const firstTouchesSecond = isNear(path[0], second[0]) || isNear(path[0], second[second.length - 1]);
    if (firstTouchesSecond) path.reverse();
  }

  for (const way of ways.slice(1)) {
    const end = path[path.length - 1];
    if (isNear(end, way[0])) path = path.concat(way.slice(1));
    else if (isNear(end, way[way.length - 1])) path = path.concat([...way].reverse().slice(1));
    else if (distanceMeters(end, way[0]) <= distanceMeters(end, way[way.length - 1])) path = path.concat(way);
    else path = path.concat([...way].reverse());
  }
  return path;
}

const LATIN_TEXT = /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}'’&/-]+$/u;

function stopName(tags: Record<string, string> | undefined): string | null {
  if (!tags) return null;
  const local = tags.name?.trim();
  if (local && LATIN_TEXT.test(local)) return local;
  return tags['name:en']?.trim() || local || null;
}

function orderedStops(relation: OverpassRelation, nodes: Map<number, OverpassNode>): LineStop[] {
  const stops: LineStop[] = [];
  for (const member of relation.members) {
    if (member.type !== 'node' || !/stop|platform/.test(member.role)) continue;
    const node = nodes.get(member.ref);
    const name = stopName(node?.tags);
    if (!node || !name) continue;
    const previous = stops[stops.length - 1];
    if (previous && previous.name === name) continue;
    stops.push({ name, position: [node.lat, node.lon] });
  }
  return stops;
}

async function fetchNodesFromOsmApi(fetcher: CachedFetcher, ids: readonly number[]): Promise<OverpassNode[]> {
  const url = `https://api.openstreetmap.org/api/0.6/nodes.json?nodes=${ids.join(',')}`;
  try {
    const json = await fetcher.json<{ elements: OverpassNode[] }>(
      `osm-api:${url}`,
      async () => {
        const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(60000) });
        if (response.status === 404 || response.status === 410) throw new MissingNodesError();
        return response;
      },
      3
    );
    return json.elements;
  } catch (error) {
    if (!(error instanceof MissingNodesError) || ids.length === 1) return [];
    const middle = Math.ceil(ids.length / 2);
    return [
      ...(await fetchNodesFromOsmApi(fetcher, ids.slice(0, middle))),
      ...(await fetchNodesFromOsmApi(fetcher, ids.slice(middle))),
    ];
  }
}

class MissingNodesError extends NonRetryableError {}

export async function loadCityLines(
  fetcher: CachedFetcher,
  nodeFetcher: CachedFetcher,
  query: CityTransitQuery
): Promise<LineDirection[]> {
  const attempt = { value: 0 };
  const relationsQuery = `[out:json][timeout:240];(${query.selectors.map((selector) => `${selector}(${query.bbox});`).join('')});out body geom;`;
  const relationsJson = await fetcher.json<{ elements: OverpassRelation[] }>(
    `overpass:${relationsQuery}`,
    overpassRequest(relationsQuery, attempt),
    12
  );

  const nodeIds = [
    ...new Set(relationsJson.elements.flatMap((relation) => relation.members.filter((m) => m.type === 'node').map((m) => m.ref))),
  ];
  const nodes = new Map<number, OverpassNode>();
  for (let start = 0; start < nodeIds.length; start += 300) {
    for (const node of await fetchNodesFromOsmApi(nodeFetcher, nodeIds.slice(start, start + 300))) nodes.set(node.id, node);
  }

  return relationsJson.elements
    .filter((relation) => relation.tags?.ref)
    .map((relation) => {
      const stops = orderedStops(relation, nodes);
      return {
        ref: relation.tags!.ref,
        towards: terminusName(relation.tags!, stops),
        stops,
        path: stitchWays(relation.members),
      };
    })
    .filter((line) => line.stops.length >= 2 && line.path.length >= 2);
}

function terminusName(tags: Record<string, string>, stops: readonly LineStop[]): string {
  const declared = stopName({ name: tags.to ?? '', 'name:en': tags['to:en'] ?? '' });
  if (declared && LATIN_TEXT.test(declared)) return declared;
  return stops[stops.length - 1]?.name ?? declared ?? '';
}

export function nearestIndex(path: readonly LatLng[], point: LatLng): number {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  path.forEach((candidate, index) => {
    const distance = distanceMeters(candidate, point);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });
  return bestIndex;
}
