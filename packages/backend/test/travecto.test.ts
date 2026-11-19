import test from 'node:test';
import assert from 'node:assert';
import { Budget } from '../src/domain/value-objects/budget.vo.js';
import { DateRange } from '../src/domain/value-objects/date-range.vo.js';
import { TravelStyle, TravelStyleType } from '../src/domain/value-objects/travel-style.vo.js';
import { GeoCoordinates } from '../src/domain/value-objects/geo-coordinates.vo.js';
import { DestinationPreference } from '../src/domain/entities/destination-preference.entity.js';
import { TransitLeg } from '../src/domain/entities/transit-leg.entity.js';
import { DestinationNotFoundError } from '../src/domain/repositories/destination-atlas.interface.js';
import { Ok, Err, isSuccess, isFailure, Result } from '../src/domain/types/common.types.js';
import { ItinerarySchema, toItineraryDto } from '../src/application/contracts/itinerary.contract.js';
import { TravectoVectorEngine } from '../src/infrastructure/rag/travecto-vector-engine.js';
import { DEFAULT_TRAVEL_GUIDES } from '../src/infrastructure/rag/default-travel-guides.js';
import { extractGuideTip } from '../src/infrastructure/rag/guide-tip-extractor.js';
import { TravectoMCPServer } from '../src/infrastructure/mcp/mcp-server.js';
import { MCPClientAdapter } from '../src/infrastructure/mcp/mcp-client-adapter.js';
import { TravectoGraphOrchestrator } from '../src/infrastructure/langgraph/travecto-graph-orchestrator.js';
import { TravectoDestinationAtlas } from '../src/infrastructure/geo/travecto-destination-atlas.js';
import { TravectoMobilityPlanner } from '../src/infrastructure/mobility/travecto-mobility-planner.js';
import { CuratedDestinationCatalog } from '../src/infrastructure/geo/curated-destination-catalog.js';
import { CURATED_ROUTES } from '../src/infrastructure/geo/curated/generated/curated-routes.generated.js';
import { ListCuratedDestinationsUseCase } from '../src/application/use-cases/list-curated-destinations.use-case.js';

const CAPITOL = GeoCoordinates.of(30.27469, -97.74052);
const BULLOCK_MUSEUM = GeoCoordinates.of(30.28029, -97.73915);
const CONGRESS_BRIDGE = GeoCoordinates.of(30.26139, -97.74529);

async function createOrchestrator(guides = DEFAULT_TRAVEL_GUIDES) {
  const vectorEngine = new TravectoVectorEngine();
  for (const guide of guides) {
    await vectorEngine.addDocument(guide.title, guide.destination, guide.content, guide.metadata);
  }
  const mcpClient = new MCPClientAdapter(new TravectoMCPServer());
  return new TravectoGraphOrchestrator(
    vectorEngine,
    mcpClient,
    new TravectoDestinationAtlas(),
    new TravectoMobilityPlanner()
  );
}

function tripPreference(destination: string, days: number, style: TravelStyleType = 'cultural') {
  return new DestinationPreference({
    destination,
    days,
    budget: Budget.create(10000, 'BRL', 'moderate'),
    style: TravelStyle.create(style, 'balanced'),
    travelersCount: 2,
    specialInterests: [],
    departureDate: new Date('2026-11-13T00:00:00.000Z'),
  });
}

test('Domain - Value Objects & Entity Validation', () => {
  const budget = Budget.create(6000, 'BRL', 'moderate');
  assert.strictEqual(budget.amount, 6000);
  assert.strictEqual(budget.currency, 'BRL');
  assert.strictEqual(budget.tier, 'moderate');

  assert.strictEqual(DateRange.fromDays(5).durationInDays, 5);

  const style = TravelStyle.create('cultural', 'balanced');
  assert.strictEqual(style.type, 'cultural');
  assert.ok(style.focusKeywords.length > 0);

  const pref = new DestinationPreference({
    destination: 'Tóquio',
    days: 4,
    budget,
    style,
    travelersCount: 2,
    specialInterests: ['gastronomia', 'templos'],
  });
  assert.strictEqual(pref.destination, 'Tóquio');
  assert.strictEqual(pref.days, 4);

  assert.throws(() => Budget.create(-100, 'BRL'), /não pode ser negativo/);
  assert.throws(
    () =>
      new DestinationPreference({ destination: 'Paris', days: 0, budget, style, travelersCount: 1, specialInterests: [] }),
    /entre 1 e 30/
  );
});

test('Domain - Result Pattern & Type Guards', () => {
  const successRes: Result<number, string> = Ok(42);
  const failureRes: Result<number, string> = Err('Erro na operação');

  assert.strictEqual(isSuccess(successRes), true);
  assert.strictEqual(isFailure(successRes), false);
  if (isSuccess(successRes)) assert.strictEqual(successRes.data, 42);

  assert.strictEqual(isFailure(failureRes), true);
  if (isFailure(failureRes)) assert.strictEqual(failureRes.error, 'Erro na operação');
});

test('Domain - GeoCoordinates measures real distances and rejects invalid points', () => {
  const capitolToMuseumKm = CAPITOL.distanceKmTo(BULLOCK_MUSEUM);
  assert.ok(capitolToMuseumKm > 0.6 && capitolToMuseumKm < 0.7, `distância inesperada: ${capitolToMuseumKm}`);

  const shifted = CAPITOL.offsetBy(90, 1);
  assert.ok(Math.abs(CAPITOL.distanceKmTo(shifted) - 1) < 0.01);

  assert.throws(() => GeoCoordinates.of(91, 0), /Latitude inválida/);
  assert.throws(() => GeoCoordinates.of(0, 181), /Longitude inválida/);
});

test('Domain - TransitLeg requires details for the recommended mode and valid times', () => {
  const walking = { distanceMeters: 2000, durationMinutes: 25, geometry: '_p~iF~ps|U_ulLnnqC', steps: [] };
  assert.throws(
    () => new TransitLeg({ distanceKm: 2, durationMinutes: 10, recommendedMode: 'transit', geometrySource: 'street', departsAt: '10:00' }),
    /precisa dos detalhes/
  );
  assert.throws(
    () => new TransitLeg({ distanceKm: 2, durationMinutes: 25, recommendedMode: 'walk', geometrySource: 'street', departsAt: '25:00', walking }),
    /Horário de saída inválido/
  );
  const leg = new TransitLeg({ distanceKm: 2, durationMinutes: 25, recommendedMode: 'walk', geometrySource: 'street', departsAt: '10:00', walking });
  assert.strictEqual(leg.withDeparture('11:30').departsAt, '11:30');
});

test('Infrastructure - Destination atlas resolves multi-city trips offline', async () => {
  const atlas = new TravectoDestinationAtlas();

  const texas = await atlas.resolve('Austin & San Antonio, Texas');
  assert.deepStrictEqual(texas.cities.map((city) => city.name), ['Austin', 'San Antonio']);
  assert.ok(texas.cities.every((city) => city.source === 'curated' && city.currency === 'USD'));

  const christmas = await atlas.resolve('Natal em Gramado');
  assert.deepStrictEqual(christmas.cities.map((city) => city.name), ['Gramado']);

  const natal = await atlas.resolve('Natal');
  assert.strictEqual(natal.cities[0].region, 'Rio Grande do Norte, Brasil');

  const lisbon = await atlas.resolve('Lisboa');
  assert.strictEqual(lisbon.cities[0].currency, 'EUR');

  await assert.rejects(() => atlas.resolve('Cidade Inexistente de Teste'), DestinationNotFoundError);
});

test('Infrastructure - Mobility planner uses precomputed street routes, stops and lines', () => {
  const planner = new TravectoMobilityPlanner();
  const request = (origin: GeoCoordinates, destination: GeoCoordinates, transitNetworkId: string | null = 'austin') => ({
    origin: { name: 'Origem', coordinates: origin },
    destination: { name: 'Destino', coordinates: destination },
    transitNetworkId,
    localCurrency: 'USD',
    preference: 'balanced' as const,
    departsAt: '16:15',
  });

  const busLeg = planner.planLeg(request(BULLOCK_MUSEUM, CONGRESS_BRIDGE));
  assert.ok(busLeg);
  assert.strictEqual(busLeg.geometrySource, 'street');
  assert.strictEqual(busLeg.recommendedMode, 'transit');
  const bus = busLeg.publicTransit;
  assert.ok(bus);
  assert.strictEqual(bus.lineCode, '1');
  assert.strictEqual(bus.operator, 'CapMetro');
  assert.ok(bus.boardingStop.name.length > 0 && bus.alightingStop.name.length > 0);
  assert.ok(bus.stopCount >= 1);
  assert.ok(bus.walkToStop.steps.length > 0, 'instruções de caminhada até a parada');
  assert.strictEqual(bus.durationMinutes, bus.walkToStop.durationMinutes + bus.waitMinutes + bus.rideMinutes + bus.walkFromStop.durationMinutes);
  assert.deepStrictEqual(bus.fareEstimate, { amount: 1.25, currency: 'USD' });
  assert.ok(busLeg.rideHailing && busLeg.rideHailing.estimatedPriceRange.min <= busLeg.rideHailing.estimatedPriceRange.max);

  const walkLeg = planner.planLeg(request(CAPITOL, GeoCoordinates.of(30.27773, -97.73632)));
  assert.ok(walkLeg);
  assert.strictEqual(walkLeg.recommendedMode, 'walk');
  assert.ok(walkLeg.walking && walkLeg.walking.steps.length > 0);

  const estimatedLeg = planner.planLeg(request(GeoCoordinates.of(38.7223, -9.1393), GeoCoordinates.of(38.7, -9.15), null));
  assert.ok(estimatedLeg);
  assert.strictEqual(estimatedLeg.geometrySource, 'straight');

  assert.strictEqual(planner.planLeg(request(CAPITOL, CAPITOL)), null);
});

test('Infrastructure - Precomputed routes keep directions, stops and walking steps readable', () => {
  const nonLatinScript = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
  for (const leg of Object.values(CURATED_ROUTES.legs)) {
    const walkingSteps = [leg.walk, leg.transit?.walkToStop, leg.transit?.walkFromStop].flatMap((path) => path?.steps ?? []);
    for (const step of walkingSteps) assert.doesNotMatch(step.instruction, nonLatinScript, step.instruction);
    if (!leg.transit) continue;
    for (const name of [leg.transit.towards, leg.transit.boardingStop.name, leg.transit.alightingStop.name]) {
      assert.doesNotMatch(name, nonLatinScript, name);
    }
  }
});

test('Application - Curated catalog lists destinations with article photos and transit counts', () => {
  const destinations = new ListCuratedDestinationsUseCase(new CuratedDestinationCatalog()).execute();
  assert.strictEqual(destinations.length, 6);
  for (const destination of destinations) {
    assert.ok(destination.cover, `${destination.name} sem foto de capa`);
    assert.match(destination.cover.url, /^https:\/\/(upload|thumb)\.wikimedia\.org\//);
    assert.doesNotMatch(destination.cover.url, /\.svg|logo|flag|map/i);
    assert.match(destination.cover.sourceUrl, /^https:\/\/(en|pt|ja)\.wikipedia\.org\/wiki\//);
  }
  const byId = new Map(destinations.map((destination) => [destination.id, destination]));
  assert.strictEqual(byId.get('tokyo')?.cover?.credit, 'Wikipedia · Sensō-ji');
  for (const id of ['austin', 'tokyo', 'paris']) assert.ok((byId.get(id)?.transitLegs ?? 0) > 0, `${id} sem trechos de transporte`);
});

test('Infrastructure - Vector engine keeps guide bullets intact and finds them', async () => {
  const engine = new TravectoVectorEngine();
  const doc = await engine.addDocument(
    'Guia Teste Tóquio',
    'Tóquio',
    '# Templos e Shinkansen\nRegras de bagagem no Shinkansen exigem reserva de assentos para malas grandes. Visite o templo Senso-ji em Asakusa pela manhã para evitar filas.'
  );
  assert.ok(doc.id);
  assert.ok(doc.chunkCount >= 1);

  const searchResults = await engine.similaritySearch('bagagem shinkansen trem', 3, 'Tóquio');
  assert.ok(searchResults.length > 0);
  assert.ok(searchResults[0].content.includes('Shinkansen'));
  assert.ok(searchResults[0].score > 0);

  assert.strictEqual((await engine.similaritySearch('', 3)).length, 0);
});

test('Infrastructure - Guide tip extractor turns a matching bullet into a local tip', () => {
  const citations = [
    {
      source: 'Guia Local Austin (Seção 4)',
      chunkId: 'austin-4',
      content:
        '## Atrações e dicas locais\n- **Congress Avenue Bridge**: de março a outubro, a maior colônia urbana de morcegos da América do Norte deixa a ponte ao entardecer. Chegue 30 minutos antes do pôr do sol e assista do gramado da margem sul.',
    },
  ];

  const tip = extractGuideTip(
    citations,
    { title: 'Revoada dos morcegos na Congress Avenue Bridge', location: 'Lady Bird Lake' },
    new Set(['austin', 'texas'])
  );
  assert.ok(tip);
  assert.strictEqual(tip.source, 'Guia Local Austin (Seção 4)');
  assert.ok(tip.text.includes('Chegue 30 minutos antes do pôr do sol'));

  assert.strictEqual(
    extractGuideTip(citations, { title: 'Biblioteca Presidencial LBJ', location: 'Universidade do Texas' }, new Set()),
    null
  );
});

test('Infrastructure - MCP Tools Execution', async () => {
  const client = new MCPClientAdapter(new TravectoMCPServer());

  assert.strictEqual((await client.listTools()).length, 2);

  const weather = await client.callTool('weather_forecast_tool', { destination: 'Paris', month: 6 });
  assert.strictEqual(weather.success, true);
  assert.ok(weather.data);

  const currency = await client.callTool('currency_exchange_tool', {
    destination: 'Tóquio',
    baseCurrency: 'BRL',
    amount: 1000,
  });
  assert.strictEqual(currency.success, true);
  assert.ok(currency.data);

  const unknownTool = await client.callTool('non_existent_tool', {});
  assert.strictEqual(unknownTool.success, false);
  assert.ok(unknownTool.error?.includes('não encontrada'));
});

test('Infrastructure - LangGraph pipeline returns a georeferenced itinerary that satisfies ItinerarySchema', async () => {
  const orchestrator = await createOrchestrator();
  const executedSteps: string[] = [];

  const itinerary = await orchestrator.orchestrate(tripPreference('Roma', 3), (step) => {
    executedSteps.push(`${step.step}:${step.status}`);
  });

  assert.strictEqual(itinerary.days.length, 3);
  assert.strictEqual(itinerary.destination, 'Roma');
  assert.ok(['collect_preferences', 'retrieve_context', 'call_mcp_tools', 'synthesize_itinerary'].every((node) =>
    executedSteps.some((step) => step.startsWith(node))
  ));

  const romeCenter = itinerary.cities[0].center;
  for (const day of itinerary.days) {
    const activities = day.getAllActivities();
    assert.ok(activities.length >= 4, 'visitas e refeições do dia');
    assert.ok(activities.some((activity) => activity.kind === 'meal'));
    assert.ok(activities.every((activity) => activity.coordinates.distanceKmTo(romeCenter) < 15));
    assert.ok(activities.slice(0, -1).every((activity) => activity.transitToNext !== undefined));
    assert.strictEqual(activities[activities.length - 1].transitToNext, undefined);
  }

  const dto = toItineraryDto(itinerary);
  assert.strictEqual(ItinerarySchema.safeParse(dto).success, true);
  assert.strictEqual(dto.days[0].isoDate, '2026-11-13');
});

test('Infrastructure - Austin & San Antonio trip splits days and uses CapMetro and guide tips', async () => {
  const orchestrator = await createOrchestrator();
  const itinerary = await orchestrator.orchestrate(tripPreference('Austin & San Antonio, Texas', 10));

  assert.strictEqual(itinerary.title, 'Austin & San Antonio, Texas');
  assert.deepStrictEqual(
    itinerary.days.map((day) => day.city),
    [...Array(5).fill('Austin'), ...Array(5).fill('San Antonio')]
  );

  const activities = itinerary.days.flatMap((day) => day.getAllActivities());
  const transitLines = activities.flatMap((activity) =>
    activity.transitToNext?.recommendedMode === 'transit' ? [activity.transitToNext.publicTransit?.lineName] : []
  );
  assert.ok(transitLines.includes('801 MetroRapid'), `linhas usadas: ${transitLines.join(', ')}`);

  for (const day of itinerary.days) {
    const meals = day.getAllActivities().filter((activity) => activity.kind === 'meal');
    assert.ok(meals.length >= 2, `dia ${day.dayNumber} precisa de almoço e jantar`);
    assert.ok(meals.every((meal) => meal.meal && meal.meal.cuisine.length > 0));
    const stops = day.getAllActivities();
    for (let index = 1; index < stops.length; index++) {
      assert.ok(stops[index].startTime >= stops[index - 1].endTime, `horários sobrepostos no dia ${day.dayNumber}`);
    }
  }
  assert.ok(activities.filter((activity) => activity.image).length >= 15, 'fotos das atrações');
  assert.ok(
    activities.every((activity) => !activity.transitToNext || activity.transitToNext.geometrySource === 'street'),
    'todos os trechos curados seguem as ruas'
  );

  const byTitle = (title: string) => {
    const activity = activities.find((candidate) => candidate.title === title);
    assert.ok(activity, `atividade ausente: ${title}`);
    return activity;
  };
  assert.ok(byTitle('Revoada dos morcegos na Congress Avenue Bridge').localTip?.includes('pôr do sol'));
  assert.ok(byTitle('Barton Springs Pool').sourceCitations.length > 0);
  assert.ok(byTitle('O Álamo').sourceCitations.length > 0);
  for (const title of ['Biblioteca Presidencial LBJ', 'McNay Art Museum', "Jantar no Terry Black's Barbecue"]) {
    assert.deepStrictEqual(byTitle(title).sourceCitations, [], `dica de guia indevida em ${title}`);
  }
  assert.ok(activities.every((activity) => activity.coordinatesPrecision === 'exact'));
  assert.strictEqual(itinerary.currencyConversion.targetCurrency, 'USD');
  assert.ok(itinerary.estimatedSpend.inBudgetCurrency.amount > 0);
});

test('Infrastructure - Worst case data hardening (break-ui)', async () => {
  const orchestrator = await createOrchestrator([]);

  const itinerary = await orchestrator.orchestrate(
    new DestinationPreference({
      destination: 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch & 斯瓦尔巴群岛',
      days: 1,
      budget: Budget.create(1489750, 'BRL', 'luxury'),
      style: TravelStyle.create('adventure', 'fast'),
      travelersCount: 8,
      specialInterests: ['ártico', 'polos', 'nevasca'],
    })
  );

  assert.strictEqual(itinerary.days.length, 1);
  assert.ok(itinerary.title.includes('Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch'));
  assert.ok(itinerary.days[0].getAllActivities().every((activity) => activity.coordinatesPrecision === 'approximate'));
  assert.ok(itinerary.estimatedSpend.inBudgetCurrency.amount > 0);
  assert.strictEqual(ItinerarySchema.safeParse(toItineraryDto(itinerary)).success, true);
});
