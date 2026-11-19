import { randomUUID } from 'crypto';
import { toItineraryDto } from '../../../application/contracts/itinerary.contract.js';
import { Activity, TimeSlot } from '../../../domain/entities/activity.entity.js';
import { DayPlan } from '../../../domain/entities/day-plan.entity.js';
import { DestinationPreference } from '../../../domain/entities/destination-preference.entity.js';
import {
  CurrencyConversionInfo,
  DocumentCitation,
  EstimatedSpend,
  Itinerary,
  WeatherInfo,
} from '../../../domain/entities/itinerary.entity.js';
import { TransitLeg } from '../../../domain/entities/transit-leg.entity.js';
import { IMobilityPlanner } from '../../../domain/repositories/mobility-planner.interface.js';
import { MoneyAmount } from '../../../domain/types/common.types.js';
import { extractGuideTip } from '../../rag/guide-tip-extractor.js';
import {
  PlannedDay,
  TIME_SLOT_BY_ROLE,
  allocateDaysToCities,
  buildTripTitle,
  dayStartMinutes,
  describeWeather,
  excludedTipTerms,
  formatClockTime,
  joinCityNames,
  mobilityPreferenceFor,
  nextStartMinutes,
  planCityDay,
} from '../itinerary-planning.js';
import { TravectoStateType } from '../travecto-graph-state.js';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const PASSENGERS_PER_CAR = 4;

const roundMoney = (value: number): number => Math.round(value * 100) / 100;

function legCostFor(leg: TransitLeg, travelersCount: number): number {
  if (leg.recommendedMode === 'transit' && leg.publicTransit) {
    return leg.publicTransit.fareEstimate.amount * travelersCount;
  }
  if (leg.recommendedMode === 'uber' && leg.rideHailing) {
    const { min, max } = leg.rideHailing.estimatedPriceRange;
    return ((min + max) / 2) * Math.ceil(travelersCount / PASSENGERS_PER_CAR);
  }
  return 0;
}

function scheduleDay(plannedDay: PlannedDay, prefs: DestinationPreference, mobilityPlanner: IMobilityPlanner) {
  const preference = mobilityPreferenceFor(prefs.style.type);
  const starts: number[] = [];
  const legs: Array<TransitLeg | undefined> = [];

  plannedDay.places.forEach((place, index) => {
    if (index === 0) {
      starts.push(dayStartMinutes(prefs.style.pace));
      return;
    }
    const previous = plannedDay.places[index - 1];
    const previousEnd = starts[index - 1] + previous.durationMinutes;
    const leg = mobilityPlanner.planLeg({
      origin: { name: previous.title, coordinates: previous.coordinates },
      destination: { name: place.title, coordinates: place.coordinates },
      transitNetworkId: plannedDay.profile?.id ?? null,
      localCurrency: plannedDay.currency,
      preference,
      departsAt: formatClockTime(previousEnd),
      preferredMode: previous.nextLegMode,
    });
    legs[index - 1] = leg ?? undefined;
    starts.push(nextStartMinutes(place.role, previousEnd + (leg?.durationMinutes ?? 0)));
  });

  return { starts, legs };
}

function buildDay(
  plannedDay: PlannedDay,
  dayNumber: number,
  prefs: DestinationPreference,
  citations: readonly DocumentCitation[],
  mobilityPlanner: IMobilityPlanner
): DayPlan {
  const dayDate = new Date(prefs.dateRange.startDate.getTime() + (dayNumber - 1) * MILLISECONDS_PER_DAY);
  const excludedTerms = excludedTipTerms(plannedDay);
  const { starts, legs } = scheduleDay(plannedDay, prefs, mobilityPlanner);

  const activities = plannedDay.places.map((place, index): Activity => {
    const guideTip = extractGuideTip(citations, { title: place.title, location: place.location }, excludedTerms);
    return new Activity({
      id: randomUUID(),
      kind: place.kind,
      title: place.title,
      description: place.description,
      location: place.location,
      category: place.category,
      timeSlot: TIME_SLOT_BY_ROLE[place.role],
      startTime: formatClockTime(starts[index]),
      durationMinutes: place.durationMinutes,
      estimatedCostPerPerson: place.costPerPerson,
      coordinates: place.coordinates,
      coordinatesPrecision: place.coordinatesPrecision,
      meal: place.meal,
      image: place.image,
      localTip: guideTip?.text ?? place.localTip,
      sourceCitations: guideTip ? [guideTip.source] : [],
      transitToNext: legs[index],
    });
  });

  const activitiesCost = activities.reduce(
    (sum, activity) => sum + activity.estimatedCostPerPerson.amount * prefs.travelersCount,
    0
  );
  const transfersCost = legs.reduce((sum, leg) => sum + (leg ? legCostFor(leg, prefs.travelersCount) : 0), 0);
  const bySlot = (slot: TimeSlot) => activities.filter((activity) => activity.timeSlot === slot);

  return new DayPlan({
    dayNumber,
    date: dayDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }),
    isoDate: dayDate.toISOString().slice(0, 10),
    city: plannedDay.city.name,
    theme: plannedDay.theme,
    morning: bySlot('morning'),
    afternoon: bySlot('afternoon'),
    evening: bySlot('evening'),
    dayCostEstimate: { amount: roundMoney(activitiesCost + transfersCost), currency: plannedDay.currency },
  });
}

function summarizeSpend(
  days: readonly DayPlan[],
  budgetCurrency: string,
  exchangeRates: Readonly<Record<string, number>>
): EstimatedSpend {
  const totalsByCurrency = new Map<string, number>();
  let inBudgetCurrency = 0;

  for (const { dayCostEstimate } of days) {
    totalsByCurrency.set(dayCostEstimate.currency, (totalsByCurrency.get(dayCostEstimate.currency) ?? 0) + dayCostEstimate.amount);
    const rate = dayCostEstimate.currency === budgetCurrency ? 1 : exchangeRates[dayCostEstimate.currency];
    if (rate) inBudgetCurrency += dayCostEstimate.amount / rate;
  }

  const local: MoneyAmount[] = [...totalsByCurrency].map(([currency, amount]) => ({ amount: roundMoney(amount), currency }));
  return { local, inBudgetCurrency: { amount: Math.round(inBudgetCurrency), currency: budgetCurrency } };
}

export function createSynthesizeItineraryNode(mobilityPlanner: IMobilityPlanner) {
  return async function synthesizeItineraryNode(state: TravectoStateType): Promise<Partial<TravectoStateType>> {
    const prefs = state.preferences;
    const destination = state.destinationProfile;
    if (!prefs || !destination) {
      throw new Error('Preferências ou destino ausentes no nó synthesize_itinerary.');
    }

    const citations = state.ragContext?.citations ?? [];
    const weather = state.mcpWeather;
    const currency = state.mcpCurrency;

    const visitDays = allocateDaysToCities(destination.cities, prefs.days);
    const visitedCities = [...new Set(visitDays.map((visit) => visit.city))];
    const days = visitDays.map((visit, index) => buildDay(planCityDay(visit), index + 1, prefs, citations, mobilityPlanner));

    const temperatureMinC = weather?.temperatureMin ?? 16;
    const temperatureMaxC = weather?.temperatureMax ?? 26;
    const rainyProbability = weather?.rainyDaysProbability ?? 'Moderada';

    const weatherInfo: WeatherInfo = {
      destination: weather?.destination ?? prefs.destination,
      season: weather?.season ?? 'Temporada recomendada',
      temperatureRange: `${temperatureMinC}°C – ${temperatureMaxC}°C`,
      temperatureMinC,
      temperatureMaxC,
      condition: describeWeather(temperatureMinC, temperatureMaxC, rainyProbability),
      advice: weather?.climateSummary ?? 'Condições estáveis para passeios ao ar livre.',
      rainyProbability,
      bestClothing: weather?.bestClothing ?? 'Roupas em camadas leves e calçados confortáveis para caminhar.',
    };

    const currencyConversion: CurrencyConversionInfo = {
      baseCurrency: currency?.baseCurrency ?? prefs.budget.currency,
      targetCurrency: currency?.targetCurrency ?? prefs.budget.currency,
      exchangeRate: currency?.exchangeRate ?? 1,
      convertedAmount: currency?.convertedAmount ?? prefs.budget.amount,
      formattedConversion: currency?.formattedConversion ?? prefs.budget.format(),
      practicalTip: currency?.paymentMethodAdvice ?? 'Cartões multimoeda costumam ter as menores taxas de conversão.',
    };

    const allActivities = days.flatMap((day) => day.getAllActivities());
    const legs = allActivities.flatMap((activity) => (activity.transitToNext ? [activity.transitToNext] : []));
    const transitLegCount = legs.filter((leg) => leg.recommendedMode === 'transit').length;
    const mealCount = allActivities.filter((activity) => activity.kind === 'meal').length;

    const itinerary = new Itinerary({
      id: randomUUID(),
      title: buildTripTitle(visitedCities),
      destination: prefs.destination,
      cities: visitedCities,
      dateRange: prefs.dateRange,
      budget: prefs.budget,
      travelersCount: prefs.travelersCount,
      style: prefs.style,
      days,
      weatherInfo,
      currencyConversion,
      citations,
      estimatedSpend: summarizeSpend(days, prefs.budget.currency, state.exchangeRates),
      summary: `${prefs.days} ${prefs.days === 1 ? 'dia' : 'dias'} em ${joinCityNames(visitedCities)}: ${allActivities.length - mealCount} visitas, ${mealCount} refeições e ${transitLegCount} trechos de transporte público.`,
    });

    const contract = toItineraryDto(itinerary);
    const streetLegs = legs.filter((leg) => leg.geometrySource === 'street').length;
    const log = `[synthesize_itinerary] ${contract.days.length} dias, ${allActivities.length} paradas e ${legs.length} trechos (${streetLegs} com rota pelas ruas). Contrato ItinerarySchema (Zod) validado.`;

    return { currentStep: 'synthesize_itinerary', itinerary, stepLogs: [log] };
  };
}
