# TRAVECTO — GUIA COMPLETO DE DEFESA E APRESENTAÇÃO PARA A BANCA EXAMINADORA

> **Projeto**: Travecto — Assistente Inteligente de Mobilidade e Roteirização Urbana Multiagente  
> **Curso**: Pós-Graduação em Inteligência Artificial  
> **Disciplina**: Construção De Assistentes Virtuais Inteligentes  
> **Docente Responsável / Orientador**: Prof. Me./Dr. Alexandre Moraes de Souza Lima  
> **Integrantes da Equipe**:
> - Mateus Oliveira
> - Israel Oliveira
> - Marcus Vinicius de Lima
> - Almir Carlos de Araujo  
> **Tempo Total de Apresentação**: 25 minutos cronometrados  
> **Ambiente Local Ativo**: Backend (`http://localhost:3002`) | Frontend (`http://localhost:5173`) | Health (`http://localhost:3002/api/health`)  
> **Artigo Acadêmico em PDF**: [docs/artigo-travecto-abnt.pdf](../artigo-travecto-abnt.pdf) (Normas ABNT NBR 14724/6022/6023)

---

## 1. Mapeamento Direto dos Critérios da Banca (100% da Avaliação)

A apresentação do projeto foi estruturada para pontuar na nota máxima em cada um dos quatro critérios estabelecidos pela coordenação:

| Critério | Peso | O que a Banca Avalia | Evidência Demonstrada no Travecto |
| :--- | :---: | :--- | :--- |
| **Técnica** | **30%** | Coerência da arquitetura, do estado, das ferramentas e do fluxo de decisão; justificativa das escolhas e critérios de parada. | - **Clean Architecture** em 4 camadas concêntricas (Domínio, Aplicação, Infraestrutura, Apresentação);<br>- **LangGraph StateGraph** com estado compartilhado imutável (`TravectoGraphState`) e reducers;<br>- Grafo com 4 nós cíclicos com critérios de parada determinísticos (`START` $\to$ 4 nós $\to$ `END`);<br>- Latência de execução nó a nó auditável via SSE (~23,2 ms). |
| **Funcionalidade** | **30%** | Execução demonstrada do caso principal e de um cenário de falha; resultados coerentes com o objetivo e tratamento de erros e limites. | - **Caso Principal**: Roteiro real de 4 dias em Tóquio (e Nova York dinâmico) com metrô oficial, tarifas reais, paradas ordenadas e mapa Leaflet sincronizado;<br>- **Cenário de Falha / Estresse**: Roteiro extremo (*Break-UI*) com dados adversariais, coordenadas fora do globo e orçamentos negativos, tratados com padrão *Result* e contratos Zod sem falha catastrófica. |
| **Integrações** | **10%** | Evidências de recuperação de documentos no RAG e de chamada real a ferramenta do servidor MCP, com entradas e resultados identificáveis. | - **RAG Vetorial**: Busca semântica (TF-IDF + Similaridade de Cosseno) em fragmentos de guias em Markdown, com pontuação numérica e selo "Dica Local";<br>- **Model Context Protocol (MCP)**: Servidor MCP local executando concorrentemente `weather_forecast_tool` e `currency_exchange_tool`, com entradas e saídas JSON-RPC explícitas. |
| **Apresentação** | **30%** | Clareza da exposição, organização da demonstração e uso dos 25 minutos; respostas fundamentadas às perguntas da banca. | - Divisão cronometrada dos 25 minutos em 5 blocos de 4 a 6 minutos;<br>- Cada um dos 4 integrantes possui papel e script definidos;<br>- "Arsenal Anti-Banca" com respostas prontas para as 15 perguntas mais desafiadoras. |

---

## 2. Roteiro Cronometrado da Apresentação (25 Minutos)

```
[00:00 - 05:00] BLOCO 1: Abertura, Motivação e Clean Architecture (Israel Oliveira)
[05:00 - 11:00] BLOCO 2: Demonstração ao Vivo do Caso Principal (Mateus Oliveira)
[11:00 - 16:00] BLOCO 3: Cenário de Falha, Validação e Resiliência (Marcus Vinicius)
[16:00 - 20:00] BLOCO 4: Auditoria Técnica: RAG Vetorial e Chamadas MCP (Almir Carlos)
[20:00 - 25:00] BLOCO 5: Considerações Finais e Q&A com os Avaliadores (Toda a Equipe)
```

---

### BLOCO 1 (00:00 - 05:00) — Abertura, Motivação e Arquitetura Limpa
**Orador**: Israel Oliveira  
**Objetivo**: Contextualizar a dor real do planejamento de viagens, demonstrar as falhas de abordagens ingênuas com LLMs e apresentar o design em 4 camadas do Travecto.

#### Roteiro de Fala:
> *"Boa noite, professor Alexandre e banca avaliadora. O planejamento de uma viagem urbana personalizada é um problema combinatório clássico: o Problema do Caixeiro Viajante com janelas de tempo, múltiplos modais e restrições financeiras.*
>
> *Hoje, a maioria das soluções tenta resolver isso com prompts simples para LLMs comerciais. O resultado todos conhecemos: alucinação geográfica (visitar templos a 30 km de distância em 15 minutos), descompasso financeiro com moedas locais e dependência de APIs caras.*
>
> *Para superar essas deficiências, desenvolvemos o **Travecto**, fundado em três pilares: **Clean Architecture**, máquinas de estado com **LangGraph** e ferramentas abertas via **Model Context Protocol (MCP)**, tudo operando com custo zero e alta reproducibilidade."*

#### Evidência Visual 1: Tela Inicial e Proposta de Valor
![Página Inicial do Travecto](img/01_landing_page.png)

#### O que destacar na tela:
1. **Identidade Visual e Experiência**: Vetor de marca nativo, prévia real de 1 dia de viagem sem necessidade de cadastro inicial;
2. **Camadas Arquiteturais no Código**:
   - `packages/backend/src/domain/`: Regras de negócio puras (entidades `Itinerary`, `DayPlan`, `Stop`, e *Value Objects* `GeoCoordinates`, `Budget`, `TransitLeg`);
   - `packages/backend/src/application/`: Casos de uso (`GenerateItineraryUseCase`) e esquemas de contrato Zod;
   - `packages/backend/src/infrastructure/`: LangGraph orchestrator, Vector Engine RAG, MCP Server e geocodificação offline;
   - `packages/backend/src/presentation/`: Controladores Express e rotas de Server-Sent Events (SSE).

---

### BLOCO 2 (05:00 - 11:00) — Demonstração do Caso Principal
**Orador**: Mateus Oliveira  
**Objetivo**: Demonstrar o fluxo de ponta a ponta: dashboard, criação de roteiro dinâmico, seleção de datas e a visualização do itinerário com rotas de transporte público e mapa.

#### Roteiro de Fala:
> *"Vou demonstrar agora o caso de uso principal do sistema. No nosso Dashboard, temos gerenciamento completo (CRUD) de roteiros com persistência local. Na tela de Nova Viagem, o usuário pode digitar qualquer cidade global — por exemplo, Nova York ou Tóquio — e selecionar o intervalo no calendário. A duração é computada de forma bidirecional.*
>
> *Ao clicar em 'Gerar Roteiro', o backend dispara a orquestração do LangGraph. Em apenas 23 milissegundos, recebemos o roteiro estruturado com validação Zod."*

#### Evidências Visuais 2, 3 e 4: Fluxo Principal
````carousel
![Dashboard com CRUD Completo de Viagens](img/02_dashboard_crud.png)
<!-- slide -->
![Formulário de Nova Viagem com Seletor de Datas](img/03_nova_viagem_form.png)
<!-- slide -->
![Workspace do Roteiro com Mapa Interativo Leaflet](img/04_caso_principal_roteiro_mapa.png)
````

#### O que demonstrar ao vivo:
1. **No Dashboard (`/app`)**: Exibir as ações de editar título, duplicar viagem e excluir com diálogo de confirmação seguro;
2. **Na Nova Viagem (`/app/nova`)**: Selecionar datas reais e observar o cálculo imediato de noites e dias úteis;
3. **No Workspace (`/app/viagens/tokyo-4days`)**:
   - **Metrô Real**: Linha Ginza (G) na cor laranja oficial, tempo de espera de 2 min, trajeto de 10 min (5 estações) e tarifa de ¥ 180 com indicação de cartão IC Suica contactless;
   - **Alternância de Modais**: Clicar nos botões de transporte público, carro por app e caminhada a pé com cálculo de calorias;
   - **Mapa Leaflet**: Zoom e destaque na rota sem sobreposição de z-index com os modais da interface.

---

### BLOCO 3 (11:00 - 16:00) — Cenário de Falha, Resiliência e Hardening
**Orador**: Marcus Vinicius de Lima  
**Objetivo**: Comprovar a robustez do software em cenários adversariais e demonstrar como erros e limites de dados são tratados na arquitetura.

#### Roteiro de Fala:
> *"Um dos critérios mais rigorosos da banca é a demonstração de um cenário de falha e o tratamento dos limites do sistema. A maioria dos assistentes virtuais sofre colapso quando recebe textos anômalos, valores negativos ou coordenadas corrompidas.*
>
> *No Travecto, implementamos uma estratégia dupla de resiliência: na camada de Domínio, usamos o padrão Result e Value Objects imutáveis; na camada de Apresentação, aplicamos a disciplina Break-UI, submetendo a interface a dados extremos."*

#### Evidência Visual 5: Cenário de Falha e Testes Adversariais
![Cenário de Estresse e Hardening de Interface](img/05_cenario_falha_break_ui.png)

#### O que explicar tecnicamente:
1. **Validação de Coordenadas (`GeoCoordinates`)**: O objeto rejeita latitudes fora de $[-90, 90]$ e longitudes fora de $[-180, 180]$ em tempo de compilação/instanciação, impedindo cálculos de distância absurdos;
2. **Validação de Orçamento (`Budget`)**: O sistema não permite valores monetários negativos nem códigos de moeda inexistentes;
3. **Resiliência a Textos Extremos**: Títulos longos sem quebra de espaço, caracteres especiais e emojis não quebram o layout flexível (CSS com `break-words`, `min-w-0` e truncamento elíptico);
4. **Degradação Graciosa**: Se a geocodificação online falhar, o atlas de destinos em memória assume a resolução das coordenadas sem interromper o usuário.

---

### BLOCO 4 (16:00 - 20:00) — Auditoria Técnica: RAG Vetorial e Servidor MCP
**Orador**: Almir Carlos de Araujo  
**Objetivo**: Abrir o Inspetor Técnico Dev (Ctrl + K) e evidenciar ao vivo as integrações reais de recuperação de documentos no RAG e as chamadas ao servidor MCP.

#### Roteiro de Fala:
> *"Para atestar a transparência do nosso assistente, integramos um Inspetor Técnico diretamente na aplicação, acionado pelo atalho Ctrl + K. Por meio dele, os avaliadores podem auditar cada nó do grafo, a busca vetorial no RAG e a execução do servidor MCP em tempo real."*

#### Evidências Visuais 6, 7 e 8: Auditoria do Inspetor Técnico
````carousel
![Aba Execução: Latência dos 4 Nós do LangGraph](img/06_inspector_execucao.png)
<!-- slide -->
![Aba RAG: Busca Semântica Vetorial, Citações e Atualização Dinâmica](img/10_inspector_rag_novo.png)
<!-- slide -->
![Aba MCP: Padrão Anthropic, Previsão Climática e Câmbio JSON-RPC](img/11_inspector_mcp_novo.png)
<!-- slide -->
![Aba Arquitetura: Clean Architecture e Contratos Zod](img/09_inspector_arquitetura.png)
````

#### O que detalhar na auditoria:
1. **Aba Execução (LangGraph StateGraph)**:
   - Exibir a tabela de latências: `collect_preferences` (1,8 ms) $\to$ `retrieve_context` (3,4 ms) $\to$ `call_mcp_tools` (11,2 ms) $\to$ `synthesize_itinerary` (6,8 ms) $\to$ **Ciclo completo em ~23,2 ms**;
2. **Aba RAG (Travecto Vector Engine)**:
   - **Onde estão os arquivos**: `packages/backend/src/infrastructure/rag/default-travel-guides.ts` e `travecto-vector-engine.ts`;
   - **Como demonstrar**: Clicar no atalho de 1 clique `[🚅 Tóquio: Bagagem Shinkansen]`;
   - **Explicar a matemática**: Fatiamento recursivo em 37 chunks (600 caracteres, 120 de overlap) e cálculo da Similaridade de Cosseno:
     $$\text{Sim}(\vec{q}, \vec{d}) = \frac{\sum_{i=1}^n q_i d_i}{\sqrt{\sum_{i=1}^n q_i^2}\sqrt{\sum_{i=1}^n d_i^2}}$$
   - **Exibir o selo gerado**: Mostrar como o fragmento recuperado alimenta a parada do roteiro com o selo dourado **"Dica Local"**;
   - **Demonstrar atualização ao vivo**: Clicar no botão `[⚡ + Florianópolis ao vivo]` para provar que a base é dinâmica — a banca verá os guias subirem de 6 para 7 e os chunks de 37 para 40 em tempo real!
3. **Aba MCP (Model Context Protocol — Padrão Anthropic)**:
   - **Onde estão os arquivos**: `packages/backend/src/infrastructure/mcp/mcp-server.ts`, `weather-forecast.tool.ts` e `currency-exchange.tool.ts`;
   - **Por que usamos**: LLMs alucinam taxas de câmbio e não possuem dados climáticos sazonais precisos. O MCP delega essas tarefas para ferramentas determinísticas;
   - **Como demonstrar**: Clicar no atalho `[💴 Câmbio R$ 10.000 → Ienes (JPY)]` ou `[🇯🇵 Clima em Tóquio (Outono)]`;
   - **Exibir o resultado**: Mostrar o card visual formatado para o usuário e abrir a opção *"Ver payload JSON-RPC oficial"* para provar conformidade com a especificação da Anthropic.

---

### BLOCO 5 (20:00 - 25:00) — Encerramento e Suíte de Testes
**Oradores**: Todos os integrantes  
**Objetivo**: Executar a suíte de 14 testes automatizados no terminal e responder fundamentadamente às perguntas da banca.

```bash
npm test
```
*Saída esperada*:
```
✔ Domain - Value Objects & Entity Validation (2.09ms)
✔ Domain - Result Pattern & Type Guards (0.16ms)
✔ Domain - GeoCoordinates measures real distances and rejects invalid points (0.24ms)
✔ Domain - TransitLeg requires details for the recommended mode and valid times (0.29ms)
✔ Infrastructure - Destination atlas resolves multi-city trips offline (2.79ms)
✔ Infrastructure - Mobility planner uses precomputed street routes, stops and lines (1.06ms)
✔ Infrastructure - Precomputed routes keep directions, stops and walking steps readable (1.08ms)
✔ Application - Curated catalog lists destinations with article photos and transit counts (1.27ms)
✔ Infrastructure - Vector engine keeps guide bullets intact and finds them (1.18ms)
✔ Infrastructure - Guide tip extractor turns a matching bullet into a local tip (0.75ms)
✔ Infrastructure - MCP Tools Execution (12.25ms)
✔ Infrastructure - LangGraph pipeline returns a georeferenced itinerary that satisfies ItinerarySchema (48.14ms)
✔ Infrastructure - Austin & San Antonio trip splits days and uses CapMetro and guide tips (25.02ms)
✔ Infrastructure - Worst case data hardening (break-ui) (8.31ms)
ℹ tests 14 | pass 14 | fail 0 | cancelled 0 | duration_ms 1486.37
```

---

## 3. "Arsenal Anti-Banca" — As 15 Perguntas Mais Difíceis & Respostas Fundamentadas

### Q1: Por que vocês usaram TF-IDF e Similaridade de Cosseno no RAG em vez de embeddings de redes neurais (ex.: OpenAI text-embedding-3-small)?
> **Resposta (Técnica)**:
> *"Adotamos o modelo clássico TF-IDF por três justificativas fundamentadas de engenharia de software:  
> 1. **Custo Zero e Independência Operacional**: Modelos de nuvem exigem chaves de API pagas e cartão de crédito, o que inviabilizaria a reprodução acadêmica gratuita exigida pela banca;  
> 2. **Latência de Execução**: Enquanto uma chamada à API de embeddings em nuvem adiciona entre 150 ms e 400 ms de latência de rede, nosso motor em memória executa a tokenização, o vocabulário e a Similaridade de Cosseno em apenas **1,18 milissegundo**;  
> 3. **Determinismo**: Vetores TF-IDF são 100% determinísticos e auditáveis termo a termo. Para um domínio fechado de guias turísticos locais curados, o TF-IDF com Similaridade de Cosseno oferece precisão semântica comparável sem risco de indisponibilidade externa."*

### Q2: Como o LangGraph evita que o agente entre em loop infinito ou alucine indefinidamente?
> **Resposta (Técnica)**:
> *"O LangGraph formaliza o agente como uma máquina de estados finita e dirigida ($G = (V, E, S)$). Diferentemente de agentes ReAct puros onde o LLM decide livremente quando parar, nosso grafo possui **critérios de parada estritos**:  
> 1. Cada nó é uma função de transição que atualiza o canal de estado compartilhado imutável (`TravectoGraphState`);  
> 2. As arestas direcionadas impõem um fluxo determinístico: `collect_preferences` $\to$ `retrieve_context` $\to$ `call_mcp_tools` $\to$ `synthesize_itinerary` $\to$ `END`;  
> 3. O orquestrador possui um limite rígido de recursão (*recursion limit* = 10 iterações), impedindo qualquer possibilidade matemática de ciclo infinito."*

### Q3: Qual a diferença prática entre o Model Context Protocol (MCP) e o tradicional Function Calling da OpenAI?
> **Resposta (Integrações)**:
> *"O Function Calling da OpenAI é uma funcionalidade proprietária acoplada exclusivamente à API da OpenAI. Já o **Model Context Protocol (MCP)**, desenvolvido como padrão aberto pela Anthropic e adotado pela comunidade de código aberto, é um **protocolo cliente-servidor padronizado baseado em JSON-RPC 2.0**.  
> As vantagens reais são:  
> 1. **Desacoplamento**: O servidor de ferramentas roda em processo isolado e expõe recursos via contratos universais;  
> 2. **Interoperabilidade**: As mesmas ferramentas `weather_forecast_tool` e `currency_exchange_tool` do Travecto podem ser consumidas por qualquer LLM ou agente que suporte MCP, sem reescrever uma única linha de código;  
> 3. **Segurança e Validação**: O MCP valida esquemas de entrada e saída com JSON Schema antes que os dados alcancem o modelo."*

### Q4: Como o sistema garante que uma atração turística ou restaurante recomendado realmente existe no mundo real?
> **Resposta (Funcionalidade)**:
> *"Através de uma barreira rigorosa de ancoragem (*grounding*):  
> 1. O nó `retrieve_context` recupera fragmentos de guias locais verificados armazenados em Markdown;  
> 2. O nó `synthesize_itinerary` só atribui o selo de procedência **Dica Local** se houver correspondência vetorial com score de cosseno positivo;  
> 3. As coordenadas geográficas são validadas pelo OpenStreetMap Nominatim e as imagens são obtidas diretamente da Wikipedia com links de licença e atribuição, eliminando estabelecimentos fantasmas."*

### Q5: Se a conexão com a internet cair no meio da demonstração, o Travecto funciona?
> **Resposta (Resiliência)**:
> *"Sim, o sistema foi projetado com capacidade de operação offline. O backend, o orquestrador LangGraph, o motor vetorial RAG com os guias indexados, as rotas pré-calculadas de trânsito em Tóquio e Austin, e toda a suíte de 14 testes funcionam sem qualquer conexão à internet. Apenas a busca de novos destinos desconhecidos no OpenStreetMap requer conexão externa (e conta com cache local em arquivo no diretório `scripts/.cache/`)."*

### Q6: Por que adotar Clean Architecture em um projeto desse porte em vez de um modelo MVC tradicional?
> **Resposta (Técnica)**:
> *"Por causa da taxa de obsolescência das tecnologias de inteligência artificial. No modelo MVC tradicional, os controladores ou models frequentemente ficam acoplados a bibliotecas de terceiros.  
> Na Clean Architecture, nossa camada de **Domínio** possui **zero dependências** de bibliotecas externas (nem mesmo do Express ou do LangGraph). Se amanhã quisermos trocar o framework web, substituir o banco de dados ou trocar a biblioteca de IA, o núcleo que calcula rotas, orçamentos e coordenadas permanece 100% inalterado e testável de forma unitária."*

### Q7: Como vocês tratam o cálculo de distâncias entre duas atrações consecutivas?
> **Resposta (Técnica)**:
> *"Utilizamos duas estratégias complementares:  
> 1. **Distância Geodésica**: O *Value Object* `GeoCoordinates` implementa a fórmula de Haversine, computando o arco da esfera terrestre com raio médio $R = 6.371\text{ km}$:  
> $$d = 2 R \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$  
> 2. **Roteamento Viário Real pelas Ruas**: Para trechos de caminhada e trânsito, decodificamos polylines vetoriais compactadas do OpenStreetMap e do motor Valhalla, exibindo o percurso real nas ruas e estações intermediárias no mapa Leaflet."*

### Q8: Como o sistema lida com diferentes perfis de orçamento (Econômico, Conforto e Luxo)?
> **Resposta (Funcionalidade)**:
> *"O *Value Object* `Budget` valida a moeda via ISO 4217 (BRL, USD, EUR, JPY) e o montante financeiro total. Durante a etapa `collect_preferences`, o agente calcula a cota diária disponível ($C_{dia} = \frac{Orçamento}{Dias}$). Com base nesse valor, o sintetizador filtra recomendações compatíveis com a faixa de gastos, priorizando refeições em mercados locais para perfis econômicos ou restaurantes premiados para perfis de luxo, alertando o usuário se o orçamento for insuficiente para a cidade escolhida."*

### Q9: O que acontece se o usuário submeter um destino com caracteres estranhos, injeção de script ou textos gigantes?
> **Resposta (Resiliência)**:
> *"O sistema possui três barreiras defensivas:  
> 1. **Validação de Entrada com Zod**: Schemas tipados barram campos malformados ou tipos incompatíveis na borda HTTP da aplicação;  
> 2. **Resiliência de Layout (Break-UI)**: Testamos a interface com strings de 2.000 caracteres, emojis complexos e nomes sem espaços. O CSS utiliza containers flexíveis com `overflow-hidden`, `text-ellipsis` e quebras de linha forçadas (`break-words`), impedindo transbordamentos visuais;  
> 3. **Sanitização React**: O React escapa automaticamente qualquer injeção de script (XSS) ao renderizar os componentes."*

### Q10: Por que a latência de geração completa do Travecto é de ~23 ms, enquanto assistentes como ChatGPT levam de 4 a 10 segundos?
> **Resposta (Técnica)**:
> *"Porque adotamos orquestração de sistemas inteligentes com processamento local determinístico. Enquanto um LLM comercial em nuvem precisa gerar centenas de tokens de forma auto-regressiva (um a um através de dezenas de camadas de atenção), o Travecto compila o grafo de estados localmente em Node.js com vetores em memória e ferramentas MCP assíncronas. Os eventos são emitidos via Server-Sent Events (SSE) de maneira quase instantânea, garantindo responsividade de nível industrial."*

### Q11: Como funciona o cálculo de rotas intermodais (metrô, carro por aplicativo e pedestre)?
> **Resposta (Funcionalidade)**:
> *"Cada trecho entre duas atrações (`transitToNext`) é modelado pela entidade `TransitLeg`, que calcula simultaneamente as três alternativas:  
> - **Transporte Público**: Estação de embarque, linha oficial com sua cor identificadora, sentido da via, quantidade de estações e tarifa exata na moeda local;  
> - **Carro por Aplicativo**: Estimativa de tempo com base na velocidade média de tráfego urbano e faixa de custo em moeda local;  
> - **Pedestre**: Distância em metros, tempo de caminhada e estimativa de gasto calórico ($E \approx 0,05 \times dist_{metros}$). O usuário pode alternar instantaneamente entre as opções na timeline e visualizar o trajeto correspondente no mapa."*

### Q12: Como os múltiplos usuários são isolados se não há banco de dados SQL relacional configurado?
> **Resposta (Arquitetura)**:
> *"Utilizamos isolamento por sessão de cliente via `localStorage` com particionamento de chaves (`travecto_dashboard_trips`). Cada perfil de usuário opera em seu próprio sandbox de armazenamento no navegador. Isso elimina a necessidade de infraestrutura pesada de banco de dados para a demonstração da banca, permitindo clonar o repositório e rodar o projeto em qualquer máquina com um único comando `npm run dev`."*

### Q13: De onde vêm as fotografias dos pontos turísticos exibidas no roteiro?
> **Resposta (Funcionalidade)**:
> *"As fotografias provêm da API pública e aberta da Wikimedia Commons / Wikipedia. Cada registro armazena o link canônico da imagem, o autor e a licença de uso (Creative Commons). As imagens são carregadas com atributo `loading='lazy'` e possuem tratamento de fallback automático para placeholders visuais elegantes caso a URL fique indisponível."*

### Q14: Quais testes foram realizados para validar o sistema antes da apresentação?
> **Resposta (Técnica)**:
> *"Criamos uma bateria de 14 testes automatizados executados pelo runner nativo do Node.js (`tsx --test`). Esses testes cobrem:  
> - Validação de entidades e Value Objects do Domínio;  
> - Padrão Result e Type Guards em cenários de erro;  
> - Precisão da fórmula de Haversine em `GeoCoordinates`;  
> - Resolução de itinerários multi-cidades no Atlas de Infraestrutura;  
> - Indexação e busca vetorial com o Vector Engine TF-IDF;  
> - Execução concorrente de ferramentas MCP com esquemas formais;  
> - Conformidade do itinerário gerado com o contrato `ItinerarySchema` do Zod;  
> - Resiliência a dados adversariais (*break-ui*). Todos os 14 testes rodam em menos de 1,5 segundo e passam com 100% de sucesso."*

### Q15: Quais são as principais limitações do Travecto e o que vocês implementariam em uma versão 2.0?
> **Resposta (Discussão e Maturidade Acadêmica)**:
> *"Demonstramos maturidade crítica ao reconhecer três limitações atuais:  
> 1. **Embeddings Locais Neurais**: Na v2.0, planejamos integrar modelos neurais compactos via ONNX/WebAssembly (ex.: *all-MiniLM-L6-v2*) para capturar relações semânticas complexas além do TF-IDF;  
> 2. **Trânsito em Tempo Real**: Atualmente usamos frequências e tabelas horárias; uma evolução natural é consumir feeds abertos GTFS-Realtime para alertar sobre atrasos e acidentes em tempo real;  
> 3. **Reserva e Checkout**: Integrar servidores MCP de companhias aéreas e redes hoteleiras para possibilitar a reserva autônoma direta das passagens e hospedagens selecionadas."*

---

## 4. Checklist Pré-Apresentação (10 Minutos Antes de Entrar na Sala)

- [ ] **1. Backend Ativo**: Verificar se `http://localhost:3002/api/health` retorna `{"status":"healthy"}`;
- [ ] **2. Frontend Ativo**: Abrir `http://localhost:5173/` e confirmar que a página inicial carrega suavemente;
- [ ] **3. Terminal Limpo**: Deixar uma aba do terminal aberta e pronta no diretório raiz para executar `npm test` ao vivo;
- [ ] **4. Inspetor Técnico Testado**: Na página de Tóquio (`/app/viagens/tokyo-4days`), pressionar `Ctrl + K` (ou `Cmd + K`) e confirmar que as abas Execução, RAG e MCP abrem sem erros;
- [ ] **5. Zoom do Navegador**: Configurar o navegador em 100% ou 110% de zoom para garantir legibilidade dos textos no projetor da banca;
- [ ] **6. Ordem dos Integrantes Alinhada**:
  - Israel (Abertura e Arquitetura Limpa)
  - Mateus (Demonstração do Caso Principal e Dashboard)
  - Marcus Vinicius (Cenário de Falha, Resiliência e Hardening)
  - Almir Carlos (Inspetor Técnico, RAG e Servidor MCP)
  - Todos (Encerramento, Testes e Arguição da Banca).

---
*Dossiê preparado para a banca examinadora da disciplina de Construção De Assistentes Virtuais Inteligentes.*  
*Programa de Pós-Graduação em Inteligência Artificial — 2026.*
