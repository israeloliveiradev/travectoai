import { IMCPClient } from '../../../domain/repositories/mcp-client.interface.js';
import { CurrencyToolOutput, WeatherToolOutput } from '../../../domain/types/mcp-tool-outputs.types.js';
import { TravectoStateType } from '../travecto-graph-state.js';

export function createCallMcpToolsNode(mcpClient: IMCPClient) {
  return async function callMcpToolsNode(
    state: TravectoStateType
  ): Promise<Partial<TravectoStateType>> {
    const prefs = state.preferences;
    if (!prefs) {
      throw new Error('Preferências ausentes no nó call_mcp_tools.');
    }

    const month = prefs.dateRange.startDate.getUTCMonth() + 1;
    const localCurrencies = [...new Set(state.destinationProfile?.cities.map((city) => city.currency) ?? [])];
    const currencyRequests = localCurrencies.length > 0 ? localCurrencies : [undefined];

    const [weatherResult, ...currencyResults] = await Promise.all([
      mcpClient.callTool<WeatherToolOutput>('weather_forecast_tool', {
        destination: prefs.destination,
        month,
        durationDays: prefs.days,
      }),
      ...currencyRequests.map((targetCurrency) =>
        mcpClient.callTool<CurrencyToolOutput>('currency_exchange_tool', {
          destination: prefs.destination,
          baseCurrency: prefs.budget.currency,
          targetCurrency,
          amount: prefs.budget.amount,
        })
      ),
    ]);

    const weatherData = weatherResult.success ? weatherResult.data : null;
    const currencyOutputs = currencyResults.filter((result) => result.success).map((result) => result.data);
    const exchangeRates = Object.fromEntries(
      currencyOutputs.map((output) => [output.targetCurrency, output.exchangeRate])
    );

    const logs: string[] = [
      `[call_mcp_tools] weather_forecast_tool -> ${weatherData?.season ?? 'indisponível'} (${weatherData?.temperatureAverage ?? 'N/A'}, UV: ${weatherData?.uvIndex ?? 'N/A'})`,
      ...currencyOutputs.map((output) => `[call_mcp_tools] currency_exchange_tool -> ${output.formattedConversion}`),
    ];

    return {
      currentStep: 'call_mcp_tools',
      mcpWeather: weatherData,
      mcpCurrency: currencyOutputs[0] ?? null,
      exchangeRates,
      stepLogs: logs,
    };
  };
}
