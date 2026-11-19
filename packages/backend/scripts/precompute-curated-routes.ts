import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CURATED_CITY_PROFILES } from '../src/infrastructure/geo/curated/index.js';
import { CityProfile, CuratedPlace, coordinateKey, orderedDayPlaces } from '../src/infrastructure/geo/destination-profile.types.js';
import { CachedFetcher } from './lib/cached-fetch.js';
import { CityTransitQuery, LineDirection, LineStop, loadCityLines, nearestIndex } from './lib/osm-transit.js';
import { LatLng, distanceMeters, encodePolyline, pathLengthMeters, simplify } from './lib/polyline.js';
import { RoutePathData, routeWithValhalla } from './lib/valhalla.js';
import { PlaceImageData, findPlaceImage } from './lib/wikipedia.js';

const BACKEND_ROOT = resolve(__dirname, '..');
const CACHE_DIRECTORY = join(BACKEND_ROOT, 'scripts', '.cache');
const OUTPUT_FILE = join(BACKEND_ROOT, 'src', 'infrastructure', 'geo', 'curated', 'generated', 'curated-routes.generated.ts');

const MAX_STOP_DISTANCE_M = 900;
const MAX_TOTAL_ACCESS_M = 1500;
const WALKING_SPEED_M_PER_MIN = 80;
const WALK_DETOUR = 1.25;
const SAME_PLACE_M = 60;

const CITY_TRANSIT_QUERIES: Record<string, CityTransitQuery> = {
  austin: {
    bbox: '30.22,-97.80,30.34,-97.70',
    selectors: ['relation["type"="route"]["route"="bus"]["ref"~"^(801|803|1|7|10|20|30|3|4|18)$"]'],
  },
  'san-antonio': {
    bbox: '29.34,-98.53,29.50,-98.44',
    selectors: ['relation["type"="route"]["route"="bus"]["ref"~"^(9|10|14|42|100|5|7|11|20|36|46)$"]'],
  },
  tokyo: {
    bbox: '35.62,139.68,35.74,139.83',
    selectors: [
      'relation["type"="route"]["route"="subway"]',
      'relation["type"="route"]["route"="train"]["name"~"山手線|中央・総武|総武線各駅|中央線各駅"]',
    ],
  },
  paris: {
    bbox: '48.84,2.29,48.89,2.37',
    selectors: ['relation["type"="route"]["route"="subway"]["ref"~"^(2|3|4|7|8|9|12|14)$"]'],
  },
  'rio-de-janeiro': {
    bbox: '-23.00,-43.25,-22.89,-43.16',
    selectors: ['relation["type"="route"]["route"="subway"]', 'relation["type"="route"]["route"="tram"]'],
  },
  rome: {
    bbox: '41.87,12.44,41.92,12.51',
    selectors: ['relation["type"="route"]["route"="subway"]', 'relation["type"="route"]["route"="tram"]["ref"="8"]'],
  },
};

interface PrecomputedStop {
  name: string;
  lat: number;
  lng: number;
}

interface PrecomputedTransit {
  lineCode: string;
  towards: string;
  boardingStop: PrecomputedStop;
  alightingStop: PrecomputedStop;
  intermediateStops: string[];
  rideGeometry: string;
  rideDistanceMeters: number;
  walkToStop: RoutePathData;
  walkFromStop: RoutePathData;
}

interface PrecomputedLeg {
  walk: RoutePathData;
  drive: RoutePathData | null;
  transit: PrecomputedTransit | null;
}

const toLatLng = (place: CuratedPlace): LatLng => [place.coordinates[0], place.coordinates[1]];
const legKey = (from: CuratedPlace, to: CuratedPlace) => `${coordinateKey(from.coordinates)}>${coordinateKey(to.coordinates)}`;
const toStop = (stop: LineStop): PrecomputedStop => ({ name: stop.name, lat: stop.position[0], lng: stop.position[1] });

function seedOverpassCache(): void {
  const seedDirectory = process.env.TRAVECTO_OSM_SEED_DIR;
  if (!seedDirectory) return;
  for (const [cityId, query] of Object.entries(CITY_TRANSIT_QUERIES)) {
    const seedFile = join(seedDirectory, `lines-${cityId}.json`);
    const overpassQuery = `[out:json][timeout:240];(${query.selectors.map((selector) => `${selector}(${query.bbox});`).join('')});out body geom;`;
    const target = join(CACHE_DIRECTORY, `${createHash('sha1').update(`overpass:${overpassQuery}`).digest('hex')}.json`);
    if (existsSync(seedFile) && !existsSync(target)) copyFileSync(seedFile, target);
  }
}

interface TransitCandidate {
  line: LineDirection;
  boarding: number;
  alighting: number;
  estimatedMinutes: number;
}

function bestTransitCandidate(profile: CityProfile, lines: LineDirection[], origin: LatLng, destination: LatLng): TransitCandidate | null {
  let best: TransitCandidate | null = null;
  const directWalkMinutes = (distanceMeters(origin, destination) * WALK_DETOUR) / WALKING_SPEED_M_PER_MIN;

  for (const line of lines) {
    const lineProfile = profile.transit.lines[line.ref];
    if (!lineProfile) continue;

    line.stops.forEach((boardingStop, boarding) => {
      const toStopMeters = distanceMeters(origin, boardingStop.position);
      if (toStopMeters > MAX_STOP_DISTANCE_M) return;

      for (let alighting = boarding + 1; alighting < line.stops.length; alighting++) {
        const fromStopMeters = distanceMeters(line.stops[alighting].position, destination);
        if (fromStopMeters > MAX_STOP_DISTANCE_M || toStopMeters + fromStopMeters > MAX_TOTAL_ACCESS_M) continue;

        const estimatedMinutes =
          ((toStopMeters + fromStopMeters) * WALK_DETOUR) / WALKING_SPEED_M_PER_MIN +
          lineProfile.headwayMinutes / 2 +
          (alighting - boarding) * lineProfile.minutesPerStop;

        if (estimatedMinutes < directWalkMinutes * 0.9 && (!best || estimatedMinutes < best.estimatedMinutes)) {
          best = { line, boarding, alighting, estimatedMinutes };
        }
      }
    });
  }
  return best;
}

function rideSlice(line: LineDirection, boarding: number, alighting: number): LatLng[] | null {
  const start = nearestIndex(line.path, line.stops[boarding].position);
  const end = nearestIndex(line.path, line.stops[alighting].position);
  if (end <= start) return null;
  return line.path.slice(start, end + 1);
}

async function main() {
  mkdirSync(CACHE_DIRECTORY, { recursive: true });
  seedOverpassCache();

  const routing = new CachedFetcher(join(CACHE_DIRECTORY), 1100);
  const overpass = new CachedFetcher(join(CACHE_DIRECTORY), 4000);
  const osmApi = new CachedFetcher(join(CACHE_DIRECTORY), 1100);
  const wikipedia = new CachedFetcher(join(CACHE_DIRECTORY), 1500);

  const legs: Record<string, PrecomputedLeg> = {};
  const images: Record<string, PlaceImageData> = {};
  const report: string[] = [];

  for (const profile of CURATED_CITY_PROFILES) {
    console.log(`\n${profile.name}`);
    const query = CITY_TRANSIT_QUERIES[profile.id];
    let lines: LineDirection[] = [];
    try {
      lines = query ? await loadCityLines(overpass, osmApi, query) : [];
      console.log(`  ${lines.length} sentidos de linha carregados`);
    } catch (error) {
      console.warn(`  linhas indisponíveis: ${String(error).slice(0, 120)}`);
    }

    for (const day of profile.days) {
      const places = orderedDayPlaces(day);

      for (const place of places) {
        const key = coordinateKey(place.coordinates) + '|' + place.title;
        if (images[key] || !place.wikipedia) continue;
        const image = await findPlaceImage(wikipedia, place.wikipedia);
        if (image) images[key] = image;
      }

      for (let index = 0; index < places.length - 1; index++) {
        const from = places[index];
        const to = places[index + 1];
        const key = legKey(from, to);
        if (legs[key] || distanceMeters(toLatLng(from), toLatLng(to)) < SAME_PLACE_M) continue;

        const walk = await routeWithValhalla(routing, 'pedestrian', [toLatLng(from), toLatLng(to)]);
        const drive = walk.distanceMeters > 500 ? await routeWithValhalla(routing, 'auto', [toLatLng(from), toLatLng(to)]) : null;

        let transit: PrecomputedTransit | null = null;
        const candidate = bestTransitCandidate(profile, lines, toLatLng(from), toLatLng(to));
        const slice = candidate && rideSlice(candidate.line, candidate.boarding, candidate.alighting);
        if (candidate && slice) {
          const boardingStop = candidate.line.stops[candidate.boarding];
          const alightingStop = candidate.line.stops[candidate.alighting];
          const walkToStop = await routeWithValhalla(routing, 'pedestrian', [toLatLng(from), boardingStop.position]);
          const walkFromStop = await routeWithValhalla(routing, 'pedestrian', [alightingStop.position, toLatLng(to)]);
          transit = {
            lineCode: candidate.line.ref,
            towards: candidate.line.towards,
            boardingStop: toStop(boardingStop),
            alightingStop: toStop(alightingStop),
            intermediateStops: candidate.line.stops.slice(candidate.boarding + 1, candidate.alighting).map((stop) => stop.name),
            rideGeometry: encodePolyline(simplify(slice, 4)),
            rideDistanceMeters: Math.round(pathLengthMeters(slice)),
            walkToStop,
            walkFromStop,
          };
        }

        legs[key] = { walk, drive, transit };
        const summary = transit
          ? `${transit.lineCode} ${transit.boardingStop.name} → ${transit.alightingStop.name} (${transit.intermediateStops.length + 1} paradas)`
          : 'sem transporte público';
        report.push(`${profile.name}: ${from.title} → ${to.title}: a pé ${walk.distanceMeters} m · ${summary}`);
        console.log(`  ${from.title} → ${to.title}: ${summary}`);
      }
    }
  }

  mkdirSync(join(OUTPUT_FILE, '..'), { recursive: true });
  const body = `import { CuratedRouteData } from '../../route-data.types.js';

export const CURATED_ROUTES: CuratedRouteData = ${JSON.stringify({ legs, images }, null, 1)};
`;
  writeFileSync(OUTPUT_FILE, body);
  writeFileSync(join(CACHE_DIRECTORY, 'last-report.txt'), report.join('\n'));
  console.log(`\n${Object.keys(legs).length} trechos e ${Object.keys(images).length} fotos gravados em ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
