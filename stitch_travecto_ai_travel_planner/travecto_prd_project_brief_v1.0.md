# Product Requirements Document (PRD) & Project Brief: Travecto

**Produto:** Travecto  
**Versão:** 1.0.0 (MVP & Core Architecture)  
**Status:** Aprovado / Em Implementação  
**Autor:** Equipe de Produto & Design System (Travecto Mobility Intelligence)  
**Público-alvo:** Viajantes independentes, nômades digitais, planejadores meticulosos e entusiastas de mobilidade urbana.

---

## 1. Visão Executiva & Contexto do Produto

### 1.1 Resumo Executivo
O **Travecto** é uma plataforma inteligente e autônoma de planejamento de viagens personalizadas centrada em **rotas reais, trânsito ao vivo e inteligência territorial**. Diferente de geradores genéricos de itinerários baseados puramente em LLMs textuais (que frequentemente sugerem rotas geograficamente ilógicas e tempos irrealistas), o Travecto combina **modelos RAG multi-agente** com **feeds GTFS em tempo real, APIs de trânsito urbano e otimizadores multimodais (TSP - Traveling Salesperson Problem)**.

### 1.2 Declaração do Problema
1. **Itinerários Alucinados:** Plataformas convencionais de IA sugerem 5 atrações em pontas opostas de metrópoles como Tóquio ou Paris no mesmo turno, ignorando baldeações, topografia e tempo de deslocamento real.
2. **Fricção de Multimodalidade:** O viajante precisa alternar constantemente entre Google Maps, Citymapper, Uber, sites oficiais de metrô, planilhas de gastos e cadernos de anotações.
3. **Falta de Transparência Orçamentária e Operacional:** Dificuldade em prever gastos diários de transporte local, passes válidos (ex: JR Pass, Suica, Navigo) e tempos de espera entre atrações.

### 1.3 Proposta de Valor
- **Rotas Reais com Precisão de Minutos:** Cada deslocamento calcula a linha de metrô oficial, número da plataforma, sentido, headway e alternativas de caminhada ou transporte por aplicativo.
- **Eficiência Territorial Máxima:** Agrupamento geográfico por distritos/bairros contíguos reduzindo tempo de trânsito em até 64%.
- **Orquestração Transparente:** Inspetor técnico (Modo Dev / MCP) que exibe latências, nós de agentes em execução e payloads de dados ao vivo.

---

## 2. Objetivos de Negócio & Métricas de Sucesso (KPIs)

| Métrica | Meta (MVP / V1) | Racional |
| :--- | :--- | :--- |
| **Precisão de Conexões** | > 99,4% de conexões viáveis | Validado por sincronização com feeds GTFS oficiais. |
| **Tempo Médio de Geração** | < 8 segundos para 7 dias | Pipeline assíncrono com streaming de tokens para feedback contínuo. |
| **Adesão ao Roteiro Gerado** | > 75% dos POIs mantidos | Mede a relevância da recomendação e ausência de atritos geográficos. |
| **Economia de Deslocamento** | Média de €15 / ¥2.500 economizados/dia | Seleção inteligente do melhor modal de transporte vs. táxi desnecessário. |

---

## 3. Personas & Jornadas do Usuário

### Persona 1: Sofia Mendes (31 anos, Designer de Produto / Viajante Solo)
- **Perfil:** Viaja para explorar arquitetura, cafés especiais e gastronomia autêntica. Preza por eficiência, design refinado e imersão cultural sem correria.
- **Dores:** Não quer perder tempo em baldeações confusas nem entrar em filas desnecessárias; odeia interfaces poluídas ou lentas.
- **Necessidades no Travecto:** Timeline limpa, rotas cênicas a pé sincronizadas com metrô, dicas locais curadas e cálculo de passe de metrô mais vantajoso.

### Persona 2: Lucas & Camila (Casal em Primeira Viagem ao Japão)
- **Perfil:** Planejam uma viagem de 14 dias entre Tóquio e Quioto com orçamento moderado.
- **Dores:** Insegurança com a complexidade do trânsito de Tóquio (múltiplas operadoras: JR East, Tokyo Metro, Toei Subway), regras de IC Card e conversão de ienes para reais.
- **Necessidades no Travecto:** Orientação passo a passo de qual plataforma embarcar, qual saída usar (ex: Hachiko Exit em Shibuya) e conversão automática de custos diários.

---

## 4. Requisitos Funcionais do Sistema (FR)

### FR-01: Landing Page & Conversão
- **FR-01.1:** Hero section de alto impacto com apresentação da proposta de valor, CTA duplo (*Planejar Minha Viagem* e *Ver Demonstração ao Vivo*).
- **FR-01.2:** Prévia interativa do produto simulando um roteiro ao vivo em execução sincronizado com mini-mapa vetorial.
- **FR-01.3:** Comparativo Multimodal de Deslocamento em tempo real (Metrô vs. Carro por App vs. Caminhada Cênica com tempos, custos e emissão de CO₂).
- **FR-01.4:** Grid de metrópoles de alta conectividade com índices WalkScore, custo diário estimado e clima sazonal.

### FR-02: Dashboard de Viagens ("Minhas Viagens")
- **FR-02.1:** Cartões de resumo métrico: Viagens Ativas, Duração Acumulada, Mobilidade a Pé estimada e Eficiência GTFS.
- **FR-02.2:** Grade de roteiros salvos com tags dinâmicas de contagem regressiva (*Em 18 dias*), passes mapeados (ex: Suica, Navigo Easy), dias, paradas, restaurantes e orçamento consumido.
- **FR-02.3:** Ações rápidas por cartão: Abrir Roteiro, Duplicar Roteiro, Compartilhar Link Público e Excluir.
- **FR-02.4:** Carrossel de destinos recomendados por custo-benefício em transporte urbano com acionador de criação em 1 clique (*1-Click Itinerary*).

### FR-03: Formulário de Configuração & Orquestrador de IA
- **FR-03.1 (Split View):** Formulário à esquerda com inputs de destino (autocomplete com tags de cidades globais), janela de datas, stepper de duração, orçamento com alternador de moedas (BRL, USD, EUR, JPY), stepper de viajantes e tags multisseleção de interesses.
- **FR-03.2 (Políticas de Mobilidade):** Checkboxes de regras de transporte inteligente (priorizar malha de trilhos, caminhar até 15 min, autorizar carro de aplicativo para trechos > 20 min).
- **FR-03.3 (Visualizador de Agentes):** Indicador visual de progresso com latências individuais (Ingestão GTFS, RAG Vector Search em 4.200 avaliações, Otimizador TSP de grafos e Câmbio ao Vivo).
- **FR-03.4 (Mapa Espacial):** Painel interativo mapeando a distribuição de distritos selecionados, linhas ativas detectadas e cálculo de eficiência de carbono.

### FR-04: Workspace de Roteiro & Cartografia (Tela Principal)
- **FR-04.1 (Split-Screen 55/45):** 55% da largura dedicada à timeline cronológica do dia e 45% dedicada à visualização cartográfica interativa e sincronizada.
- **FR-04.2 (Header de Contexto):** Clima local da estação com recomendação de vestuário, barra de consumo do orçamento planejado vs. real, número de viajantes e cotação de câmbio diária.
- **FR-04.3 (Navegação Temporal):** Abas sticky de seleção de dias com status de dia ativo e botão de acesso à *Visão Geral da Viagem*.
- **FR-04.4 (Cards de Paradas / POIs):**
  - Horários de início e término com numerais tabulares.
  - Imagem do local com créditos fotográficos e curadoria de arquitetura.
  - Categoria do local com indicador de gratuidade ou custo por pessoa.
  - Prato imperdível (*Must Try*) para locais gastronômicos com precificação específica.
  - Box de *Dica Local do Travecto* (horários para evitar filas, instruções de pagamento ou bilhetagem).
- **FR-04.5 (Cards de Deslocamento Entre Paradas):**
  - Seletor de modais: Transporte Público (Recomendado), Carro por App e Caminhada a Pé.
  - Badges oficiais de cor e código da linha (ex: Yamanote Line JY em verde `#80C241`).
  - Plataforma exata de embarque e desembarque, tempo de viagem, headway médio e método de pagamento aceito.
- **FR-04.6 (Cartografia Sincronizada):**
  - Pinos georreferenciados e numerados coincidentes com a timeline.
  - Traçado vetorial das rotas reais de metrô e caminhadas cênicas.
  - Card flutuante da parada atual com acesso rápido aos detalhes.
- **FR-04.7 (Inspetor Técnico / Modo Dev & MCP):**
  - Drawer deslizante ativado por atalho (`Cmd+K` / `Ctrl+K`) ou botão dedicado no header.
  - Exibição de chamadas de ferramentas MCP, payloads JSON, latências em milissegundos e nós de execução RAG.

---

## 5. Requisitos Não Funcionais (NFR)

1. **Desempenho & Latência:** 
   - First Contentful Paint (FCP) < 1,2s em conexões de alta velocidade.
   - Interações no mapa e alternância de abas de dias com resposta imediata (< 60ms).
2. **Acessibilidade (a11y):** 
   - Conformidade com padrões WCAG 2.1 nível AA para contrastes de cores de texto e badges de linhas de trânsito.
   - Navegação por teclado completa no formulário e timeline.
3. **Design System & Consistência:**
   - Baseado no tema *Travecto Minimal Precision* (`Plus Jakarta Sans`, raios de curvatura de 8px e 16px, elevações sutis e numerais tabulares `font-variant-numeric: tabular-nums`).
   - Suporte nativo a paleta Clara e Escura mantendo fidelidade cromática aos sistemas metroviários globais.

---

## 6. Arquitetura Técnica & Integrações

```
                     ┌────────────────────────────────────────┐
                     │          Travecto Web Client           │
                     │  (Next.js / Tailwind CSS / Canvas Map) │
                     └───────────────────┬────────────────────┘
                                         │
                                         ▼
                     ┌────────────────────────────────────────┐
                     │       Orquestrador Multi-Agentes       │
                     │   (LangGraph / FastMCP / Node Engine)  │
                     └───────┬────────────────────────┬───────┘
                             │                        │
         ┌───────────────────┴───────┐        ┌───────┴───────────────────┐
         ▼                           ▼        ▼                           ▼
┌──────────────────┐    ┌─────────────────┐ ┌───────────────────┐   ┌─────────────────┐
│  Feeds GTFS / RT │    │ Vector DB (RAG) │ │ Open-Meteo &      │   │ Otimizador TSP  │
│ APIs de Trânsito │    │ 4.200+ Reviews  │ │ Câmbio (Fixer/ECB)│   │ Grafos Urbanos  │
└──────────────────┘    └─────────────────┘ └───────────────────┘   └─────────────────┘
```

1. **Transit & Routing Engine:** Feeds GTFS (General Transit Feed Specification) estáticos e GTFS-RT (tempo real) para horários, atrasos e plataformas.
2. **RAG Vector Search:** Banco vetorial contendo curadoria hiperlocal de pontos de interesse, regras de etiqueta, dicas de acesso e avaliações gastronômicas.
3. **MCP Toolsets:** Servidores de Model Context Protocol para consulta de câmbio bancário em tempo real e previsão meteorológica horária.

---

## 7. Roadmap de Releases

- **Fase 1 (MVP - Concluída):**
  - Design System completo (*Travecto Minimal Precision*).
  - Landing Page promocional com comparador de modais.
  - Dashboard de Minhas Viagens com estatísticas acumuladas.
  - Formulário com split de mapa e simulação do orquestrador de IA.
  - Workspace principal do roteiro com split timeline / mapa, passes e inspetor dev.
- **Fase 2 (Próximos Passos):**
  - Modo Colaborativo multiusuário em tempo real (edição compartilhada por link).
  - Exportação offline em PDF executivo e sincronização com Apple Wallet / Google Wallet.
  - Alertas push em tempo real de paralisação de linhas de metrô no app móvel complementar.
