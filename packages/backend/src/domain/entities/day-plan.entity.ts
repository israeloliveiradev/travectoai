import { MoneyAmount } from '../types/common.types.js';
import { Activity } from './activity.entity.js';

export interface DayPlanProps {
  dayNumber: number;
  date: string;
  isoDate: string;
  city: string;
  theme: string;
  morning: Activity[];
  afternoon: Activity[];
  evening: Activity[];
  dayCostEstimate: MoneyAmount;
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class DayPlan {
  readonly dayNumber: number;
  readonly date: string;
  readonly isoDate: string;
  readonly city: string;
  readonly theme: string;
  readonly morning: Activity[];
  readonly afternoon: Activity[];
  readonly evening: Activity[];
  readonly dayCostEstimate: MoneyAmount;

  constructor(props: DayPlanProps) {
    if (!ISO_DATE_PATTERN.test(props.isoDate)) {
      throw new Error(`Data do dia inválida: "${props.isoDate}". Use o formato AAAA-MM-DD.`);
    }

    this.dayNumber = props.dayNumber;
    this.date = props.date;
    this.isoDate = props.isoDate;
    this.city = props.city;
    this.theme = props.theme;
    this.morning = props.morning;
    this.afternoon = props.afternoon;
    this.evening = props.evening;
    this.dayCostEstimate = props.dayCostEstimate;
  }

  getAllActivities(): Activity[] {
    return [...this.morning, ...this.afternoon, ...this.evening];
  }
}
