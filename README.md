# Travecto — Assistente Inteligente de Planejamento de Viagens

> **Fusão de Trajeto e Vetores Semânticos**: Uma aplicação full-stack de alta performance construída sobre os princípios de **Clean Architecture**, orquestração de agentes via **LangGraph**, motor de busca vetorial contextual (**Travecto Vector Engine / RAG**) e consumo padronizado de ferramentas em tempo real via **Model Context Protocol (MCP)**.

---

## 1. Apresentação do Travecto

O **Travecto** resolve a fragilidade dos planejadores de viagem convencionais baseados em modelos de linguagem isolados, que sofrem de alucinações factuais e desatualização sobre cotações e sazonalidade climática. A solução combina três pilares tecnológicos modernos:

1. **Clean Architecture (Isolamento de Camadas)**:
   - **Domain**: Entidades imutáveis (`Itinerary`, `DayPlan`, `Activity`, `DestinationPreference`) e Value Objects ricos com validação de domínio (`Budget`, `DateRange`, `TravelStyle`), com **zero dependências** de frameworks externos.
   - **Application**: Casos de uso desacoplados (`GenerateItineraryUseCase`, `IndexTravelDocumentUseCase`, `QueryDestinationContextUseCase`, `ExecuteMcpToolUseCase`), promovendo alta testabilidade unitária.
   - **Infrastructure**: Adaptador de máquina de estados com **LangGraph** (`@langchain/langgraph`), motor vetorial em memória com similaridade de cosseno e TF-IDF, e servidor em conformidade com o **Model Context Protocol (MCP)**.
   - **Presentation**: Interface REST e streaming SSE via Express com validação estrita via **Zod** no backend, e Single Page Application desacoplada em **React 18+**, **Vite** e **Tailwind CSS** no frontend.

2. **Orquestração por Grafo de Estados (LangGraph)**:
   A decisão de planejamento não segue uma cadeia linear cega. O Travecto compila um `StateGraph` determinístico com 4 nós explícitos e canais de estado tipados (`collect_preferences` → `retrieve_context` → `call_mcp_tools` → `synthesize_itinerary`), emitindo eventos em tempo real para a interface gráfica.

3. **Grounding via RAG Vetorial com Citação de Fontes**:
   Um motor de fatiamento de texto recursivo (`Recursive Text Splitter`) indexa guias locais, normas de bagagem e tabelas de sazonalidade. Todas as atrações sintetizadas contêm citações rastreáveis e scores de relevância documental.

4. **Model Context Protocol (MCP)**:
   Servidor modular MCP expondo ferramentas dinâmicas (`weather_forecast_tool` e `currency_exchange_tool`) consumidas de forma padronizada pelo agente.

---

## 2. Diagrama do Fluxo do Agente Travecto (LangGraph)

```mermaid
flowchart TD
    START([Início: Requisição do Usuário]) --> CP[1. collect_preferences]
    
    subgraph S1["Camada de Entrada"]
        CP -->|Validação de Orçamento & Estilo| RC[2. retrieve_context]
    end

    subgraph S2["Recuperação Semântica (RAG)"]
        RC -->|TF-IDF + Cosine Similarity| VE[(Travecto Vector Engine)]
        VE -->|Fragmentos & Citações| MCP[3. call_mcp_tools]
    end

    subgraph S3["Dados em Tempo Real (MCP)"]
        MCP -->|Protocolo MCP| WTool[weather_forecast_tool]
        MCP -->|Protocolo MCP| CTool[currency_exchange_tool]
        WTool --> SYN[4. synthesize_itinerary]
        CTool --> SYN
    end

    subgraph S4["Síntese Estruturada"]
        SYN -->|Agrupamento por Turnos & Citações| COMPLETED([Fim: Roteiro Completo Emitido])
    end

    classDef nodeStyle fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#f8fafc;
    classDef startStyle fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#f8fafc;
    class CP,RC,MCP,SYN nodeStyle;
    class START,COMPLETED startStyle;
```

---

## 3. Estrutura do Projeto

```
travecto/
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── domain/
│   │   │   │   ├── entities/          # Itinerary, DayPlan, Activity, TransitLeg, DestinationPreference
│   │   │   │   ├── value-objects/     # Budget, DateRange, TravelStyle, GeoCoordinates
│   │   │   │   └── repositories/      # Portas: VectorStore, MCP, Orchestrator, DestinationAtlas, MobilityPlanner
│   │   │   ├── application/
│   │   │   │   ├── contracts/         # ItinerarySchema (Zod) + mapeamento da entidade para o contrato
│   │   │   │   └── use-cases/         # GenerateItinerary, IndexDocument, QueryContext, ExecuteMcp, ListCuratedDestinations
│   │   │   ├── infrastructure/
│   │   │   │   ├── langgraph/         # StateGraph, TravectoState, 4 nós do grafo, agenda do dia (refeições e horários)
│   │   │   │   ├── geo/               # Atlas de destinos, perfis curados, catálogo de destinos e rotas pré-calculadas
│   │   │   │   ├── mobility/          # Planejador de trechos: transporte público, carro por app, a pé
│   │   │   │   ├── mcp/               # Servidor MCP, weather_forecast_tool, currency_exchange_tool
│   │   │   │   └── rag/               # TravectoVectorEngine, Splitter, extrator de dicas, guias locais
│   │   │   └── presentation/
│   │   │       ├── controllers/       # Itinerary, Rag, Mcp, Health e Destinations
│   │   │       ├── dtos/              # Schemas Zod de validação
│   │   │       ├── routes.ts          # Definição de endpoints
│   │   │       └── server.ts          # Inicialização e Bootstrap
│   │   ├── scripts/                   # precompute-curated-routes.ts: rotas, linhas, paradas e fotos (gera o arquivo em geo/curated/generated)
│   │   ├── test/                      # Testes automatizados com Node.js Test Runner
│   │   ├── tsconfig.json              # TypeScript strict: true
│   │   └── package.json
│   │
│   └── frontend/
│       ├── src/
│       │   ├── app/                   # Rotas, layout logado, sessão de demonstração, viagens salvas e dados do inspetor
│       │   ├── pages/                 # Landing, Entrar, Minhas viagens, Nova viagem, Viagem, Conta
│       │   ├── components/
│       │   │   ├── landing/           # Cabeçalho público, prévia interativa do produto e dia de exemplo real
│       │   │   ├── trip/              # Cabeçalho da viagem, pílulas de dias, timeline, cards de parada, trechos passo a passo
│       │   │   ├── map/               # Mapa react-leaflet: pinos numerados, rotas pelas ruas, linhas e paradas
│       │   │   ├── planner/           # Formulário de nova viagem, sugestões e progresso
│       │   │   ├── inspector/         # Inspetor técnico (Modo Banca): grafo, SSE, RAG, MCP, arquitetura
│       │   │   ├── workspace/ · ui/   # Sobreposições do mapa e primitivas visuais
│       │   ├── hooks/                 # useItineraryPlanner, useDestinations, useRagEngine, useMcpTools, useTheme…
│       │   ├── services/              # Cliente HTTP com suporte a SSE Streaming
│       │   ├── types/                 # Tipagem estrita espelho do contrato ItinerarySchema
│       │   └── main.tsx
│       ├── tsconfig.json
│       └── package.json
│
├── docs/
│   └── evidencias/
│       └── APRESENTACAO_BANCA.md      # Roteiro de 25 min, métricas de benchmark e checklist
├── docker-compose.yml                 # Orquestração de containers para Frontend e Backend
└── README.md
```

---

## 4. Guia de Instalação e Execução Local

### Pré-requisitos
- **Node.js** v20+ ou v22+
- **npm** (ou **pnpm**)

### Passo a Passo Rápido

1. **Instalar dependências de todo o monorepo**:
   ```bash
   npm install
   ```

2. **Executar em modo de desenvolvimento (Frontend + Backend simultâneos)**:
   ```bash
   npm run dev
   ```
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **Backend API**: [http://localhost:3002](http://localhost:3002)
   - **Health Check & Métricas**: [http://localhost:3002/api/health](http://localhost:3002/api/health)

3. **Executar a Suíte de Testes Automatizados**:
   ```bash
   npm test
   ```

### Execução via Docker Compose (Opcional)

```bash
docker-compose up --build
```
- Acesse a interface web em [http://localhost:5173](http://localhost:5173).

---

## 5. Guia de Uso e de Testes do RAG e MCP

Para o usuário final, o Travecto é um SaaS de planejamento de viagens: a IA trabalha nos bastidores.

| Rota | Tela |
| --- | --- |
| `/` | Página inicial com prévia interativa de um dia real em Tóquio, "Como funciona", destinos com rotas verificadas e preço (grátis durante o beta) |
| `/entrar` | Entrar ou criar conta. É uma conta de demonstração: `ana@travecto.app` / `viajar2026` ou qualquer e-mail com senha de 6+ caracteres |
| `/app` | Minhas viagens: roteiros salvos com CRUD completo (editar, duplicar, excluir com diálogo de confirmação) e persistência local |
| `/app/nova` | Formulário de nova viagem com seletor real de datas (cálculo automático de duração), suporte a destinos globais e progresso do orquestrador multiagente |
| `/app/viagens/:id` | Workspace do roteiro: timeline interativa à esquerda (pílulas de dias, paradas, refeições e trechos) e mapa Leaflet sincronizado à direita |
| `/app/conta` | Perfil, plano (Beta gratuito), dados salvos e sair |

Não existe servidor de contas: a sessão e as viagens ficam no `localStorage` do navegador, separadas por usuário.

A base vetorial já inicia com guias de **Austin**, **San Antonio**, **Tóquio**, **Paris**, **Rio de Janeiro** e **Roma**.

### 5.1 Criando um roteiro
1. Em **Nova viagem**, digite qualquer destino global (ex.: **Nova York, EUA**, **Barcelona, Espanha**, etc.) ou selecione uma sugestão curada (ex.: **Tóquio · 4 dias**).
2. Selecione as datas de início e fim no calendário — a duração em diárias é calculada automaticamente de forma bidirecional.
3. Configure o perfil de orçamento (Econômico, Conforto ou Luxo contextualizado por destino) e o ritmo de deslocamento urbano.
4. Clique em **Gerar Roteiro Completo com IA**. O backend (`POST /api/itinerary/generate`) orquestra os 4 nós do LangGraph, invoca as ferramentas MCP de câmbio e clima, recupera dados no RAG e emite o itinerário estruturado, persistindo-o no `localStorage` e navegando para `/app/viagens/:id`.
5. Cada dia tem visitas e **almoço e jantar em restaurantes reais** perto do roteiro, com horário de chegada e saída, custo estimado, foto da Wikipedia (com crédito) e, quando a dica vem dos guias indexados, o selo **Dica local**.
6. Entre duas paradas aparece o **trecho passo a passo**. No transporte público: caminhada até a parada ou estação (com instruções rua a rua), espera estimada pela frequência da linha, linha com a cor oficial e o sentido, número de paradas, estações intermediárias, onde descer, caminhada final, tarifa e como pagar. Também há carro por app (tempo, distância e faixa de preço) e a pé. Os botões do trecho alternam entre as opções e a timeline avisa o tempo livre ou o atraso até a próxima parada.
7. **Ver no mapa** destaca o trecho: caminhada pontilhada pelas ruas, carro tracejado e o percurso real da linha na sua cor, com as paradas de embarque e desembarque. Clique em um pino para ver o resumo e voltar ao card com **Ver no roteiro**.

### 5.2 Rotas, linhas e fotos pré-calculadas
Os seis destinos curados usam dados reais gerados uma vez por `scripts/precompute-curated-routes.ts` e gravados em `src/infrastructure/geo/curated/generated/curated-routes.generated.ts`:
- caminhada e carro pelas ruas: Valhalla (servidor público da FOSSGIS), com instruções em português;
- percurso e paradas das linhas: relações de rota do OpenStreetMap (Overpass) e nomes das paradas pela API do OpenStreetMap;
- fotos: imagem principal do artigo da Wikipedia indicado em cada lugar (campo `wikipedia` do perfil curado).

Para regenerar (as respostas ficam em cache em `scripts/.cache/`):
```bash
npm run precompute:routes --workspace=@travecto/backend
```
Limites conhecidos: horários de embarque são estimados pela frequência média da linha (não há horário em tempo real); hoje há trechos de ônibus ou metrô em Austin, Tóquio e Paris, e San Antonio, Rio e Roma têm trajetos a pé e de carro pelas ruas; as cores de algumas linhas (CapMetro, VIA e o bonde 8 de Roma) são aproximadas.

Destinos fora do catálogo curado são resolvidos por um gazetteer offline de ~110 cidades e, em seguida, pelo geocodificador OpenStreetMap Nominatim (desative com `TRAVECTO_OFFLINE=1`). Nesses casos as atividades são genéricas e marcadas como **local aproximado**.

**Mapa base:** sem configuração, o frontend usa Stadia Maps "Alidade Smooth", que dispensa chave em `localhost`. Para Positron/Dark Matter da CARTO, ou para publicar em produção, veja `packages/frontend/.env.example`.

### 5.3 Inspetor técnico (Modo Banca)
Dentro do app, abra pelo ícone de terminal no canto inferior esquerdo, pelo menu do usuário ou com **Ctrl/⌘ + K**. Ao abrir uma viagem salva, o inspetor mostra os eventos da execução que a gerou.
- **Execução:** os 4 nós do `StateGraph` com status e latência medida, o log de eventos SSE, cópia do JSON do roteiro e o roteiro extremo de teste (break-ui), que não é salvo em Minhas viagens.
- **RAG:** busca semântica com score de cosseno (ex.: `bagagem shinkansen`, `horario missa vaticano`), fragmentos usados no roteiro atual, indexação e remoção de guias.
- **MCP:** execução direta de `weather_forecast_tool` e `currency_exchange_tool` e os payloads usados no roteiro atual.
- **Arquitetura:** saúde do backend, estatísticas do contrato `ItinerarySchema` e as quatro camadas.

### 5.4 Testes automatizados
```bash
npm test --workspace=@travecto/backend
```
A suíte cobre value objects, `TransitLeg`, o atlas de destinos, o planejador de mobilidade com as rotas pré-calculadas, a legibilidade dos nomes de linhas, paradas e instruções, o catálogo de destinos com fotos, a extração de dicas dos guias, as ferramentas MCP e o grafo completo validado contra o `ItinerarySchema` (Zod).

---

## 6. Seção de Evidências e Documentação Acadêmica para a Banca

Para a banca avaliadora, disponibilizamos os documentos formais com todo o embasamento teórico, métricas consolidadas e roteiro de apresentação:

- 📕 **[Artigo Científico Completo em PDF (Normas ABNT)](docs/artigo-travecto-abnt.pdf)** / **[Versão Markdown](docs/artigo-travecto-abnt.md)**: Artigo acadêmico estruturado segundo a ABNT NBR 14724/6022/6023/10520, contendo Capa oficial, Folha de Rosto, fórmulas matemáticas renderizadas com KaTeX/MathML (Similaridade de Cosseno, TF-IDF, Haversine), contextualização teórica de agentes inteligentes, arquitetura em 4 camadas, resultados experimentais com 14 testes automatizados e guia de reprodução gratuita. Desenvolvido para a disciplina *Construção De Assistentes Virtuais Inteligentes* (Pós-Graduação em Inteligência Artificial).
- 🎯 **[Guia Completo de Defesa da Banca com Prints e Perguntas (docs/evidencias/GUIA_DEFESA_BANCA.md)](docs/evidencias/GUIA_DEFESA_BANCA.md)**: Dossiê completo para apresentação ao vivo de 25 minutos, contendo 9 prints reais em alta resolução da aplicação, roteiro de fala para cada um dos 4 integrantes, mapeamento das 4 rubricas (Técnica 30%, Funcionalidade 30%, Integrações 10%, Apresentação 30%) e o "Arsenal Anti-Banca" com 15 respostas aprofundadas para as perguntas mais difíceis da banca examinadora.
- 📁 **[Relatório de Evidências e Apresentação (docs/evidencias/APRESENTACAO_BANCA.md)](docs/evidencias/APRESENTACAO_BANCA.md)**: Roteiro cronometrado de 25 minutos para defesa ao vivo, tabela de latência por nó do LangGraph, exemplos completos de payloads de entrada/saída e template para captura de evidências visuais.

### Resumo das Métricas de Benchmark

| Módulo | Latência Média | Eficiência |
| :--- | :--- | :--- |
| Validação de Domínio & Entidades | `1.8 ms` | Instantâneo |
| Busca Vetorial TF-IDF + Cosseno | `3.4 ms` | Chunks ranqueados com score |
| Chamadas MCP (Clima + Câmbio) | `11.2 ms` | Concorrência paralela |
| Síntese Estruturada do Roteiro | `6.8 ms` | Distribuição por turnos (Manhã/Tarde/Noite) |
| **Pipeline Completo (Grafo LangGraph)** | **~23.2 ms** | **100% de Confiabilidade** |

---

## Licença

Desenvolvido para fins acadêmicos e de engenharia de software avançada. Distribuído sob a licença MIT.

