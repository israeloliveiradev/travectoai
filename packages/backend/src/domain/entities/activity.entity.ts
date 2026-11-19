import { MoneyAmount, PriceRange } from '../types/common.types.js';
import { GeoCoordinates } from '../value-objects/geo-coordinates.vo.js';
import { TransitLeg } from './transit-leg.entity.js';

export type TimeSlot = 'morning' | 'afternoon' | 'evening';

export type CoordinatesPrecision = 'exact' | 'approximate';

export type ActivityKind = 'visit' | 'meal';

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface MealInfo {
  readonly type: MealType;
  readonly cuisine: string;
  readonly mustTry: string;
  readonly priceRange: PriceRange;
}

export interface PlaceImage {
  readonly url: string;
  readonly credit: string;
  readonly sourceUrl: string;
}

export interface ActivityProps {
  id: string;
  kind: ActivityKind;
  title: string;
  description: string;
  location: string;
  category: string;
  timeSlot: TimeSlot;
  startTime: string;
  durationMinutes: number;
  estimatedCostPerPerson: MoneyAmount;
  coordinates: GeoCoordinates;
  coordinatesPrecision: CoordinatesPrecision;
  meal?: MealInfo;
  image?: PlaceImage;
  localTip?: string;
  sourceCitations?: string[];
  transitToNext?: TransitLeg;
}

const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MINUTES_PER_DAY = 24 * 60;

function addMinutes(clockTime: string, minutes: number): string {
  const [hours, mins] = clockTime.split(':').map(Number);
  const total = (((hours * 60 + mins + minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export class Activity {
  readonly id: string;
  readonly kind: ActivityKind;
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly category: string;
  readonly timeSlot: TimeSlot;
  readonly startTime: string;
  readonly endTime: string;
  readonly durationMinutes: number;
  readonly estimatedCostPerPerson: MoneyAmount;
  readonly coordinates: GeoCoordinates;
  readonly coordinatesPrecision: CoordinatesPrecision;
  readonly meal?: MealInfo;
  readonly image?: PlaceImage;
  readonly localTip?: string;
  readonly sourceCitations: string[];
  readonly transitToNext?: TransitLeg;

  constructor(props: ActivityProps) {
    if (!CLOCK_TIME_PATTERN.test(props.startTime)) {
      throw new Error(`Horário de início inválido: "${props.startTime}". Use o formato HH:mm.`);
    }
    if (!Number.isInteger(props.durationMinutes) || props.durationMinutes <= 0) {
      throw new Error('A duração de uma atividade deve ser um número inteiro de minutos maior que zero.');
    }
    if (props.estimatedCostPerPerson.amount < 0) {
      throw new Error('O custo estimado de uma atividade não pode ser negativo.');
    }
    if (props.kind === 'meal' && !props.meal) {
      throw new Error('Uma refeição precisa dos detalhes de cozinha e faixa de preço.');
    }

    this.id = props.id;
    this.kind = props.kind;
    this.title = props.title;
    this.description = props.description;
    this.location = props.location;
    this.category = props.category;
    this.timeSlot = props.timeSlot;
    this.startTime = props.startTime;
    this.endTime = addMinutes(props.startTime, props.durationMinutes);
    this.durationMinutes = props.durationMinutes;
    this.estimatedCostPerPerson = props.estimatedCostPerPerson;
    this.coordinates = props.coordinates;
    this.coordinatesPrecision = props.coordinatesPrecision;
    this.meal = props.meal;
    this.image = props.image;
    this.localTip = props.localTip;
    this.sourceCitations = props.sourceCitations ?? [];
    this.transitToNext = props.transitToNext;
  }
}
