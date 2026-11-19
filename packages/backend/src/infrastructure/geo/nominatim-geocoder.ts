import { z } from 'zod';
import { DestinationCity } from '../../domain/repositories/destination-atlas.interface.js';
import { GeoCoordinates } from '../../domain/value-objects/geo-coordinates.vo.js';
import { currencyForCountryCode } from './country-currency.js';
import { normalizePlaceName } from './place-name.js';

const NominatimResponseSchema = z.array(
  z.object({
    lat: z.string(),
    lon: z.string(),
    name: z.string().optional(),
    display_name: z.string(),
    address: z.record(z.string()).optional(),
  })
);

export interface NominatimGeocoderOptions {
  endpoint: string;
  timeoutMs: number;
  userAgent: string;
}

const DEFAULT_OPTIONS: NominatimGeocoderOptions = {
  endpoint: 'https://nominatim.openstreetmap.org/search',
  timeoutMs: 3500,
  userAgent: 'Travecto/1.0 (planejador de viagens academico)',
};

export class NominatimGeocoder {
  private readonly cache = new Map<string, DestinationCity | null>();
  private readonly options: NominatimGeocoderOptions;

  constructor(options: Partial<NominatimGeocoderOptions> = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async geocode(query: string): Promise<DestinationCity | null> {
    const cacheKey = normalizePlaceName(query);
    const cached = this.cache.get(cacheKey);
    if (cached !== undefined) return cached;

    const url = new URL(this.options.endpoint);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('limit', '1');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('accept-language', 'pt-BR');
    url.searchParams.set('q', query);

    const abortController = new AbortController();
    const timeout = setTimeout(() => abortController.abort(), this.options.timeoutMs);

    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': this.options.userAgent, Accept: 'application/json' },
        signal: abortController.signal,
      });
      if (!response.ok) return null;

      const parsed = NominatimResponseSchema.safeParse(await response.json());
      if (!parsed.success) return null;

      const [firstResult] = parsed.data;
      const city: DestinationCity | null = firstResult
        ? {
            name: firstResult.name || firstResult.display_name.split(',')[0].trim(),
            region: [firstResult.address?.state, firstResult.address?.country].filter(Boolean).join(', '),
            center: GeoCoordinates.of(Number(firstResult.lat), Number(firstResult.lon)),
            currency: currencyForCountryCode(firstResult.address?.country_code),
            profileId: null,
            source: 'geocoder',
          }
        : null;

      this.cache.set(cacheKey, city);
      return city;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }
}
