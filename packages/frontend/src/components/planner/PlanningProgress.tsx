import { Check } from 'lucide-react';
import { cn } from '../../lib/cn.js';
import { OrchestrationStepEvent, OrchestrationStepName } from '../../types/index.js';

const STEPS: { step: Exclude<OrchestrationStepName, 'completed'>; label: string }[] = [
  { step: 'collect_preferences', label: 'Localizando o destino' },
  { step: 'retrieve_context', label: 'Lendo guias locais' },
  { step: 'call_mcp_tools', label: 'Conferindo clima e câmbio' },
  { step: 'synthesize_itinerary', label: 'Organizando dias, horários e trajetos' },
];

type StepState = 'done' | 'active' | 'pending';

function stateOf(step: OrchestrationStepName, events: OrchestrationStepEvent[], current: OrchestrationStepName | null): StepState {
  if (events.some((event) => event.step === step && event.status === 'completed')) return 'done';
  return current === step ? 'active' : 'pending';
}

interface PlanningProgressProps {
  destination: string;
  currentStep: OrchestrationStepName | null;
  stepEvents: OrchestrationStepEvent[];
}

export function PlanningProgress({ destination, currentStep, stepEvents }: PlanningProgressProps) {
  return (
    <div className="mx-auto w-full max-w-2xl" aria-live="polite" aria-busy="true">
      <p className="text-sm text-ink-3">Montando sua viagem</p>
      <h1 className="mt-1 text-2xl font-semibold text-ink [overflow-wrap:anywhere]">{destination}</h1>

      <ol className="mt-6 grid gap-2.5">
        {STEPS.map(({ step, label }) => {
          const state = stateOf(step, stepEvents, currentStep);
          return (
            <li key={step} className="flex items-center gap-3 text-md">
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full border',
                  state === 'done' && 'border-ink bg-ink text-ink-inverse',
                  state === 'active' && 'border-ink',
                  state === 'pending' && 'border-strong'
                )}
              >
                {state === 'done' && <Check className="h-3 w-3" aria-hidden />}
                {state === 'active' && <span className="h-2 w-2 animate-pulse rounded-full bg-ink" />}
              </span>
              <span className={cn(state === 'pending' ? 'text-ink-3' : 'text-ink')}>{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 space-y-3" aria-hidden>
        {[0, 1, 2].map((index) => (
          <div key={index} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4">
            <div className="flex justify-center pt-4">
              <span className="skeleton h-7 w-7 rounded-full" />
            </div>
            <div className="rounded-card border border-hairline bg-surface p-5 shadow-card">
              <span className="skeleton block h-3 w-28 rounded-full" />
              <span className="skeleton mt-3 block h-4 w-3/5 rounded-full" />
              <span className="skeleton mt-3 block h-3 w-full rounded-full" />
              <span className="skeleton mt-2 block h-3 w-4/5 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
