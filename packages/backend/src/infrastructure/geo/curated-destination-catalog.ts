import {
  CuratedDestinationSummary,
  DestinationPhoto,
  IDestinationCatalog,
} from '../../domain/repositories/destination-catalog.interface.js';
import { CURATED_CITY_PROFILES } from './curated/index.js';
import { CURATED_ROUTES } from './curated/generated/curated-routes.generated.js';
import { CityProfile, CuratedPlace, coordinateKey, orderedDayPlaces } from './destination-profile.types.js';

function photoOf(place: CuratedPlace): DestinationPhoto | undefined {
  const image = CURATED_ROUTES.images[`${coordinateKey(place.coordinates)}|${place.title}`];
  return image && { url: image.url, credit: `Wikipedia · ${image.pageTitle}`, sourceUrl: image.pageUrl };
}

function transitLegCount(profile: CityProfile): number {
  return profile.days.reduce((count, day) => {
    const places = orderedDayPlaces(day);
    return (
      count +
      places.slice(1).filter((place, index) => {
        const key = `${coordinateKey(places[index].coordinates)}>${coordinateKey(place.coordinates)}`;
        return Boolean(CURATED_ROUTES.legs[key]?.transit);
      }).length
    );
  }, 0);
}

export class CuratedDestinationCatalog implements IDestinationCatalog {
  listCurated(): CuratedDestinationSummary[] {
    return CURATED_CITY_PROFILES.map((profile) => {
      const visits = profile.days.flatMap(orderedDayPlaces).filter((place) => !place.meal);
      return {
        id: profile.id,
        name: profile.name,
        region: profile.region,
        curatedDays: profile.days.length,
        highlights: visits.slice(0, 4).map((place) => place.title),
        transitLegs: transitLegCount(profile),
        cover: visits.map(photoOf).find(Boolean),
      };
    });
  }
}
