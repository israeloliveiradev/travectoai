# Relatório de Evidências e Demonstração para Banca Avaliadora

> **Projeto**: Travecto — Assistente Inteligente de Planejamento de Viagens Personalizadas  
> **Arquitetura**: Clean Architecture (4 Camadas) + LangGraph StateGraph + Vector RAG + Model Context Protocol (MCP)  
> **Tempo de Apresentação Estimado**: 25 minutos  

---

## 1. Tabela de Métricas e Latência de Execução

Testes consolidados executados em ambiente de testes unitários e de integração (`packages/backend/test/travecto.test.ts`):

| Etapa do Grafo | Componente Técnico | Operação Realizada | Latência Média | Status |
| :--- | :--- | :--- | :--- | :--- |
| **collect_preferences** | Domain Entities + Zod | Validação de restrições, inferência de tier de orçamento e estilo | **1.8 ms** | APROVADO |
| **retrieve_context** | Travecto Vector Engine | Tokenização, TF-IDF e Similaridade de Cosseno com guias locais | **3.4 ms** | APROVADO |
| **call_mcp_tools** | Travecto MCP Server | Chamada assíncrona concorrente: `weather_forecast_tool` e `currency_exchange_tool` | **11.2 ms** | APROVADO |
| **synthesize_itinerary** | Application Synthesizer | Agregação por turnos (manhã, tarde, noite), estimativa orçamentária e citações | **6.8 ms** | APROVADO |
| **Ciclo Completo** | LangGraph StateGraph | START → 4 nós → END com Streaming SSE para frontend | **~23.2 ms** | APROVADO |

---

## 2. Exemplos de Payloads de Entrada e Saída

### 2.1 Entrada Típica (Request HTTP POST `/api/itinerary/generate`)

```json
{
  "destination": "Tóquio",
  "days": 4,
  "budget": {
    "amount": 12000,
    "currency": "BRL"
  },
  "style": {
    "type": "cultural",
    "pace": "balanced"
  },
  "travelersCount": 2,
  "specialInterests": ["templos", "gastronomia", "akihabara"],
  "departureDate": "2026-12-16"
}
```

### 2.2 Saída Real Resumida (Response)

Trecho de uma resposta real, reduzido a uma atividade: o almoço do Dia 1 e o deslocamento até a próxima parada (Akihabara) pela Linha Ginza. As geometrias (polylines codificadas) e as listas de instruções foram encurtadas com `…`.

```json
{
  "success": true,
  "data": {
    "id": "270b0eaf-cb74-466f-9a8e-589fab7d6345",
    "title": "Tóquio, Japão",
    "destination": "Tóquio",
    "dateRange": {
      "startDate": "2026-12-16T00:00:00.000Z",
      "endDate": "2026-12-19T00:00:00.000Z",
      "durationInDays": 4
    },
    "budget": { "amount": 12000, "currency": "BRL", "tier": "luxury" },
    "weatherInfo": { "temperatureRange": "3°C – 13°C", "condition": "Fresco", "season": "Inverno Frio e Seco" },
    "currencyConversion": { "baseCurrency": "BRL", "targetCurrency": "JPY", "exchangeRate": 26.5152 },
    "days": [
      {
        "dayNumber": 1,
        "isoDate": "2026-12-16",
        "city": "Tóquio",
        "theme": "Tradição milenar e o futuro neon",
        "dayCostEstimate": { "amount": 19140, "currency": "JPY" },
        "afternoon": [
          {
            "id": "4ef225e1-9951-49d6-af9c-f76b3815f586",
            "kind": "meal",
            "title": "Daikokuya Tempura",
            "description": "Casa de tempurá de Asakusa aberta em 1887, famosa pelo tendo…",
            "location": "Asakusa",
            "category": "Almoço",
            "timeSlot": "afternoon",
            "startTime": "12:00",
            "endTime": "13:00",
            "durationMinutes": 60,
            "estimatedCostPerPerson": { "amount": 2200, "currency": "JPY" },
            "coordinates": { "lat": 35.71274, "lng": 139.79559 },
            "coordinatesPrecision": "exact",
            "meal": {
              "type": "lunch",
              "cuisine": "Japonesa (tempurá)",
              "mustTry": "Ebi tendon",
              "priceRange": { "min": 1800, "max": 3000, "currency": "JPY" }
            },
            "localTip": "A fila anda rápido; o tendon (tigela de arroz com tempurá) é o pedido clássico.",
            "sourceCitations": [],
            "transitToNext": {
              "distanceKm": 4.5,
              "durationMinutes": 26,
              "recommendedMode": "transit",
              "geometrySource": "street",
              "departsAt": "13:00",
              "publicTransit": {
                "lineName": "Linha Ginza",
                "lineCode": "G",
                "lineColor": "#FF9500",
                "operator": "Tokyo Metro",
                "vehicle": "metro",
                "direction": "Shibuya",
                "headwayMinutes": 4,
                "boardingStop": { "name": "Asakusa", "coordinates": { "lat": 35.710838, "lng": 139.79784 } },
                "alightingStop": { "name": "Suehirocho", "coordinates": { "lat": 35.70294, "lng": 139.7717 } },
                "intermediateStops": ["Tawaramachi", "Inaricho", "Ueno", "Ueno-hirokoji"],
                "stopCount": 5,
                "walkToStop": {
                  "distanceMeters": 414,
                  "durationMinutes": 5,
                  "geometry": "qc~xEczftYh@DR}DbH…",
                  "steps": [
                    { "instruction": "Caminhe para sul em Asakusa Chuo-dori.", "distanceMeters": 23 },
                    { "instruction": "Vire à esquerda.", "distanceMeters": 65 }
                  ]
                },
                "waitMinutes": 2,
                "rideMinutes": 10,
                "rideGeometry": "ww}xEoggtY|GzDn@t@…",
                "walkFromStop": {
                  "distanceMeters": 779,
                  "durationMinutes": 9,
                  "geometry": "ef|xEadbtYAs@P{D|B…",
                  "steps": [
                    { "instruction": "Caminhe para este em Kuramaebashi-dori.", "distanceMeters": 110 },
                    { "instruction": "Vire à direita.", "distanceMeters": 70 }
                  ]
                },
                "durationMinutes": 26,
                "fareEstimate": { "amount": 180, "currency": "JPY" },
                "paymentTip": "Use o cartão Suica ou Pasmo, físico ou no celular: basta encostar na catraca na entrada e na saída."
              },
              "rideHailing": {
                "serviceName": "Uber Taxi",
                "estimatedPriceRange": { "min": 1800, "max": 2300, "currency": "JPY" },
                "durationMinutes": 13,
                "distanceKm": 3.5,
                "geometry": "qc~xEczftYpIp@v@}L…"
              },
              "walking": {
                "distanceMeters": 3390,
                "durationMinutes": 42,
                "geometry": "qc~xEczftYfIp@QnCz…",
                "steps": [
                  { "instruction": "Caminhe para sul em Asakusa Chuo-dori.", "distanceMeters": 184 },
                  { "instruction": "Vire à direita pela calçada.", "distanceMeters": 65 }
                ]
              }
            }
          }
        ]
      }
    ]
  }
}
```

---

## 3. Template de Registro de Evidências Visuais (Prints para Defesa)

| # | Descrição da Evidência | Arquivo Sugerido | Aspecto Arquitetural Comprovado |
| :--- | :--- | :--- | :--- |
| **01** | Página inicial com a prévia real de um dia em Tóquio | `print-01-landing.png` | Produto apresentado com dados reais, sem mockups |
| **02** | Viagem aberta: timeline do dia e mapa com as rotas pelas ruas | `print-02-trip-day.png` | Contrato `ItinerarySchema` com coordenadas, horários, refeições e `transitToNext` |
| **03** | Trecho de metrô passo a passo selecionado no mapa | `print-03-transit-leg.png` | Planejador de mobilidade: linha, sentido, paradas, espera, tarifa e caminhadas |
| **04** | Inspetor técnico, aba Execução (Ctrl/⌘ + K) | `print-04-inspector-execution.png` | `StateGraph` do LangGraph com 4 nós, latências e eventos SSE |
| **05** | Inspetor técnico, aba RAG, com busca semântica e citações | `print-05-inspector-rag.png` | Recursive Text Splitter, TF-IDF e similaridade de cosseno |
| **06** | Inspetor técnico, aba MCP, com disparo manual de ferramenta | `print-06-inspector-mcp.png` | Conformidade com o Model Context Protocol |
| **07** | Roteiro extremo de teste (break-ui) | `print-07-break-ui.png` | Robustez da interface com textos longos, valores altos e atrasos |
| **08** | Execução dos testes automatizados no terminal | `print-08-tests-pass.png` | 14 testes com Node.js Test Runner |

---

## 4. Checklist de Demonstração ao Vivo (Live Demo - 25 Minutos)

- [ ] **00:00 - 04:00**: Contextualização do Travecto, motivação acadêmica e a página inicial (prévia interativa de um dia real em Tóquio).
- [ ] **04:00 - 08:00**: Isolamento de camadas (Domain, Application, Infrastructure, Presentation) e o contrato `ItinerarySchema` (Zod).
- [ ] **08:00 - 14:00**: Entrar com a conta de demonstração (`ana@travecto.app` / `viajar2026`), criar a viagem sugerida para Tóquio e, com Ctrl/⌘ + K, acompanhar os 4 nós do LangGraph e os eventos SSE no inspetor.
- [ ] **14:00 - 17:00**: Abrir um trecho de metrô: estação de embarque, sentido, paradas, desembarque, tarifa e o percurso real da linha no mapa. Explicar as rotas pré-calculadas (Valhalla e OpenStreetMap) e o limite dos horários estimados pela frequência.
- [ ] **17:00 - 20:00**: Aba RAG: consulta semântica ao vivo e indexação de um novo guia em Markdown.
- [ ] **20:00 - 22:00**: Aba MCP: execução manual de `weather_forecast_tool` e `currency_exchange_tool`.
- [ ] **22:00 - 25:00**: Roteiro extremo (break-ui), testes automatizados, conclusão e arguição da banca.
