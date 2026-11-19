# Product

<!-- impeccable:product-schema 1 -->

> Registro inferido dos briefings de refatoração (não houve entrevista). Revise e confirme.

## Platform

web

## Users

Viajantes brasileiros planejando uma viagem de alguns dias, em uma ou mais cidades, que querem saber o que fazer, em que ordem, onde comer e exatamente como ir de um lugar ao outro. Público secundário: a banca acadêmica que avalia a arquitetura (LangGraph, RAG, MCP).

## Product Purpose

Gerar um roteiro dia a dia com horários, almoço e jantar, custos estimados, localização real no mapa e o caminho passo a passo entre cada parada.

## Positioning

O roteiro trata o deslocamento como parte do plano: cada trecho mostra onde embarcar, a linha com sua cor oficial e o sentido, quantas paradas, onde descer, tempo, tarifa e como pagar, ao lado da alternativa de carro por app e de caminhada.

## Capabilities and Constraints

- SaaS de demonstração: landing, entrar ou criar conta, Minhas viagens, Nova viagem, página da viagem e Conta. Não há servidor de contas; sessão e viagens ficam no `localStorage`, por usuário. Plano único "Beta gratuito", sem preços inventados.
- Catálogo curado: Austin, San Antonio, Tóquio, Paris, Rio de Janeiro e Roma, com restaurantes reais para almoço e jantar, rotas pelas ruas e fotos da Wikipedia. Trechos de ônibus ou metrô existem hoje em Austin, Tóquio e Paris.
- Outros destinos usam gazetteer offline ou OpenStreetMap, recebem atividades genéricas marcadas como "local aproximado" e trajetos estimados em linha reta.
- Tempos de espera e embarque são estimados pela frequência das linhas; tarifas e preços de carro por app são estimativas, não dados em tempo real.
- Clima e câmbio vêm de ferramentas MCP simuladas no próprio backend.
- A tecnologia (nós do grafo, logs SSE, RAG, MCP) fica restrita ao inspetor técnico.

## Product Principles

1. A tela principal fala de viagem, nunca de infraestrutura.
2. Toda parada tem um lugar no mapa e um jeito de chegar, passo a passo.
3. Estimativas são apresentadas como estimativas (~, "local aproximado", "horário estimado pela frequência da linha").
4. Nada inventado: fotos com crédito, plano gratuito declarado e limites explícitos.
5. A banca encontra a arquitetura em um clique ou atalho, sem poluir o produto.
