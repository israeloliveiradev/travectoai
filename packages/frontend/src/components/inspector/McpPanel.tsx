import { Play } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useMcpTools } from '../../hooks/useMcpTools.js';
import { cn } from '../../lib/cn.js';
import { OrchestrationStepEvent } from '../../types/index.js';
import { Button } from '../ui/Button.js';
import { Field, TextInput } from '../ui/Field.js';

const DEFAULT_ARGUMENTS: Record<string, Record<string, string>> = {
  weather_forecast_tool: { destination: 'Austin', month: '11', durationDays: '5' },
  currency_exchange_tool: { destination: 'Austin', baseCurrency: 'BRL', targetCurrency: 'USD', amount: '10000' },
};

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-72 overflow-auto rounded-card border border-hairline bg-surface-2/60 p-3 font-mono text-xs text-ink-2">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function McpPanel({ stepEvents }: { stepEvents: OrchestrationStepEvent[] }) {
  const { tools, lastResult, isRunning, error, runTool } = useMcpTools();
  const [selectedToolName, setSelectedToolName] = useState('weather_forecast_tool');
  const [argumentsDraft, setArgumentsDraft] = useState<Record<string, string>>(DEFAULT_ARGUMENTS.weather_forecast_tool);

  const selectedTool = tools.find((tool) => tool.name === selectedToolName) ?? tools[0];
  const tripToolData = useMemo(
    () => stepEvents.find((event) => event.step === 'call_mcp_tools' && event.status === 'completed')?.data,
    [stepEvents]
  );

  useEffect(() => {
    setArgumentsDraft(DEFAULT_ARGUMENTS[selectedToolName] ?? {});
  }, [selectedToolName]);

  const handleRun = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedTool) return;
    const args = Object.fromEntries(
      Object.entries(argumentsDraft)
        .filter(([, value]) => value.trim() !== '')
        .map(([name, value]) => [name, selectedTool.parameters.properties[name]?.type === 'number' ? Number(value) : value])
    );
    try {
      await runTool(selectedTool.name, args);
    } catch (runError) {
      toast.error(runError instanceof Error ? runError.message : 'A chamada MCP falhou.');
    }
  };

  return (
    <div className="space-y-6">
      {error && <p className="rounded-control bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      <section aria-labelledby="mcp-tools-title">
        <h3 id="mcp-tools-title" className="text-md font-semibold text-ink">
          Ferramentas registradas ({tools.length})
        </h3>
        <div role="radiogroup" aria-label="Ferramenta MCP" className="mt-3 grid gap-2">
          {tools.map((tool) => (
            <button
              key={tool.name}
              type="button"
              role="radio"
              aria-checked={tool.name === selectedTool?.name}
              onClick={() => setSelectedToolName(tool.name)}
              className={cn(
                'pressable rounded-card border bg-surface px-4 py-3 text-left',
                tool.name === selectedTool?.name ? 'border-ink' : 'border-hairline hover:border-strong'
              )}
            >
              <code className="font-mono text-sm font-medium text-ink">{tool.name}</code>
              <p className="mt-0.5 text-sm text-ink-2">{tool.description}</p>
            </button>
          ))}
        </div>
      </section>

      {selectedTool && (
        <form onSubmit={handleRun} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(selectedTool.parameters.properties).map(([name, parameter]) => (
              <Field key={name} label={name} hint={parameter.description}>
                {(props) => (
                  <TextInput
                    {...props}
                    type={parameter.type === 'number' ? 'number' : 'text'}
                    value={argumentsDraft[name] ?? ''}
                    onChange={(event) => setArgumentsDraft({ ...argumentsDraft, [name]: event.target.value })}
                    className="font-mono text-sm"
                  />
                )}
              </Field>
            ))}
          </div>
          <Button type="submit" variant="primary" size="sm" disabled={isRunning}>
            <Play className="h-3.5 w-3.5" aria-hidden />
            {isRunning ? 'Chamando…' : 'Executar via MCP'}
          </Button>
        </form>
      )}

      {lastResult && (
        <section aria-labelledby="mcp-result-title">
          <h3 id="mcp-result-title" className="text-md font-semibold text-ink">
            Resposta de {lastResult.toolName}
          </h3>
          <div className="mt-3">
            <JsonBlock value={lastResult} />
          </div>
        </section>
      )}

      {tripToolData && (
        <section aria-labelledby="mcp-trip-title">
          <h3 id="mcp-trip-title" className="text-md font-semibold text-ink">
            Dados MCP usados no roteiro atual
          </h3>
          <div className="mt-3">
            <JsonBlock value={{ weather: tripToolData.weather, currency: tripToolData.currency }} />
          </div>
        </section>
      )}
    </div>
  );
}
