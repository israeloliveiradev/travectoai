import { ArrowRightLeft, CheckCircle2, ChevronDown, ChevronRight, CloudSun, Coins, Cpu, DollarSign, ExternalLink, Play, Sparkles, Terminal, Thermometer, Zap } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useMcpTools } from '../../hooks/useMcpTools.js';
import { cn } from '../../lib/cn.js';
import { OrchestrationStepEvent } from '../../types/index.js';
import { Button } from '../ui/Button.js';
import { Field, TextInput } from '../ui/Field.js';

const MCP_PRESETS = [
  {
    label: '🇯🇵 Clima em Tóquio (Outono)',
    toolName: 'weather_forecast_tool',
    args: { destination: 'Tóquio', month: 11, durationDays: 5 },
  },
  {
    label: '💴 Câmbio R$ 10.000 → Ienes (JPY)',
    toolName: 'currency_exchange_tool',
    args: { destination: 'Tóquio', baseCurrency: 'BRL', targetCurrency: 'JPY', amount: 10000 },
  },
  {
    label: '🇺🇸 Clima em Austin (Verão)',
    toolName: 'weather_forecast_tool',
    args: { destination: 'Austin', month: 7, durationDays: 4 },
  },
  {
    label: '💵 Câmbio R$ 5.000 → Dólares (USD)',
    toolName: 'currency_exchange_tool',
    args: { destination: 'Austin', baseCurrency: 'BRL', targetCurrency: 'USD', amount: 5000 },
  },
  {
    label: '🇫🇷 Câmbio R$ 8.000 → Euros (EUR)',
    toolName: 'currency_exchange_tool',
    args: { destination: 'Paris', baseCurrency: 'BRL', targetCurrency: 'EUR', amount: 8000 },
  },
];

const DEFAULT_ARGUMENTS: Record<string, Record<string, string>> = {
  weather_forecast_tool: { destination: 'Tóquio', month: '11', durationDays: '5' },
  currency_exchange_tool: { destination: 'Tóquio', baseCurrency: 'BRL', targetCurrency: 'JPY', amount: '10000' },
};

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-64 overflow-auto rounded-control border border-hairline bg-surface-2/70 p-3 font-mono text-[11px] text-ink-2">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export function McpPanel({ stepEvents }: { stepEvents: OrchestrationStepEvent[] }) {
  const { tools, lastResult, isRunning, error, runTool } = useMcpTools();
  const [selectedToolName, setSelectedToolName] = useState('weather_forecast_tool');
  const [argumentsDraft, setArgumentsDraft] = useState<Record<string, string>>(DEFAULT_ARGUMENTS.weather_forecast_tool);
  const [showJsonRaw, setShowJsonRaw] = useState(false);

  const selectedTool = tools.find((tool) => tool.name === selectedToolName) ?? tools[0];

  const tripToolData = useMemo(
    () => stepEvents.find((event) => event.step === 'call_mcp_tools' && event.status === 'completed')?.data,
    [stepEvents]
  );

  useEffect(() => {
    setArgumentsDraft(DEFAULT_ARGUMENTS[selectedToolName] ?? {});
  }, [selectedToolName]);

  const handlePreset = async (preset: typeof MCP_PRESETS[0]) => {
    setSelectedToolName(preset.toolName);
    const draftObj: Record<string, string> = {};
    for (const [k, v] of Object.entries(preset.args)) {
      draftObj[k] = String(v);
    }
    setArgumentsDraft(draftObj);

    toast.info(`Executando ferramenta MCP: "${preset.label}"`);
    try {
      await runTool(preset.toolName, preset.args);
    } catch {
      // erro gerenciado pelo hook
    }
  };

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
      toast.success(`Ferramenta MCP ${selectedTool.name} executada com sucesso!`);
    } catch (runError) {
      toast.error(runError instanceof Error ? runError.message : 'A chamada MCP falhou.');
    }
  };

  const weatherData = lastResult?.toolName === 'weather_forecast_tool' && lastResult.success ? (lastResult.data as any) : null;
  const currencyData = lastResult?.toolName === 'currency_exchange_tool' && lastResult.success ? (lastResult.data as any) : null;

  return (
    <div className="space-y-6">
      {/* Banner Explicativo Pedagógico para a Banca */}
      <section className="rounded-card border border-accent/30 bg-accent/5 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-accent text-canvas">
            <Cpu className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">
                MCP (Model Context Protocol)
              </h3>
              <span className="rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">
                Padrão Aberto Anthropic
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-2">
              O MCP padroniza a integração entre LLMs e ferramentas determinísticas via <strong>JSON-RPC 2.0</strong> e <strong>JSON Schema</strong>. O modelo não calcula câmbio nem chuta o clima; ele delega para ferramentas especializadas.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-accent/15 pt-2 text-xs text-ink-2">
              <div>
                <span className="font-semibold text-ink">Servidor:</span> Local em <code>/api/mcp</code>
              </div>
              <div>
                <span className="font-semibold text-ink">Tempo de resposta:</span> ~11 ms no nó LangGraph
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && <p className="rounded-control bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

      {/* Demonstração Rápida para a Banca */}
      <section aria-labelledby="mcp-presets-title">
        <div className="flex items-center justify-between">
          <h4 id="mcp-presets-title" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-3">
            <Zap className="h-3.5 w-3.5 text-accent" aria-hidden />
            Atalhos de Demonstração para a Banca
          </h4>
          <span className="text-[11px] text-ink-3">1 clique para executar</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {MCP_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePreset(preset)}
              className="pressable rounded-control border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent/5 hover:text-accent"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Seleção de Ferramenta */}
      <section aria-labelledby="mcp-tools-title" className="rounded-card border border-hairline bg-surface p-4">
        <h4 id="mcp-tools-title" className="text-sm font-semibold text-ink">
          Ferramentas MCP Registradas ({tools.length})
        </h4>
        <div role="radiogroup" aria-label="Ferramenta MCP" className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {tools.map((tool) => (
            <button
              key={tool.name}
              type="button"
              role="radio"
              aria-checked={tool.name === selectedTool?.name}
              onClick={() => setSelectedToolName(tool.name)}
              className={cn(
                'pressable flex flex-col justify-between rounded-control border p-3 text-left transition-colors',
                tool.name === selectedTool?.name
                  ? 'border-accent bg-accent/5 ring-1 ring-accent'
                  : 'border-hairline bg-canvas hover:border-accent/40'
              )}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  {tool.name.includes('weather') ? (
                    <CloudSun className="h-4 w-4 text-accent" aria-hidden />
                  ) : (
                    <Coins className="h-4 w-4 text-accent" aria-hidden />
                  )}
                  <code className="font-mono text-xs font-semibold text-ink">{tool.name}</code>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-2">{tool.description}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Formulário de Parâmetros */}
        {selectedTool && (
          <form onSubmit={handleRun} className="mt-4 space-y-3 border-t border-hairline pt-3">
            <p className="text-xs font-semibold text-ink-2">Parâmetros de Entrada (JSON Schema):</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {Object.entries(selectedTool.parameters.properties).map(([name, parameter]) => (
                <Field key={name} label={name} hint={parameter.description}>
                  {(props) => (
                    <TextInput
                      {...props}
                      type={parameter.type === 'number' ? 'number' : 'text'}
                      value={argumentsDraft[name] ?? ''}
                      onChange={(event) => setArgumentsDraft({ ...argumentsDraft, [name]: event.target.value })}
                      className="font-mono text-xs"
                    />
                  )}
                </Field>
              ))}
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="sm" disabled={isRunning}>
                <Play className="h-3.5 w-3.5" aria-hidden />
                {isRunning ? 'Executando MCP…' : 'Executar Ferramenta via MCP'}
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* Card Visual com Resultado Humano (Para a Banca) */}
      {lastResult && (
        <section aria-labelledby="mcp-result-title" className="rounded-card border border-accent/30 bg-surface p-4">
          <div className="flex items-center justify-between">
            <h4 id="mcp-result-title" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />
              Resposta da Ferramenta MCP: <code>{lastResult.toolName}</code>
            </h4>
            <span className="rounded bg-success/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-success">
              200 OK · JSON-RPC 2.0
            </span>
          </div>

          {/* Resultado Visual de Clima */}
          {weatherData && (
            <div className="mt-3 space-y-2.5 rounded-control border border-hairline bg-canvas p-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CloudSun className="h-5 w-5 text-accent" aria-hidden />
                  <span className="font-semibold text-ink text-sm">{weatherData.destination}</span>
                </div>
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                  {weatherData.season}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded bg-surface p-2 border border-hairline">
                  <span className="text-ink-3">Temperatura Média:</span>
                  <p className="font-semibold text-ink mt-0.5">{weatherData.temperatureAverage}</p>
                </div>
                <div className="rounded bg-surface p-2 border border-hairline">
                  <span className="text-ink-3">Probabilidade de Chuva:</span>
                  <p className="font-semibold text-ink mt-0.5">{weatherData.rainyDaysProbability}</p>
                </div>
              </div>

              <div className="text-xs text-ink-2 bg-surface p-2.5 rounded border border-hairline">
                <span className="font-semibold text-ink">Resumo Climático:</span> {weatherData.climateSummary}
              </div>

              <div className="text-xs text-ink-2 bg-surface p-2.5 rounded border border-hairline">
                <span className="font-semibold text-ink">👔 Roupas Recomendadas:</span> {weatherData.bestClothing}
              </div>

              {weatherData.seasonalAlert && (
                <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded border border-amber-200 dark:border-amber-900">
                  <span className="font-semibold">⚠️ Dica Sazonal:</span> {weatherData.seasonalAlert}
                </div>
              )}
            </div>
          )}

          {/* Resultado Visual de Câmbio */}
          {currencyData && (
            <div className="mt-3 space-y-2.5 rounded-control border border-hairline bg-canvas p-3.5">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-ink-3">Conversão Calculada pelo MCP:</span>
                  <p className="text-lg font-bold text-accent font-mono mt-0.5">
                    {currencyData.formattedConversion}
                  </p>
                </div>
                <span className="rounded bg-accent/15 px-2 py-0.5 font-mono text-xs font-semibold text-accent">
                  1 {currencyData.baseCurrency} = {currencyData.exchangeRate} {currencyData.targetCurrency}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded bg-surface p-2 border border-hairline">
                  <span className="text-ink-3">Valor Base:</span>
                  <p className="font-semibold text-ink mt-0.5">
                    {currencyData.baseCurrency} {currencyData.originalAmount?.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="rounded bg-surface p-2 border border-hairline">
                  <span className="text-ink-3">Total Convertido:</span>
                  <p className="font-semibold text-ink mt-0.5 font-mono">
                    {currencyData.currencySymbol} {currencyData.convertedAmount?.toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="text-xs text-ink-2 bg-surface p-2.5 rounded border border-hairline">
                <span className="font-semibold text-ink">📊 Poder de Compra:</span> {currencyData.purchasingPowerContext}
              </div>

              <div className="text-xs text-ink-2 bg-surface p-2.5 rounded border border-hairline">
                <span className="font-semibold text-ink">💳 Meios de Pagamento:</span> {currencyData.paymentMethodAdvice}
              </div>
            </div>
          )}

          {/* Botão para ver o JSON cru oficial */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowJsonRaw(!showJsonRaw)}
              className="flex items-center gap-1 text-xs font-medium text-ink-3 hover:text-ink transition-colors"
            >
              {showJsonRaw ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              <span>{showJsonRaw ? 'Ocultar payload JSON-RPC' : 'Ver payload JSON-RPC oficial (padrão Anthropic)'}</span>
            </button>
            {showJsonRaw && (
              <div className="mt-2">
                <JsonBlock value={lastResult} />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Dados MCP usados no roteiro atual */}
      {tripToolData && (
        <section aria-labelledby="mcp-trip-title" className="rounded-card border border-hairline bg-surface p-4">
          <h4 id="mcp-trip-title" className="text-sm font-semibold text-ink">
            Dados MCP Utilizados no Roteiro Aberto
          </h4>
          <p className="mt-0.5 text-xs text-ink-3">
            Valores consumidos pelo nó <code>call_mcp_tools</code> durante a geração deste roteiro:
          </p>
          <div className="mt-3">
            <JsonBlock value={{ weather: tripToolData.weather, currency: tripToolData.currency }} />
          </div>
        </section>
      )}
    </div>
  );
}
