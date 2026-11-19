import { AlertTriangle, Check, CircleDashed, Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/cn.js';
import { formatTimestamp } from '../../lib/format.js';
import { Itinerary, OrchestrationStepEvent, OrchestrationStepName } from '../../types/index.js';
import { Button } from '../ui/Button.js';

const GRAPH_NODES: { step: Exclude<OrchestrationStepName, 'completed'>; description: string }[] = [
  {
    step: 'collect_preferences',
    description: 'Valida orçamento, datas e estilo e resolve o destino no atlas (catálogo curado, gazetteer offline ou OpenStreetMap).',
  },
  { step: 'retrieve_context', description: 'Busca vetorial TF-IDF + similaridade de cosseno nos guias locais (RAG).' },
  { step: 'call_mcp_tools', description: 'Chama weather_forecast_tool e currency_exchange_tool pelo servidor MCP, em paralelo.' },
  {
    step: 'synthesize_itinerary',
    description: 'Monta dias, horários, coordenadas e trechos de deslocamento e valida o contrato ItinerarySchema (Zod).',
  },
];

type NodeStatus = 'pending' | 'running' | 'done' | 'failed';

function nodeTiming(step: OrchestrationStepName, events: OrchestrationStepEvent[]) {
  const started = events.find((event) => event.step === step && event.status === 'started');
  const completed = events.find((event) => event.step === step && event.status === 'completed');
  const durationMs =
    started && completed ? new Date(completed.timestamp).getTime() - new Date(started.timestamp).getTime() : null;
  return { started, completed, durationMs };
}

function totalDurationMs(events: OrchestrationStepEvent[]): number | null {
  if (events.length < 2) return null;
  return new Date(events[events.length - 1].timestamp).getTime() - new Date(events[0].timestamp).getTime();
}

const STATUS_ICON: Record<NodeStatus, JSX.Element> = {
  pending: <CircleDashed className="h-4 w-4 text-ink-3" aria-hidden />,
  running: <Loader2 className="h-4 w-4 animate-spin text-ink" aria-hidden />,
  done: <Check className="h-4 w-4 text-success" aria-hidden />,
  failed: <AlertTriangle className="h-4 w-4 text-danger" aria-hidden />,
};

interface ExecutionPanelProps {
  stepEvents: OrchestrationStepEvent[];
  currentStep: OrchestrationStepName | null;
  itinerary: Itinerary | null;
  isWorstCase?: boolean;
  onToggleWorstCase?: () => void;
}

export function ExecutionPanel({ stepEvents, currentStep, itinerary, isWorstCase, onToggleWorstCase }: ExecutionPanelProps) {
  const hasFailed = stepEvents.some((event) => event.status === 'failed');
  const total = totalDurationMs(stepEvents);

  const statusOf = (step: OrchestrationStepName): NodeStatus => {
    const { completed, started } = nodeTiming(step, stepEvents);
    if (completed) return 'done';
    if (hasFailed && started) return 'failed';
    if (currentStep === step) return 'running';
    return 'pending';
  };

  const copyItinerary = async () => {
    if (!itinerary) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(itinerary, null, 2));
      toast.success('JSON do roteiro copiado');
    } catch {
      toast.error('O navegador bloqueou o acesso à área de transferência.');
    }
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="graph-title">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="graph-title" className="text-md font-semibold text-ink">
            Grafo LangGraph
          </h3>
          <p className="tabular text-xs text-ink-3">
            {total !== null ? `Última execução: ${total} ms` : 'Nenhuma execução nesta sessão'}
          </p>
        </div>
        <ol className="mt-3 overflow-hidden rounded-card border border-hairline bg-surface">
          {GRAPH_NODES.map(({ step, description }, index) => {
            const status = statusOf(step);
            const { durationMs, completed } = nodeTiming(step, stepEvents);
            return (
              <li key={step} className={cn('flex gap-3 px-4 py-3', index > 0 && 'border-t border-hairline')}>
                <span className="mt-0.5">{STATUS_ICON[status]}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <code className="font-mono text-sm font-medium text-ink">
                      {index + 1}. {step}
                    </code>
                    {durationMs !== null && <span className="tabular font-mono text-xs text-ink-3">{durationMs} ms</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-ink-2">{description}</p>
                  {completed && <p className="mt-1 text-xs text-ink-3 [overflow-wrap:anywhere]">{completed.message}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="events-title">
        <h3 id="events-title" className="text-md font-semibold text-ink">
          Eventos SSE ({stepEvents.length})
        </h3>
        {stepEvents.length === 0 ? (
          <p className="mt-2 text-sm text-ink-3">Crie um roteiro para ver o streaming do grafo em tempo real.</p>
        ) : (
          <div className="mt-3 max-h-72 overflow-y-auto rounded-card border border-hairline bg-surface-2/60 p-3 font-mono text-xs">
            {stepEvents.map((event, index) => (
              <p key={`${event.timestamp}-${index}`} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2 py-0.5">
                <span className="tabular text-ink-3">{formatTimestamp(event.timestamp)}</span>
                <span className="text-ink-2 [overflow-wrap:anywhere]">
                  <span className="text-ink">[{event.step}:{event.status}]</span> {event.message}
                </span>
              </p>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="data-title" className="space-y-3">
        <h3 id="data-title" className="text-md font-semibold text-ink">
          Dados
        </h3>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={copyItinerary} disabled={!itinerary}>
            <Copy className="h-3.5 w-3.5" aria-hidden />
            Copiar JSON do roteiro
          </Button>
          {onToggleWorstCase && (
            <Button size="sm" onClick={onToggleWorstCase}>
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
              {isWorstCase ? 'Sair do roteiro extremo' : 'Abrir roteiro extremo (break-ui)'}
            </Button>
          )}
        </div>
        {onToggleWorstCase && (
          <p className="text-xs text-ink-3">
            O roteiro extremo testa nomes de 58 caracteres sem espaço, orçamento milionário, atrasos entre paradas e textos longos em
            toda a interface. Ele não é salvo em Minhas viagens.
          </p>
        )}
      </section>
    </div>
  );
}
