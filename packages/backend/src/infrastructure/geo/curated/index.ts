import { CityProfile } from '../destination-profile.types.js';
import { AUSTIN_PROFILE } from './austin.profile.js';
import { PARIS_PROFILE } from './paris.profile.js';
import { RIO_DE_JANEIRO_PROFILE } from './rio-de-janeiro.profile.js';
import { ROME_PROFILE } from './rome.profile.js';
import { SAN_ANTONIO_PROFILE } from './san-antonio.profile.js';
import { TOKYO_PROFILE } from './tokyo.profile.js';

export const CURATED_CITY_PROFILES: readonly CityProfile[] = [
  AUSTIN_PROFILE,
  SAN_ANTONIO_PROFILE,
  TOKYO_PROFILE,
  PARIS_PROFILE,
  RIO_DE_JANEIRO_PROFILE,
  ROME_PROFILE,
];

export function findCityProfile(profileId: string | null): CityProfile | undefined {
  if (!profileId) return undefined;
  return CURATED_CITY_PROFILES.find((profile) => profile.id === profileId);
}
