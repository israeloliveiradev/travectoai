export interface WeatherToolOutput {
  destination: string;
  season: string;
  temperatureAverage: string;
  temperatureMin: number;
  temperatureMax: number;
  rainyDaysProbability: string;
  climateSummary: string;
  bestClothing: string;
  seasonalAlert?: string;
  uvIndex: string;
}

export interface CurrencyToolOutput {
  baseCurrency: string;
  targetCurrency: string;
  currencySymbol: string;
  exchangeRate: number;
  originalAmount: number;
  convertedAmount: number;
  formattedConversion: string;
  purchasingPowerContext: string;
  paymentMethodAdvice: string;
  atmTips: string;
}
