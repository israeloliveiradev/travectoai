import { DestinationCity } from '../repositories/destination-atlas.interface.js';
import { MoneyAmount } from '../types/common.types.js';
import { Budget } from '../value-objects/budget.vo.js';
import { DateRange } from '../value-objects/date-range.vo.js';
import { TravelStyle } from '../value-objects/travel-style.vo.js';
import { DayPlan } from './day-plan.entity.js';

export interface WeatherInfo {
  destination: string;
  season: string;
  temperatureRange: string;
  temperatureMinC: number;
  temperatureMaxC: number;
  condition: string;
  advice: string;
  rainyProbability: string;
  bestClothing: string;
}

export interface CurrencyConversionInfo {
  baseCurrency: string;
  targetCurrency: string;
  exchangeRate: number;
  convertedAmount: number;
  formattedConversion: string;
  practicalTip: string;
}

export interface DocumentCitation {
  source: string;
  chunkId: string;
  content: string;
  destination?: string;
  relevanceScore?: number;
}

export interface EstimatedSpend {
  local: MoneyAmount[];
  inBudgetCurrency: MoneyAmount;
}

export interface ItineraryProps {
  id: string;
  title: string;
  destination: string;
  cities: DestinationCity[];
  dateRange: DateRange;
  budget: Budget;
  travelersCount: number;
  style: TravelStyle;
  days: DayPlan[];
  weatherInfo: WeatherInfo;
  currencyConversion: CurrencyConversionInfo;
  citations: DocumentCitation[];
  estimatedSpend: EstimatedSpend;
  summary: string;
  createdAt?: Date;
}

export class Itinerary {
  readonly id: string;
  readonly title: string;
  readonly destination: string;
  readonly cities: DestinationCity[];
  readonly dateRange: DateRange;
  readonly budget: Budget;
  readonly travelersCount: number;
  readonly style: TravelStyle;
  readonly days: DayPlan[];
  readonly weatherInfo: WeatherInfo;
  readonly currencyConversion: CurrencyConversionInfo;
  readonly citations: DocumentCitation[];
  readonly estimatedSpend: EstimatedSpend;
  readonly summary: string;
  readonly createdAt: Date;

  constructor(props: ItineraryProps) {
    if (props.days.length === 0) {
      throw new Error('Um roteiro precisa de pelo menos um dia planejado.');
    }
    if (props.cities.length === 0) {
      throw new Error('Um roteiro precisa de pelo menos uma cidade de destino.');
    }

    this.id = props.id;
    this.title = props.title;
    this.destination = props.destination;
    this.cities = props.cities;
    this.dateRange = props.dateRange;
    this.budget = props.budget;
    this.travelersCount = props.travelersCount;
    this.style = props.style;
    this.days = props.days;
    this.weatherInfo = props.weatherInfo;
    this.currencyConversion = props.currencyConversion;
    this.citations = props.citations;
    this.estimatedSpend = props.estimatedSpend;
    this.summary = props.summary;
    this.createdAt = props.createdAt ?? new Date();
  }
}
