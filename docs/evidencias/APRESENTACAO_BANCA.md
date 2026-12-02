# Relatório de Evidências e Demonstração para Banca Avaliadora

> **Projeto**: Travecto — Assistente Inteligente de Planejamento de Viagens Personalizadas  
> **Curso**: Pós-Graduação em Inteligência Artificial  
> **Disciplina**: Construção De Assistentes Virtuais Inteligentes  
> **Docente / Orientador**: Prof. Me./Dr. Alexandre Moraes de Souza Lima  
> **Integrantes**: Mateus Oliveira, Israel Oliveira, Marcus Vinicius de Lima, Almir Carlos de Araujo  
> **Arquitetura**: Clean Architecture (4 Camadas) + LangGraph StateGraph + Vector RAG + Model Context Protocol (MCP)  
> **Tempo de Apresentação Estimado**: 25 minutos  
> **Endpoints Ativos**: Backend em `http://localhost:3002` (Health: `/api/health`) | Frontend em `http://localhost:5173`  
> **Artigo Acadêmico em PDF**: [docs/Entrega Artigo - Travecto.pdf](../Entrega%20Artigo%20-%20Travecto.pdf) (Normas ABNT completas com KaTeX)  
> **Fonte Markdown do Artigo**: [docs/artigo-travecto-abnt.md](../artigo-travecto-abnt.md)  
> **Apresentação Interativa em HTML**: [apresentacao-travecto.html](apresentacao-travecto.html)  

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

- [ ] **00:00 - 04:00**: Contextualização do Travecto, motivação acadêmica e a página inicial com dados reais de transporte e turismo (vetor de marca SVG local e design responsivo).
- [ ] **04:00 - 07:00**: Arquitetura em 4 Camadas (Domain com Value Objects ricos, Application com Casos de Uso, Infrastructure com LangGraph/MCP/RAG e Presentation com Express e React).
- [ ] **07:00 - 12:00**: Criação de Roteiro Dinâmico (`/app/nova`):
  - Demonstrar seleção real de datas de início e fim com cálculo automático e sincronizado de duração em dias;
  - Testar geração de roteiro para qualquer destino global (e.g., Nova York, Barcelona ou Tóquio);
  - Exibir os 4 nós do LangGraph (`collect_preferences` → `retrieve_context` → `call_mcp_tools` → `synthesize_itinerary`) e a progressão dos agentes.
- [ ] **12:00 - 16:00**: Workspace Roteiro & Mapa Interativo (`/app/viagens/:id`):
  - Linhas de metrô, paradas ordenadas e rotas nas ruas sem sobreposição visual (mapa com isolamento z-index e modais com `z-[1050]`);
  - Clima sazonal contextual, câmbio ao vivo e checklist de vestimenta;
  - Alternância de modais (trânsito, carro por app, caminhada a pé) com métricas de tempo e calorias.
- [ ] **16:00 - 19:00**: Gerenciamento de Roteiros no Dashboard (`/app`):
  - Persistência em `localStorage` (`travecto_dashboard_trips`);
  - Ações completas de CRUD: edição de título, orçamentos e dias, duplicação e exclusão com diálogo de confirmação.
- [ ] **19:00 - 22:00**: Inspetor Técnico (Ctrl/⌘ + K):
  - **Aba Execução**: Latências individuais de cada nó (~23 ms total), árvore de raciocínio do agente e cópia do JSON completo;
  - **Aba RAG**: Busca semântica vetorial (TF-IDF + cosseno) e citação de fragmentos de guias locais;
  - **Aba MCP**: Execução manual e concorrente de `weather_forecast_tool` e `currency_exchange_tool`.
- [ ] **22:00 - 25:00**: Robustez, Testes e Arguição da Banca:
  - Demonstração do roteiro extremo de teste (*break-ui*);
  - Bateria de testes automatizados (`npm test`) com 14/14 testes aprovados;
  - Respostas fundamentadas às perguntas dos docentes avaliadores.
