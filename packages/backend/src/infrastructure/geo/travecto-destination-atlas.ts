import {
  DestinationCity,
  DestinationNotFoundError,
  IDestinationAtlas,
  ResolvedDestination,
} from '../../domain/repositories/destination-atlas.interface.js';
import { GeoCoordinates } from '../../domain/value-objects/geo-coordinates.vo.js';
import { CURATED_CITY_PROFILES } from './curated/index.js';
import { NominatimGeocoder } from './nominatim-geocoder.js';
import { findAliasPositions, normalizePlaceName } from './place-name.js';
import { WORLD_CITY_GAZETTEER } from './world-city-gazetteer.js';

interface KnownPlace {
  readonly city: DestinationCity;
  readonly aliases: readonly string[];
  readonly exactAliases: readonly string[];
}

interface AliasMatch {
  readonly place: KnownPlace;
  readonly start: number;
  readonly end: number;
}

const KNOWN_PLACES: readonly KnownPlace[] = [
  ...CURATED_CITY_PROFILES.map((profile) => ({
    city: {
      name: profile.name,
      region: profile.region,
      center: GeoCoordinates.of(profile.center[0], profile.center[1]),
      currency: profile.currency,
      profileId: profile.id,
      source: 'curated' as const,
    },
    aliases: profile.aliases,
    exactAliases: profile.exactAliases ?? [],
  })),
  ...WORLD_CITY_GAZETTEER.map((entry) => ({
    city: {
      name: entry.name,
      region: entry.region,
      center: GeoCoordinates.of(entry.center[0], entry.center[1]),
      currency: entry.currency,
      profileId: null,
      source: 'gazetteer' as const,
    },
    aliases: entry.aliases,
    exactAliases: entry.exactAliases,
  })),
];

export class TravectoDestinationAtlas implements IDestinationAtlas {
  constructor(private readonly onlineGeocoder: NominatimGeocoder | null = null) {}

  async resolve(destination: string): Promise<ResolvedDestination> {
    const knownCities = this.findKnownCities(destination);
    if (knownCities.length > 0) {
      return { query: destination, cities: knownCities };
    }

    const geocodedCity = this.onlineGeocoder ? await this.onlineGeocoder.geocode(destination) : null;
    if (geocodedCity) {
      return { query: destination, cities: [geocodedCity] };
    }

    throw new DestinationNotFoundError(destination);
  }

  private findKnownCities(destination: string): DestinationCity[] {
    const normalizedDestination = normalizePlaceName(destination);

    const exactMatch = KNOWN_PLACES.find((place) =>
      place.exactAliases.some((alias) => normalizePlaceName(alias) === normalizedDestination)
    );
    if (exactMatch) return [exactMatch.city];

    const matches: AliasMatch[] = KNOWN_PLACES.flatMap((place) =>
      place.aliases.flatMap((alias) =>
        findAliasPositions(normalizedDestination, alias).map((start) => ({
          place,
          start,
          end: start + normalizePlaceName(alias).length,
        }))
      )
    ).sort((first, second) => first.start - second.start || second.end - first.end);

    const selected: AliasMatch[] = [];
    for (const match of matches) {
      const overlapsPrevious = selected.some((chosen) => match.start < chosen.end && chosen.start < match.end);
      const alreadyChosen = selected.some((chosen) => chosen.place === match.place);
      if (!overlapsPrevious && !alreadyChosen) selected.push(match);
    }

    return selected.map((match) => match.place.city);
  }
}
