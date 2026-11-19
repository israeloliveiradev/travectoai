# Travecto — Design System

Planejador de viagens editorial e tátil. A IA (LangGraph, RAG, MCP) fica nos bastidores; a interface é um roteiro e um mapa.

## Superfície

- Páginas públicas (`/`, `/entrar`): coluna editorial alinhada à esquerda, largura máxima de 72 rem, cabeçalho translúcido fixo. A landing usa componentes reais do produto como imagem (prévia com mapa e um trecho passo a passo), nunca mockups.
- App logado: cabeçalho de 56 px com navegação, "Nova viagem", tema e menu do usuário. Na viagem e em Nova viagem, workspace em 100% da altura: roteiro à esquerda (55%), mapa à direita (45%). Abaixo de 1024 px o mapa vira uma tela cheia aberta pelo botão "Mapa".
- Assinatura: o trecho entre duas paradas é uma lista de passos com horário à esquerda e um trilho vertical. O trilho usa a cor oficial da linha (sólida) durante a viagem, pontilhado para caminhada e tracejado para carro por app. O mapa repete a mesma gramática.

## Cor

Estratégia contida: neutros carregam a interface, a cor vem da cidade (linhas de ônibus e metrô).

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `canvas` | `#FAFAFA` | `#0A0A0B` | Fundo |
| `surface` | `#FFFFFF` | `#161618` | Cards, inputs, popups |
| `surface-2` | `#F4F4F5` | `#202023` | Dica, chips, hover |
| `ink` | `#18181B` | `#EDEDEF` | Texto, ação primária, pino, pílula ativa |
| `ink-2` / `ink-3` | `#52525B` / `#71717A` | `#A8A8B0` / `#84848E` | Texto secundário / terciário |
| `accent` | `#2F5BEA` | `#7892FF` | Seleção (pino e card selecionados), foco, caret |
| `hairline` | `rgba(0,0,0,.07)` | `rgba(255,255,255,.08)` | Bordas de 1 px |

Ações são em tinta (`ink`); o azul só indica "onde você está". Texto sobre a cor de uma linha usa preto ou branco conforme a luminância (`readableTextOn`).

## Tipografia

Plus Jakarta Sans para tudo; JetBrains Mono apenas no inspetor técnico (nomes de nós, logs). Horários, preços, distâncias e câmbio usam `.tabular`. Escala fixa em rem: 11 / 12 / 13 / 14 / 15 / 17 / 20 / 24 / 30 px, com tracking negativo a partir de 17 px.

## Forma e profundidade

- Raios: cards 14 px, controles 10 px, pílulas e chips totalmente arredondados.
- Cards: borda hairline + sombra em camadas curta (`shadow-card`); no hover (apenas ponteiro fino) sobem 1 px e ganham `shadow-card-hover`.
- Barras flutuantes (pílulas de dias fixas, chips do mapa) usam material translúcido com blur e sombra só quando o conteúdo passa por baixo.

## Movimento

- Curvas: `out-strong` `cubic-bezier(0.23,1,0.32,1)`, `drawer` `cubic-bezier(0.32,0.72,0,1)`.
- Pressão: `scale(0.97)` em 160 ms em todo controle (`.pressable`).
- Troca de dia: entrada de 220 ms (opacidade + 6 px). Mapa: `flyToBounds` de 0,75 s; com movimento reduzido, `fitBounds` sem animação.
- Inspetor: gaveta da esquerda (mesmo lado do gatilho), 300 ms para abrir e 200 ms para fechar; aberto por Ctrl/⌘+K, abre sem animação.
- Progresso de geração só aparece se o grafo demorar mais de 250 ms; os esqueletos têm a forma dos cards finais.
- `prefers-reduced-motion` remove deslocamentos e mantém trocas de opacidade e cor.

## Mapa

- Tiles: Stadia "Alidade Smooth" / "Alidade Smooth Dark" por padrão; CARTO Positron / Dark Matter quando `VITE_CARTO_API_KEY` está definido. O fundo do contêiner usa a cor do oceano dos tiles (`--map-ocean`) para a vista do mundo não mostrar faixas.
- Rotas: geometria real pelas ruas e pelo percurso da linha. Transporte público em 5 px na cor da linha com contorno da cor do fundo; carro tracejado; caminhada pontilhada. O trecho selecionado engrossa e os demais ficam com 20% de opacidade.
- Pinos: visitas em círculo de 28 px, refeições em quadrado arredondado, ambos em tinta com numeral tabular; hover 1,12×, seleção 1,18× em `accent`. Paradas de embarque e desembarque são anéis de 14 px na cor da linha, abaixo dos pinos.
- Visão geral: as rotas de todos os dias em traço fino, pontos por parada e um rótulo por cidade ("Tóquio · Dias 1–4") que abre o primeiro dia.

## Fotos

Imagem principal do artigo da Wikipedia escolhido para cada lugar, com o crédito sobre a foto no app e em uma única linha no rodapé da landing. Refeições não têm foto. Se a imagem falhar, o card segue sem ela.

## Componentes

`Button` (primary/secondary/ghost/danger), `IconButton`, `SegmentedControl`, `Field` + `TextInput`, `Stepper`, `Pill`, `TravectoMark`, `PublicHeader`, `ProductPreview`, `StopCard`, `LegDetails` (com `TransitSteps` e `LineBadge`), `DayTimeline`, `DayTabs`, `TripHeader`, `TripOverview`, `TripMap`, `TechInspector`.
