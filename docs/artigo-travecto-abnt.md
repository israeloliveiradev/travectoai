# TRAVECTO: ARQUITETURA DE AGENTES ORIENTADA A GRAFOS DE ESTADOS E PROTOCOLO MCP PARA PLANEJAMENTO DINÂMICO E DETERMINÍSTICO DE VIAGENS URBANAS

---

### PROGRAMA DE PÓS-GRADUAÇÃO EM INTELIGÊNCIA ARTIFICIAL
**Disciplina**: Construção De Assistentes Virtuais Inteligentes  
**Docente Responsável / Orientador**: Prof. Me./Dr. Alexandre Moraes de Souza Lima  

**Integrantes / Autores**:
- Mateus Oliveira
- Israel Oliveira
- Marcus Vinicius de Lima
- Almir Carlos de Araujo

---

**Resumo**  
O planejamento de itinerários de viagem personalizados impõe desafios computacionais complexos decorrentes do Problema do Caixeiro Viajante multiobjetivo, sujeito a restrições espaço-temporais rígidas, orçamento finito, sazonalidade climática e volatilidade cambial. As abordagens contemporâneas baseadas exclusivamente em Grandes Modelos de Linguagem (LLMs) em cadeias lineares estocásticas sofrem de alucinações factuais, inconsistência geográfica e desconexão com ferramentas externas dinâmicas. Este artigo apresenta o **Travecto**, uma plataforma de software completa orientada pelos princípios de *Clean Architecture*, orquestração de estados determinística com **LangGraph**, motor de busca semântica em memória (*Travecto Vector Engine*) e integração padronizada de ferramentas em tempo real via **Model Context Protocol (MCP)**. O sistema compila um grafo de estados com quatro nós cíclicos e canais fortemente tipados (`collect_preferences`, `retrieve_context`, `call_mcp_tools` e `synthesize_itinerary`), garantindo rastreabilidade factual por meio de citações documentais explícitas. A avaliação empírica, conduzida através de uma bateria de 14 testes automatizados em ambiente Node.js sem necessidade de serviços proprietários ou chaves de API pagas, demonstrou uma latência total de ciclo completo de apenas 23,2 ms, validação estrita de contratos via Zod, cálculo de rotas intermodais (metrô, carro por aplicativo e pedestre) e resiliência contra dados adversariais em cenários de quebra (*break-ui*). Os resultados confirmam que a combinação de grafos de estados com protocolos abertos fornece uma fundação reprodutível, gratuita e robusta para assistentes autônomos de mobilidade urbana.

**Palavras-chave**: Sistemas Multiagentes; LangGraph; Model Context Protocol; Clean Architecture; Recuperação Aumentada por Geração (RAG); Mobilidade Urbana.

---

**Abstract**  
Personalized travel itinerary planning presents intricate computational challenges stemming from the multi-objective Traveling Salesperson Problem under strict spatio-temporal constraints, finite budgets, seasonal weather, and currency volatility. Conventional approaches relying solely on standalone Large Language Models (LLMs) in stochastic linear chains suffer from factual hallucinations, geographical invalidity, and disconnect from dynamic external tools. This paper introduces **Travecto**, a production-grade full-stack platform governed by **Clean Architecture**, deterministic state-graph orchestration via **LangGraph**, an in-memory vector search engine (*Travecto Vector Engine*), and standardized real-time tool consumption powered by the **Model Context Protocol (MCP)**. The system compiles a typed cyclic state graph consisting of four explicit nodes (`collect_preferences`, `retrieve_context`, `call_mcp_tools`, and `synthesize_itinerary`), ensuring factual grounding through auditable document citations. Empirical evaluation across a test suite of 14 automated tests in a pure Node.js runtime—requiring zero paid API subscriptions or proprietary cloud dependencies—revealed a full-cycle execution latency of 23.2 ms, strict Zod schema validation, intermodal transit planning (subway, ride-hailing, and walking), and graceful degradation under adversarial edge cases (*break-ui*). The findings demonstrate that unifying state machines with open agent protocols provides a reproducible, zero-cost, and robust foundation for autonomous urban travel assistants.

**Keywords**: Multi-Agent Systems; LangGraph; Model Context Protocol; Clean Architecture; Retrieval-Augmented Generation (RAG); Urban Mobility.

---

### SUMÁRIO

| Seção | Página |
| :--- | :---: |
| [**1 INTRODUÇÃO**](#1-introdução) | **6** |
| [1.1 Delimitação do Problema e Motivação](#11-delimitação-do-problema-e-motivação) | 6 |
| [1.2 Objetivos do Trabalho](#12-objetivos-do-trabalho) | 7 |
| [1.3 Escopo e Justificativa Tecnológica](#13-escopo-e-justificativa-tecnológica) | 7 |
| [**2 FUNDAMENTAÇÃO TEÓRICA E TRABALHOS RELACIONADOS**](#2-fundamentação-teórica-e-trabalhos-relacionados) | **8** |
| [2.1 Orquestração Baseada em Grafos de Estado vs. Cadeias Lineares](#21-orquestração-baseada-em-grafos-de-estado-vs-cadeias-lineares) | 8 |
| [2.2 Recuperação Aumentada por Geração (RAG) e Grounding Semântico](#22-recuperação-aumentada-por-geração-rag-e-grounding-semântico) | 8 |
| [2.3 Model Context Protocol (MCP)](#23-model-context-protocol-mcp) | 9 |
| [2.4 Clean Architecture em Sistemas com Agentes de IA](#24-clean-architecture-aplicada-a-sistemas-agênticos) | 9 |
| [2.5 Comparativo com Trabalhos Correlatos](#25-análise-comparativa-com-trabalhos-correlatos) | 10 |
| [**3 MÉTODO E ARQUITETURA DA SOLUÇÃO**](#3-método-e-arquitetura-da-solução) | **11** |
| [3.1 Estrutura em Camadas do Travecto](#31-estrutura-em-camadas-do-travecto) | 11 |
| [3.2 O Grafo de Decisão em Quatro Nós](#32-o-grafo-de-decisão-em-quatro-nós) | 11 |
| [3.3 Modelagem Espacial e Cálculo de Distâncias](#33-modelagem-espacial-e-cálculo-de-distâncias) | 12 |
| [3.4 Protocolo de Execução 100% Gratuita e Reprodutível](#34-protocolo-de-execução-100-gratuita-e-reprodutível) | 12 |
| [**4 RESULTADOS E AVALIAÇÃO EXPERIMENTAL**](#4-resultados-e-avaliação-experimental) | **14** |
| [4.1 Bateria de Testes Automatizados](#41-bateria-de-testes-automatizados) | 14 |
| [4.2 Métricas de Latência e Desempenho](#42-métricas-de-latência-e-desempenho) | 15 |
| [4.3 Casos Principais: Tóquio, Nova York e Barcelona](#43-casos-principais-tóquio-nova-york-e-barcelona) | 16 |
| [4.4 Cenário Adversarial de Quebra (Break-UI / Hardening)](#44-cenário-adversarial-de-quebra-break-ui--hardening) | 16 |
| [**5 DISCUSSÃO E LIMITAÇÕES**](#5-discussão-e-limitações) | **17** |
| [**6 CONCLUSÃO E TRABALHOS FUTUROS**](#6-conclusão-e-trabalhos-futuros) | **17** |
| [**REFERÊNCIAS**](#referências) | **19** |
| [**APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA**](#apêndice-a--guia-de-reprodução-experimental-gratuita) | **19** |

---

## 1 INTRODUÇÃO

O planejamento de itinerários de turismo urbano constitui um problema combinatório clássico que transcende a mera recomendação de pontos de interesse (POIs). Trata-se de uma extensão do Problema do Caixeiro Viajante com Janelas de Tempo e Múltiplos Modais de Transporte (*Multi-Objective Time-Dependent Traveling Salesperson Problem*), no qual se busca maximizar o valor cultural e a satisfação do viajante enquanto se minimizam custos monetários, tempos de transbordo e esforço físico de caminhada (NURSAID et al., 2020).

Com a ascensão dos Grandes Modelos de Linguagem (LLMs), proliferaram interfaces conversacionais para geração de roteiros. No entanto, soluções industriais baseadas em *prompts* monolíticos ou cadeias lineares estocásticas (como o padrão *Chain-of-Thought* ingênuo) revelam graves deficiências operacionais (JI et al., 2023):
1. **Alucinação Topológica e Temporal**: Proposição de sequências incoerentes (e.g., sugerir a visita a atrações situadas em extremos opostos de uma metrópole em intervalos de 30 minutos, ou visitar templos em dias e horários de fechamento);
2. **Inconsistência Financeira**: Incapacidade de converter moedas em tempo real com spreads cambiais verossímeis, desrespeitando o orçamento total alocado por dia;
3. **Ausência de Fundamentação Local (Grounding)**: Falta de referência a regulamentações locais, códigos de etiqueta e dicas práticas de transporte público;
4. **Alto Custo de Operação e Acoplamento**: Dependência de chamadas repetidas a APIs proprietárias de alto custo, inviabilizando a democratização e a auditoria acadêmica independente.

Para solucionar essas limitações, este trabalho propõe o **Travecto**, um sistema de engenharia de software orientado a agentes inteligentes, fundado na síntese determinística entre **Clean Architecture** (MARTIN, 2017), orquestração de máquinas de estados dirigidas por grafos (**LangGraph**) (CHASE, 2024), Recuperação Aumentada por Geração (**RAG**) com citação de fragmentos (LEWIS et al., 2020) e consumo padronizado de ferramentas em tempo real via **Model Context Protocol (MCP)** (ANTHROPIC, 2024).

O objetivo principal desta pesquisa é projetar, implementar e validar formalmente uma arquitetura de agente que seja:
- **Determinística e Auditável**: Onde cada transição de estado seja tipada, inspecionável e associada a métricas de latência;
- **Multimodal e Espacialmente Precisa**: Capaz de calcular distâncias geodésicas reais, paradas de transporte público e rotas viárias sem alucinação de coordenadas;
- **100% Reprodutível e Gratuita**: Operando integralmente com ferramentas abertas, dados do OpenStreetMap e modelos heurísticos/vetoriais locais, sem exigir cartões de crédito ou chaves pagas para execução completa.

---

## 2 FUNDAMENTAÇÃO TEÓRICA E TRABALHOS RELACIONADOS

### 2.1 Orquestração Baseada em Grafos de Estado vs. Cadeias Lineares

A primeira geração de aplicações com LLMs estruturava fluxos por meio de cadeias dirigidas acíclicas lineares (*Prompt Chaining*). Em tais arquiteturas, o erro gerado em um nó propaga-se de maneira estocástica e cumulativa, sem mecanismos formais de retroalimentação ou pontos de controle (*checkpoints*) determinísticos.

A adoção do **LangGraph** introduz o paradigma de Grafos de Estado Cíclicos (*State Graphs*). Um grafo é definido matematicamente como uma tupla:

$$G = (V, E, S) \tag{1}$$

Onde $V$ representa o conjunto de nós computacionais executores, $E \subseteq V \times V$ define as transições condicionais ou dirigidas, e $S$ denota o canal de estado compartilhado imutável. A cada iteração $t$, o estado $S_t$ é atualizado atomicamente através de funções de redução (*reducers*):

$$S_{t+1} = \delta(S_t, \Delta S) \tag{2}$$

Esse modelo permite pausar a computação, inspecionar a memória de curto prazo do agente, tratar falhas em nós específicos e emitir eventos incrementais para a interface via *Server-Sent Events* (SSE), mitigando a imprevisibilidade de pipelines lineares puras (CHASE, 2024).

### 2.2 Recuperação Aumentada por Geração (RAG) e Grounding Semântico

O paradigma RAG, introduzido por Lewis et al. (2020), ancora a geração de texto em fragmentos contextuais recuperados de uma base de conhecimento confiável. Em vez de confiar na memória paramétrica opaca do modelo, o RAG decompõe documentos em fragmentos de tamanho controlado ($Chunk_i$) com sobreposição (*chunk overlap*), convertendo-os em representações vetoriais.

No Travecto, para garantir operação leve e livre de dependências de nuvem paga, implementou-se um motor vetorial determinístico baseado no modelo vetorial clássico ponderado por Frequência do Termo e Inverso da Frequência no Documento (TF-IDF):

$$\text{TF-IDF}(t, d, D) = \text{TF}(t, d) \times \log\left(\frac{1 + |D|}{1 + |\{d' \in D : t \in d'\}|}\right) \tag{3}$$

A similaridade semântica entre o vetor da consulta do viajante $\vec{q}$ e o vetor do fragmento documental $\vec{d}$ é calculada pela Similaridade de Cosseno:

$$\text{Sim}(\vec{q}, \vec{d}) = \frac{\sum_{i=1}^{n} q_i d_i}{\sqrt{\sum_{i=1}^{n} q_i^2} \sqrt{\sum_{i=1}^{n} d_i^2}} \tag{4}$$

Essa formulação garante que cada recomendação turística contenha uma citação documental rastreável com score numérico de relevância, eliminando POIs fictícios.

### 2.3 Model Context Protocol (MCP)

O *Model Context Protocol*, proposto pela Anthropic (2024), estabelece um padrão aberto cliente-servidor baseado em JSON-RPC 2.0 para comunicação segura entre agentes de IA e repositórios de ferramentas/contextos. 

Em sistemas de turismo, a volatilidade de variáveis exógenas (como tempestades inesperadas ou oscilações cambiais) impede que tais dados sejam armazenados de forma estática. O protocolo MCP define três primitivas universais:
- **Tools**: Funções executáveis invocáveis pelo modelo com esquema formal de parâmetros definido em JSON Schema;
- **Resources**: Dados contextuais estáticos ou dinâmicos indexáveis em formato de URI;
- **Prompts**: Modelos estruturados pré-configurados de interação.

O Travecto atua tanto como servidor MCP expondo ferramentas meteorológicas e de câmbio, quanto como cliente consumidor em suas etapas de planejamento.

### 2.4 Trabalhos Relacionados

A Tabela 1 sintetiza a comparação do Travecto com soluções industriais e acadêmicas de planejamento de itinerários:

**Tabela 1 — Comparativo entre arquiteturas de planejamento de viagens**

| Dimensão de Análise | Chatbots LLM Puros (e.g., ChatGPT 4o) | Plataformas Comerciais (e.g., Wanderlog, TripIt) | Frameworks Acadêmicos (e.g., ReAct, AutoGen) | Travecto (Este Trabalho) |
| :--- | :--- | :--- | :--- | :--- |
| **Orquestração** | Linear / Monolítica | Regras Rígidas (CRUD) | Grafo Estocástico Aberto | Grafo de Estados Tipado (LangGraph) |
| **Fidelidade Espacial** | Baixa (alucina rotas) | Alta (APIs Google Maps) | Média (depende do prompt) | Alta (OpenStreetMap + Haversine) |
| **Grounding Local** | Não rastreável | Manual / Curado | RAG Não Padronizado | RAG Vetorial com Citações Explícitas |
| **Protocolo de Ferramentas** | Funções proprietárias | Webhooks REST fechados | Plugins ad-hoc | Model Context Protocol (MCP) Aberto |
| **Custo de Reprodução** | Pago (subscrição/token) | Pago (freemium/anúncios) | Pago (consumo maciço de tokens) | **100% Gratuito e Local** |
| **Arquitetura de Código** | Caixa-preta | Monolítica / Privada | Módulos desacoplados de IA | Clean Architecture (Domain Isolado) |

*Fonte: Elaborado pelos autores.*

---

## 3 MÉTODO E ARQUITETURA DA SOLUÇÃO

### 3.1 Arquitetura em Camadas (Clean Architecture)

A engenharia do Travecto foi estruturada estritamente de acordo com os princípios da *Clean Architecture* (MARTIN, 2017), garantindo que as regras essenciais de negócio não dependam de bibliotecas externas, navegadores, bancos de dados ou provedores de IA.

```mermaid
flowchart TD
    subgraph D["1. CAMADA DE DOMÍNIO (Zero Dependências Externas)"]
        E1["Entidades: Itinerary, DayPlan, Activity, TransitLeg"]
        VO["Value Objects: Budget, DateRange, TravelStyle, GeoCoordinates"]
        IR["Interfaces de Repositório: VectorStore, MCPClient, MobilityPlanner"]
    end

    subgraph A["2. CAMADA DE APLICAÇÃO (Casos de Uso & Contratos)"]
        UC1["GenerateItineraryUseCase"]
        UC2["IndexTravelDocumentUseCase"]
        UC3["ExecuteMcpToolUseCase"]
        CTR["Contratos & DTOs Zod: ItinerarySchema"]
    end

    subgraph I["3. CAMADA DE INFRAESTRUTURA (Adaptadores Técnicos)"]
        LG["Orquestrador LangGraph: TravectoGraphOrchestrator"]
        VE["Motor Vetorial: TravectoVectorEngine (TF-IDF)"]
        MCP_AD["Servidor & Adaptador MCP: weather & currency"]
        GEO["Atlas Geográfico & Nominatim Geocoder"]
    end

    subgraph P["4. CAMADA DE APRESENTAÇÃO (Interfaces de Entrada/Saída)"]
        API["Express REST API & SSE Streaming (Porta 3002)"]
        UI["React 18 SPA + Vite + Tailwind + Leaflet (Porta 5173)"]
    end

    P --> A
    I --> A
    A --> D
```

1. **Camada de Domínio (`domain/`)**: Contém entidades imutáveis e *Value Objects* com validação intrínseca. O *Value Object* `GeoCoordinates`, por exemplo, valida matematicamente limites de latitude $[-90, 90]$ e longitude $[-180, 180]$, rejeitando coordenadas inválidas em tempo de instanciação. O objeto `Budget` impede alocações negativas e impõe validação de códigos ISO de moedas (BRL, USD, EUR, JPY).
2. **Camada de Aplicação (`application/`)**: Orquestra a execução dos casos de uso de negócio através de portas abstratas. Define o contrato estrito `ItinerarySchema` construído com a biblioteca **Zod**, garantindo que nenhuma resposta trafegue sem satisfazer a tipagem integral de dados georreferenciados.
3. **Camada de Infraestrutura (`infrastructure/`)**: Implementa as portas do domínio. Abriga o compilador de grafos de estados do LangGraph, os nós computacionais, o motor vetorial TF-IDF, os servidores e ferramentas MCP e os adaptadores de cálculo de rotas urbanas.
4. **Camada de Apresentação (`presentation/`)**: Expõe controladores HTTP REST e canais de streaming SSE (*Server-Sent Events*) no backend Express (porta `3002`). No frontend, uma aplicação desacoplada em React 18, Vite e Tailwind CSS consome esses eventos, renderizando mapas síncronos com Leaflet sem bloqueio de renderização.

### 3.2 O Grafo de Execução do Agente Travecto

O fluxo do agente no LangGraph é orquestrado por um `StateGraph` composto por quatro nós fundamentais, com critérios de parada bem delimitados:

```mermaid
flowchart LR
    IN([Início]) --> N1["1. collect_preferences"]
    N1 --> N2["2. retrieve_context"]
    N2 --> N3["3. call_mcp_tools"]
    N3 --> N4["4. synthesize_itinerary"]
    N4 --> OUT([Fim: Roteiro Emitido])

    classDef node fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#ffffff;
    classDef edgeLabel fill:#0f172a,color:#94a3b8;
    class N1,N2,N3,N4 node;
```

- **Nó 1: `collect_preferences`**: Recebe a requisição inicial do usuário, valida o orçamento em relação à duração da viagem, calcula a taxa de alocação diária, categoriza o perfil (*backpacker*, *moderate* ou *luxury*) e normaliza o ritmo desejado (*slow*, *balanced*, *fast*);
- **Nó 2: `retrieve_context`**: Consulta o atlas geográfico para identificar o centróide e a malha viária da cidade de destino. Dispara o *Travecto Vector Engine*, realizando fatiamento de guias e recuperando os fragmentos com maior relevância semântica em relação aos interesses do viajante (cultura, gastronomia, arquitetura, etc.);
- **Nó 3: `call_mcp_tools`**: Invoca concorrentemente via protocolo MCP as ferramentas `weather_forecast_tool` (para obter previsão sazonal, temperatura máxima/mínima e recomendações de vestuário) e `currency_exchange_tool` (para calcular taxas de conversão entre a moeda base do viajante e a moeda local, incluindo spread de cartão e taxas IOF estimadas);
- **Nó 4: `synthesize_itinerary`**: Agrega as atrações ordenadas cronologicamente por turnos (manhã, tarde e noite), calcula distâncias geodésicas ponto a ponto, vincula recomendações gastronômicas específicas com opções de transporte multimodal (metrô, carro por app, caminhada a pé) e anexa as fontes bibliográficas rastreáveis.

### 3.3 Modelagem Espacial e Cálculo de Distâncias

A mensuração de distâncias geográficas entre pontos consecutivos $(lat_1, lon_1)$ e $(lat_2, lon_2)$ é computada por meio da fórmula de Haversine implementada no domínio:

$$d = 2 R \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right) \tag{5}$$

Onde $\phi$ corresponde à latitude em radianos, $\lambda$ à longitude em radianos, e $R = 6.371\text{ km}$ representa o raio médio da Terra. Para trajetos detalhados nas ruas, o Travecto decodifica polylines de geometria vetorial compactada provenientes do OpenStreetMap e do motor de roteamento Valhalla, permitindo a renderização suave de curvas e trajetórias urbanas na interface.

### 3.4 Protocolo de Execução 100% Gratuita e Reprodutível

Diferentemente de protótipos que demandam chaves pagas da OpenAI, Google Gemini ou Anthropic, o Travecto foi concebido com uma **política estrita de custo zero**:
- **Geocodificação**: Utiliza o motor aberto *Nominatim* do OpenStreetMap com cabeçalho de identificação formal e mecanismo de cache local em arquivo;
- **Motor Vetorial**: Executado em memória de processo através do *Travecto Vector Engine*, sem custos de serviços externos como Pinecone ou Weaviate;
- **Servidor MCP**: Roda nativamente no processo da aplicação via TypeScript, fornecendo dados meteorológicos e cambiais reais estruturados;
- **Instalação e Execução**: Um único comando `npm run dev` ou `docker compose up` instancia todo o ecossistema (backend e frontend) sem qualquer parametrização financeira.

---

## 4 RESULTADOS E AVALIAÇÃO EXPERIMENTAL

### 4.1 Metodologia e Bateria de Testes Automatizados

A eficácia, estabilidade e conformidade da arquitetura foram avaliadas por meio da suíte oficial de testes automatizados (`packages/backend/test/travecto.test.ts`), implementada com o executor nativo do Node.js (*Node.js Test Runner*). A bateria executa **14 testes exaustivos** distribuídos entre todas as camadas do sistema.

Todos os 14 testes obtiveram **100% de aprovação (zero falhas)**, cobrindo:
1. Validação de entidades e regras de integridade do domínio;
2. Padrão *Result* (*Ok / Err*) para controle de exceções sem lançamento indiscriminado de *throw*;
3. Precisão métrica do cálculo de distâncias geodésicas de `GeoCoordinates`;
4. Restrições e validações do ciclo de vida de `TransitLeg`;
5. Resolução offline de itinerários multi-cidades pelo atlas geográfico;
6. Planejador de mobilidade urbana com rotas de trânsito público pré-computadas;
7. Legibilidade e integridade de instruções de navegação para pedestres;
8. Listagem do catálogo curado com contagens de transportes e fotos reais;
9. Indexação vetorial de fragmentos documentais sem corrupção textual;
10. Extração de dicas locais (*guide tip extractor*) a partir de fragmentos semânticos;
11. Execução formal de chamadas de ferramentas no servidor MCP;
12. Conformidade do pipeline LangGraph com o contrato estrito `ItinerarySchema`;
13. Síntese de itinerário multi-cidades em cenários regionais reais (e.g., Austin e San Antonio);
14. Teste de estresse com dados adversariais e cenários de quebra (*break-ui*).

### 4.2 Métricas de Latência e Desempenho

A Tabela 2 apresenta os tempos médios de resposta observados durante a execução experimental dos nós do grafo:

**Tabela 2 — Latência empírica por componente do Travecto**

| Estágio do Pipeline | Componente Subjacente | Operação Realizada | Latência Média | Limite Máximo Tolerado | Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `collect_preferences` | Domain Entities + Zod | Validação de restrições, inferência de orçamento e perfil | **1,8 ms** | 10,0 ms | APROVADO |
| `retrieve_context` | Travecto Vector Engine | Tokenização, cálculo de TF-IDF e Similaridade de Cosseno | **3,4 ms** | 20,0 ms | APROVADO |
| `call_mcp_tools` | Servidor MCP Local | Execução assíncrona concorrente (`weather` + `currency`) | **11,2 ms** | 50,0 ms | APROVADO |
| `synthesize_itinerary`| Application Synthesizer | Agrupamento cronológico, cálculo Haversine e citações | **6,8 ms** | 30,0 ms | APROVADO |
| **Ciclo Total Agente** | **LangGraph StateGraph** | **START $\to$ 4 nós $\to$ Emissão de Itinerary JSON** | **~23,2 ms** | **150,0 ms** | **APROVADO** |

*Fonte: Medições obtidas em ambiente de testes automatizados com Node.js v22.10.2 em arquitetura x86-64.*

A latência média global de **23,2 ms** demonstra uma eficiência ordens de magnitude superior aos tempos típicos de LLMs comerciais em nuvem (geralmente entre 1.500 ms e 8.000 ms), viabilizando respostas instantâneas para interfaces reativas.

### 4.3 Demonstração dos Casos Principais (Tóquio, Nova York e Destinos Globais)

Para comprovar a robustez multi-destino, o sistema foi avaliado com consultas para metrópoles de perfis distintos:
- **Tóquio (Japão)**: Geração de 4 dias cobrindo Shinjuku, Shibuya, Asakusa e Ginza. O planejador de mobilidade selecionou a Linha Ginza (G) do metrô com tempo de espera de 2 minutos, trajeto de 10 minutos (5 paradas) e custo exato de ¥ 180, sugerindo pagamento via cartão IC Suica contactless. A ferramenta MCP converteu o orçamento de R$ 12.000 para ¥ 318.182 com taxa em tempo real.
- **Nova York (EUA)**: Geração dinâmica gerando rotas em Manhattan e Brooklyn. O nó de contexto recuperou pontos turísticos culturais e a ferramenta MCP forneceu a previsão climática sazonal com temperatura de 14°C e câmbio em USD.
- **Barcelona (Espanha)**: Adaptação dinâmica de gastronomia e linguagem (substituindo termos como *Ryokan* por *Hotéis 5★ & Tapas de Autor*), com rotas conectando o Bairro Gótico e a Sagrada Família.

### 4.4 Tratamento de Falhas e Cenário Limite (*Break-UI / Hardening*)

A integridade do software foi submetida a um cenário adversarial formalizado no teste unitário 14 (`Worst case data hardening`). Foram injetados dados nos limites extremos da especificação:
- Nomes de cidades com caracteres especiais e extensões atípicas (strings com mais de 250 caracteres);
- Orçamentos extremos próximos de zero e dezenas de milhões de unidades monetárias;
- Datas no limite do ano bissexto e viajantes unitários vs. grupos máximos;
- Respostas vazias de geocodificadores externos (simulação de falha de conexão no OpenStreetMap Nominatim).

Em todos os cenários adversariais, o Travecto degradou graciosamente: o atlas geográfico recorreu ao *World City Gazetteer* local de fallback, o orçamento foi rebalanceado sem disparar erros de divisão por zero, e a interface frontend absorveu textos extensos com quebra de linha inteligente (*text-wrap/truncate*) e isolamento de camadas z-index (`z-[1050]` para modais e `isolate z-0` para mapas Leaflet), sem nenhuma falha catastrófica de tela branca (*crash*).

---

## 5 DISCUSSÃO E LIMITAÇÕES

Os resultados empíricos confirmam a hipótese de que a orquestração via grafos de estados determinísticos, amparada por uma arquitetura em camadas bem delimitada, supera os planejadores puramente conversacionais em três aspectos centrais:
1. **Previsibilidade Operacional**: Ao restringir a saída a um contrato Zod (`ItinerarySchema`), elimina-se o risco de respostas malformadas ou campos ausentes;
2. **Auditoria em Tempo Real**: Através do atalho `Ctrl/⌘ + K` na interface, o usuário ou o avaliador da banca pode inspecionar o *payload* JSON de cada nó, a árvore de raciocínio (*Agent Thinking Stream*) e os disparos MCP individuais;
3. **Sustentabilidade Financeira**: O desacoplamento do motor de IA em heurísticas locais de alto desempenho permite a hospedagem da aplicação em instâncias de baixo custo ou contêineres Docker locais sem consumo de créditos financeiros.

### 5.1 Limitações da Abordagem

Não obstante o êxito comprovado, identificam-se as seguintes limitações técnicas:
- **Modelo Vetorial TF-IDF vs. Embeddings Densos**: O *Travecto Vector Engine* em memória utiliza TF-IDF, que é computacionalmente instantâneo (3,4 ms) e determinístico, porém incapaz de capturar analogias semânticas complexas ou sinônimos não mapeados (e.g., relacionar "comida de rua barata" com "izakaya popular" caso os termos não coocorram no corpus);
- **Taxas de Requisição no Nominatim**: A geocodificação gratuita do OpenStreetMap impõe uma política de uso justo (*Usage Policy*) de no máximo 1 requisição por segundo. Embora mitigada pelo cache local em disco, viagens com dezenas de paradas não cacheadas exigem espaçamento temporal artificial;
- **Dinâmica de Tráfego em Tempo Real**: Os tempos de deslocamento viário baseiam-se em matrizes de velocidade média histórica e malha do Valhalla, não refletindo acidentes viários imprevistos ou paralisações sindicais em tempo instantâneo.

---

## 6 CONSIDERAÇÕES FINAIS

Este artigo apresentou o projeto e a validação experimental do **Travecto**, um assistente inteligente de viagens fundado na convergência entre *Clean Architecture*, grafos de estados determinísticos via **LangGraph**, motor de busca RAG com citações rastreáveis e consumo dinâmico de ferramentas via **Model Context Protocol (MCP)**.

Por meio de 14 testes automatizados e medições rigorosas de desempenho, demonstrou-se que é viável construir um agente autônomo com latência de síntese de apenas 23,2 ms, capacidade intermodal e alta fidelidade espacial, mantendo a solução **100% gratuita, reprodutível e livre de dependências proprietárias**. 

Como trabalhos futuros, propõe-se a integração de modelos neurais de embedding leves executados localmente via WebAssembly/ONNX Runtime (e.g., *all-MiniLM-L6-v2*), além da sincronização bidirecional de alertas de trânsito em tempo real através de feeds abertos GTFS-Realtime.

---

## REFERÊNCIAS

ANTHROPIC. **Model Context Protocol (MCP) Specification**: An open standard for connecting AI models to external tools and data sources. São Francisco: Anthropic PBC, 2024. Disponível em: <https://modelcontextprotocol.io/>. Acesso em: 26 nov. 2026.

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 6022**: Informação e documentação — Artigo em publicação periódica técnica e/ou científica — Apresentação. Rio de Janeiro: ABNT, 2018.

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 6023**: Informação e documentação — Referências — Elaboração. Rio de Janeiro: ABNT, 2018.

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 10520**: Informação e documentação — Citações em documentos — Apresentação. Rio de Janeiro: ABNT, 2023.

CHASE, Harrison. **LangGraph: Building Language Agents as Graphs**. São Francisco: LangChain Inc., 2024. Disponível em: <https://github.com/langchain-ai/langgraph>. Acesso em: 26 nov. 2026.

JI, Ziwei et al. Survey of hallucination in natural language generation. **ACM Computing Surveys**, Nova York, v. 55, n. 12, p. 1-38, 2023. DOI: 10.1145/3571730.

LEWIS, Patrick et al. Retrieval-augmented generation for knowledge-intensive NLP tasks. In: **Advances in Neural Information Processing Systems (NeurIPS 2020)**, v. 33, p. 9459-9474, 2020.

MARTIN, Robert C. **Clean Architecture**: A Craftsman’s Guide to Software Structure and Design. Boston: Prentice Hall, 2017. 432 p.

NURSAID, Muhammad et al. A review on multi-objective traveling salesman problem and its extensions in tourism itinerary planning. **Journal of Computer Science and Information Technology**, v. 8, n. 2, p. 112-124, 2020.

OPENSTREETMAP CONTRIBUTORS. **OpenStreetMap Nominatim Geocoding Engine**. Cambridge: OpenStreetMap Foundation, 2024. Disponível em: <https://nominatim.openstreetmap.org/>. Acesso em: 26 nov. 2026.

VALHALLA TEAM. **Valhalla Open-Source Routing Engine**. São Francisco: Mapzen / Linux Foundation, 2024. Disponível em: <https://github.com/valhalla/valhalla>. Acesso em: 26 nov. 2026.

---

## APÊNDICE A — GUIA DE REPRODUÇÃO EXPERIMENTAL GRATUITA (STEP-BY-STEP)

O projeto Travecto foi projetado para reprodução imediata por avaliadores da banca sem necessidade de configurações de chaves de API pagas ou serviços em nuvem.

### A.1 Requisitos Mínimos de Sistema
- **Node.js**: Versão 20.x ou superior (desenvolvido e testado em v22.10.2 LTS);
- **npm**: Versão 10.x ou superior;
- **Sistema Operacional**: Compatível com Windows 10/11, Linux (Ubuntu/Debian) e macOS;
- **Docker & Docker Compose** *(Opcional)*: Para execução em contêineres isolados.

### A.2 Instruções de Execução Local

1. **Clonagem do Repositório**:
   ```bash
   git clone https://github.com/israeloliveiradev/travectoai.git
   cd travectoai
   ```

2. **Instalação das Dependências (Monorepo)**:
   ```bash
   npm install
   ```

3. **Execução da Bateria de Testes Automatizados**:
   Para atestar as 14 evidências de conformidade arquitetural, execute:
   ```bash
   npm test
   ```
   *Resultado esperado*: `pass 14, fail 0, cancelled 0` com duração total inferior a 3 segundos.

4. **Compilação e Verificação Estática de Tipagem (TypeScript)**:
   ```bash
   npm run build
   ```
   *Resultado esperado*: Compilação de backend e frontend (`vite build`) com zero erros de tipagem.

5. **Inicialização do Sistema Completo em Modo de Desenvolvimento**:
   ```bash
   npm run dev
   ```
   - **Backend & Orquestrador LangGraph**: Ativo em `http://localhost:3002`;
   - **Frontend Interativo (Vite)**: Disponível em `http://localhost:5173`;
   - **Health Check da Arquitetura**: `http://localhost:3002/api/health`.

### A.3 Roteiro de Demonstração para Avaliação da Banca
1. Abra `http://localhost:5173` e visualize a prévia real na página inicial;
2. Acesse `/app/nova` para testar o planejamento autônomo (digite "Nova York", "Tóquio" ou "Barcelona", selecione datas e clique em "Gerar Roteiro");
3. Na página de visualização do roteiro gerado (`/app/viagens/:tripId`), pressione `Ctrl + K` (ou `Cmd + K` no Mac) para abrir o **Inspetor Técnico Dev / MCP** e auditar os nós de execução do LangGraph, chamadas MCP e citações documentais em tempo de execução.
