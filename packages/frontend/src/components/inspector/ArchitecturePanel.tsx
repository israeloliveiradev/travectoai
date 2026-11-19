import { useEffect, useState } from 'react';
import { dayLegs, dayStops } from '../../lib/itinerary.js';
import { checkHealth } from '../../services/api.js';
import { Itinerary, SystemHealth, TransitMode } from '../../types/index.js';

const LAYERS = [
  {
    name: 'Domain',
    items: 'Itinerary, DayPlan, Activity, TransitLeg · GeoCoordinates, Budget, DateRange, TravelStyle · portas IDestinationAtlas, IMobilityPlanner, IVectorStoreRepository, IMCPClient',
  },
  { name: 'Application', items: 'GenerateItinerary, IndexTravelDocument, QueryDestinationContext, ExecuteMcpTool · contrato ItinerarySchema (Zod)' },
  {
    name: 'Infrastructure',
    items: 'StateGraph LangGraph com 4 nós · Travecto Vector Engine (TF-IDF + cosseno) · servidor MCP · atlas de destinos e planejador de mobilidade',
  },
  { name: 'Presentation', items: 'Express REST + SSE · DTOs Zod · React + Leaflet no frontend' },
];

const MODE_LABEL: Record<TransitMode, string> = { transit: 'transporte público', uber: 'carro por app', walk: 'a pé' };

function contractStats(itinerary: Itinerary) {
  const stops = itinerary.days.flatMap(dayStops);
  const legs = itinerary.days.flatMap(dayLegs);
  const byMode = legs.reduce<Record<TransitMode, number>>(
    (counts, leg) => ({ ...counts, [leg.leg.recommendedMode]: counts[leg.leg.recommendedMode] + 1 }),
    { transit: 0, uber: 0, walk: 0 }
  );
  return {
    stops: stops.length,
    exact: stops.filter((stop) => stop.activity.coordinatesPrecision === 'exact').length,
    fromGuides: stops.filter((stop) => stop.activity.sourceCitations.length > 0).length,
    legs: legs.length,
    byMode,
  };
}

export function ArchitecturePanel({ itinerary }: { itinerary: Itinerary | null }) {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch((error: unknown) => setHealthError(error instanceof Error ? error.message : 'Backend indisponível.'));
  }, []);

  const stats = itinerary ? contractStats(itinerary) : null;

  return (
    <div className="space-y-6">
      <section aria-labelledby="health-title" className="rounded-card border border-hairline bg-surface p-4">
        <h3 id="health-title" className="text-md font-semibold text-ink">
          Backend
        </h3>
        {health ? (
          <dl className="tabular mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <dt className="text-ink-3">Status</dt>
            <dd className="text-ink">{health.status} · v{health.version}</dd>
            <dt className="text-ink-3">RAG</dt>
            <dd className="text-ink">
              {health.metrics.rag.indexedDocuments} guias · {health.metrics.rag.totalChunks} chunks
            </dd>
            <dt className="text-ink-3">MCP</dt>
            <dd className="font-mono text-xs text-ink [overflow-wrap:anywhere]">{health.metrics.mcp.tools.join(', ')}</dd>
          </dl>
        ) : (
          <p className="mt-2 text-sm text-ink-3">{healthError ?? 'Consultando /api/health…'}</p>
        )}
      </section>

      {stats && (
        <section aria-labelledby="contract-title" className="rounded-card border border-hairline bg-surface p-4">
          <h3 id="contract-title" className="text-md font-semibold text-ink">
            Contrato do roteiro atual
          </h3>
          <ul className="tabular mt-2 space-y-1 text-sm text-ink-2">
            <li>
              {stats.stops} atividades, {stats.exact} com coordenadas verificadas
            </li>
            <li>{stats.fromGuides} dicas extraídas dos guias pelo RAG</li>
            <li>
              {stats.legs} trechos:{' '}
              {(Object.keys(stats.byMode) as TransitMode[]).map((mode) => `${stats.byMode[mode]} ${MODE_LABEL[mode]}`).join(', ')}
            </li>
          </ul>
        </section>
      )}

      <section aria-labelledby="layers-title">
        <h3 id="layers-title" className="text-md font-semibold text-ink">
          Clean Architecture
        </h3>
        <ol className="mt-3 overflow-hidden rounded-card border border-hairline bg-surface">
          {LAYERS.map((layer, index) => (
            <li key={layer.name} className={index > 0 ? 'border-t border-hairline px-4 py-3' : 'px-4 py-3'}>
              <p className="text-sm font-semibold text-ink">{layer.name}</p>
              <p className="mt-0.5 text-sm text-ink-2">{layer.items}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-ink-3">
          Roteiro de apresentação completo em <code className="font-mono">docs/evidencias/APRESENTACAO_BANCA.md</code>.
        </p>
      </section>
    </div>
  );
}
