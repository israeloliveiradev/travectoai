import { DestinationSource, IDestinationAtlas } from '../../../domain/repositories/destination-atlas.interface.js';
import { TravectoStateType } from '../travecto-graph-state.js';

const SOURCE_LABEL: Record<DestinationSource, string> = {
  curated: 'catálogo curado',
  gazetteer: 'gazetteer offline',
  geocoder: 'geocodificação OpenStreetMap',
};

export function createCollectPreferencesNode(destinationAtlas: IDestinationAtlas) {
  return async function collectPreferencesNode(
    state: TravectoStateType
  ): Promise<Partial<TravectoStateType>> {
    const prefs = state.preferences;
    if (!prefs) {
      throw new Error('Preferências de viagem não fornecidas para o nó collect_preferences.');
    }

    const destinationProfile = await destinationAtlas.resolve(prefs.destination);
    const resolvedCities = destinationProfile.cities
      .map((city) => `${city.name} (${SOURCE_LABEL[city.source]})`)
      .join(', ');

    const log = `[collect_preferences] Destino: ${prefs.destination} → ${resolvedCities} | Dias: ${prefs.days} | Orçamento: ${prefs.budget.format()} (${prefs.budget.tier}) | Estilo: ${prefs.style.type} (${prefs.style.pace})`;

    return {
      currentStep: 'collect_preferences',
      destinationProfile,
      stepLogs: [log],
    };
  };
}
