export type TimeSlot = 'morning' | 'afternoon' | 'evening';
export type BudgetTier = 'backpacker' | 'moderate' | 'luxury';
export type TravelStyleType = 'cultural' | 'gastronomic' | 'adventure' | 'relax' | 'budget' | 'luxury' | 'family';
export type TravelPace = 'slow' | 'balanced' | 'fast';
export type TransitMode = 'transit' | 'uber' | 'walk';
export type TransitVehicle = 'metro' | 'rapid_bus' | 'bus' | 'tram' | 'train';
export type CoordinatesPrecision = 'exact' | 'approximate';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Money {
  amount: number;
  currency: string;
}

export interface PriceRange {
  min: number;
  max: number;
  currency: string;
}

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
}

export interface RoutePath {
  distanceMeters: number;
  durationMinutes: number;
  geometry: string;
  steps: RouteStep[];
}

export interface TransitStop {
  name: string;
  coordinates: Coordinates;
}

export interface PublicTransitOption {
  lineName: string;
  lineCode: string;
  lineColor: string;
  operator: string;
  vehicle: TransitVehicle;
  direction: string;
  headwayMinutes: number;
  boardingStop: TransitStop;
  alightingStop: TransitStop;
  intermediateStops: string[];
  stopCount: number;
  walkToStop: RoutePath;
  waitMinutes: number;
  rideMinutes: number;
  rideGeometry: string;
  walkFromStop: RoutePath;
  durationMinutes: number;
  fareEstimate: Money;
  paymentTip: string;
}

export interface RideHailingOption {
  serviceName: string;
  estimatedPriceRange: PriceRange;
  durationMinutes: number;
  distanceKm: number;
  geometry: string;
}

export interface WalkingOption {
  distanceMeters: number;
  durationMinutes: number;
  geometry: string;
  steps: RouteStep[];
}

export type GeometrySource = 'street' | 'straight';

export interface TransitToNext {
  distanceKm: number;
  durationMinutes: number;
  recommendedMode: TransitMode;
  geometrySource: GeometrySource;
  departsAt: string;
  publicTransit?: PublicTransitOption;
  rideHailing?: RideHailingOption;
  walking?: WalkingOption;
}

export type ActivityKind = 'visit' | 'meal';
export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface MealInfo {
  type: MealType;
  cuisine: string;
  mustTry: string;
  priceRange: PriceRange;
}

export interface PlaceImage {
  url: string;
  credit: string;
  sourceUrl: string;
}

export interface Activity {
  id: string;
  kind: ActivityKind;
  title: string;
  description: string;
  location: string;
  category: string;
  timeSlot: TimeSlot;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  estimatedCostPerPerson: Money;
  coordinates: Coordinates;
  coordinatesPrecision: CoordinatesPrecision;
  meal?: MealInfo;
  image?: PlaceImage;
  localTip?: string;
  sourceCitations: string[];
  transitToNext?: TransitToNext;
}

export interface DayPlan {
  dayNumber: number;
  date: string;
  isoDate: string;
  city: string;
  theme: string;
  morning: Activity[];
  afternoon: Activity[];
  evening: Activity[];
  dayCostEstimate: Money;
}

export interface TripCity {
  name: string;
  region: string;
  center: Coordinates;
}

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

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  cities: TripCity[];
  dateRange: {
    startDate: string;
    endDate: string;
    durationInDays: number;
  };
  budget: {
    amount: number;
    currency: string;
    tier: BudgetTier;
  };
  travelersCount: number;
  style: {
    type: TravelStyleType;
    pace: TravelPace;
  };
  days: DayPlan[];
  weatherInfo: WeatherInfo;
  currencyConversion: CurrencyConversionInfo;
  citations: DocumentCitation[];
  estimatedSpend: {
    local: Money[];
    inBudgetCurrency: Money;
  };
  summary: string;
  createdAt: string;
}

export interface TravelPreferenceFormValues {
  destination: string;
  days: number;
  departureDate: string;
  budgetAmount: number;
  budgetCurrency: string;
  styleType: TravelStyleType;
  stylePace: TravelPace;
  travelersCount: number;
  specialInterests: string[];
}

export type OrchestrationStepName =
  | 'collect_preferences'
  | 'retrieve_context'
  | 'call_mcp_tools'
  | 'synthesize_itinerary'
  | 'completed';

export type StepStatus = 'started' | 'in_progress' | 'completed' | 'failed';

export interface ResolvedDestinationPreview {
  query: string;
  cities: Array<{ name: string; region: string; center: Coordinates }>;
}

export interface OrchestrationStepEvent {
  step: OrchestrationStepName;
  status: StepStatus;
  message: string;
  timestamp: string;
  data?: {
    destination?: ResolvedDestinationPreview;
    citations?: DocumentCitation[];
    weather?: Record<string, unknown> | null;
    currency?: Record<string, unknown> | null;
    itineraryId?: string;
    [key: string]: unknown;
  };
}

export interface IndexedDocument {
  id: string;
  title: string;
  destination: string;
  chunkCount: number;
  wordCount: number;
  createdAt: string;
  preview: string;
}

export interface ChunkCitation {
  chunkId: string;
  source: string;
  content: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface MCPToolParameter {
  type: string;
  description: string;
  required?: boolean;
}

export interface MCPToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, MCPToolParameter>;
    required: string[];
  };
}

export interface MCPToolResult<T = unknown> {
  success: boolean;
  toolName: string;
  timestamp: string;
  data: T;
  error?: string;
}

export interface SystemHealth {
  status: string;
  timestamp: string;
  service: string;
  version: string;
  architecture: {
    style: string;
    agentOrchestrator: string;
    vectorEngine: string;
    mcpServer: string;
  };
  metrics: {
    rag: { indexedDocuments: number; totalChunks: number };
    mcp: { registeredToolsCount: number; tools: string[] };
  };
}
