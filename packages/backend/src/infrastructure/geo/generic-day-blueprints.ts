import { PriceCategory } from './local-price-levels.js';

export interface GenericPlaceBlueprint {
  readonly title: (city: string) => string;
  readonly description: (city: string) => string;
  readonly location: string;
  readonly category: string;
  readonly priceCategory: PriceCategory;
  readonly durationMinutes: number;
  readonly bearingDegrees: number;
  readonly distanceFromCenterKm: number;
  readonly localTip: string;
}

export interface GenericDayBlueprint {
  readonly theme: (city: string) => string;
  readonly morning: GenericPlaceBlueprint;
  readonly afternoon: GenericPlaceBlueprint;
  readonly evening: GenericPlaceBlueprint;
}

export const GENERIC_DAY_BLUEPRINTS: readonly GenericDayBlueprint[] = [
  {
    theme: (city) => `Primeiro contato com ${city}`,
    morning: {
      title: () => 'Caminhada pelo centro histórico',
      description: (city) => `Praças, monumentos e as ruas mais antigas de ${city}, com tempo para um café local.`,
      location: 'Centro histórico',
      category: 'Cultura e patrimônio',
      priceCategory: 'free',
      durationMinutes: 120,
      bearingDegrees: 20,
      distanceFromCenterKm: 0.2,
      localTip: 'Comece cedo para aproveitar a luz da manhã e as ruas ainda vazias.',
    },
    afternoon: {
      title: (city) => `Museu de arte e história de ${city}`,
      description: () => 'O acervo que conta a história da região, com uma pausa no jardim ou café do museu.',
      location: 'Distrito cultural',
      category: 'Museu',
      priceCategory: 'museum',
      durationMinutes: 150,
      bearingDegrees: 75,
      distanceFromCenterKm: 1.1,
      localTip: 'Compre o ingresso online para evitar fila na bilheteria.',
    },
    evening: {
      title: () => 'Jantar de culinária regional',
      description: () => 'Os pratos mais tradicionais da cidade em um restaurante frequentado por moradores.',
      location: 'Bairro gastronômico',
      category: 'Gastronomia',
      priceCategory: 'dinner',
      durationMinutes: 120,
      bearingDegrees: 200,
      distanceFromCenterKm: 0.8,
      localTip: 'Pergunte pelos pratos da estação: costumam ser os mais frescos do cardápio.',
    },
  },
  {
    theme: (city) => `Mirantes e mercados de ${city}`,
    morning: {
      title: () => 'Mercado municipal',
      description: () => 'Bancas de produtores, especiarias e lanches típicos no mercado mais tradicional da cidade.',
      location: 'Mercado público',
      category: 'Comércio típico',
      priceCategory: 'market',
      durationMinutes: 120,
      bearingDegrees: 310,
      distanceFromCenterKm: 0.6,
      localTip: 'É o melhor lugar para comprar artesanato e temperos para levar.',
    },
    afternoon: {
      title: () => 'Parque urbano e jardins',
      description: () => 'Uma tarde mais calma entre lagos, alamedas e o ritmo dos moradores.',
      location: 'Parque central',
      category: 'Natureza',
      priceCategory: 'garden',
      durationMinutes: 120,
      bearingDegrees: 140,
      distanceFromCenterKm: 1.3,
      localTip: 'Leve água e um lanche leve: os quiosques do parque costumam ser caros.',
    },
    evening: {
      title: (city) => `Pôr do sol no mirante de ${city}`,
      description: () => 'A vista mais ampla da cidade no fim do dia, antes de jantar por perto.',
      location: 'Mirante',
      category: 'Mirante',
      priceCategory: 'viewpoint',
      durationMinutes: 90,
      bearingDegrees: 250,
      distanceFromCenterKm: 1.2,
      localTip: 'Chegue 30 minutos antes do pôr do sol para pegar um bom lugar.',
    },
  },
  {
    theme: (city) => `Bairros criativos de ${city}`,
    morning: {
      title: () => 'Bairro boêmio e galerias',
      description: () => 'Arte urbana, galerias independentes e lojas de design em ruas cheias de cafés.',
      location: 'Bairro boêmio',
      category: 'Arte urbana',
      priceCategory: 'free',
      durationMinutes: 120,
      bearingDegrees: 100,
      distanceFromCenterKm: 0.9,
      localTip: 'Muitas galerias abrem só depois das 10h; comece pelo café.',
    },
    afternoon: {
      title: () => 'Almoço em feira gastronômica',
      description: () => 'Barracas e cozinhas pequenas com receitas de várias regiões em um só lugar.',
      location: 'Feira gastronômica',
      category: 'Gastronomia',
      priceCategory: 'meal',
      durationMinutes: 90,
      bearingDegrees: 30,
      distanceFromCenterKm: 0.7,
      localTip: 'Dê uma volta completa antes de escolher: as melhores barracas têm fila de moradores.',
    },
    evening: {
      title: () => 'Música ao vivo',
      description: () => 'Um bar ou casa de shows com a cena musical local.',
      location: 'Vida noturna',
      category: 'Música e noite',
      priceCategory: 'nightlife',
      durationMinutes: 150,
      bearingDegrees: 330,
      distanceFromCenterKm: 0.5,
      localTip: 'Confira a programação semanal: dias de semana costumam ter entrada mais barata.',
    },
  },
  {
    theme: (city) => `${city} no ritmo dos moradores`,
    morning: {
      title: () => 'Café da manhã de padaria tradicional',
      description: () => 'Pães, doces e o café do jeito local antes de explorar a pé.',
      location: 'Bairro residencial',
      category: 'Experiência local',
      priceCategory: 'meal',
      durationMinutes: 75,
      bearingDegrees: 230,
      distanceFromCenterKm: 0.4,
      localTip: 'Peça o que os moradores do balcão estão pedindo.',
    },
    afternoon: {
      title: () => 'Patrimônio religioso e arquitetura',
      description: () => 'Igrejas, templos ou edifícios históricos que marcam a paisagem da cidade.',
      location: 'Centro antigo',
      category: 'Arquitetura',
      priceCategory: 'free',
      durationMinutes: 90,
      bearingDegrees: 160,
      distanceFromCenterKm: 0.5,
      localTip: 'Respeite o código de vestimenta de templos e igrejas: leve algo para cobrir os ombros.',
    },
    evening: {
      title: () => 'Jantar de despedida',
      description: () => 'Um restaurante especial para fechar a viagem com a melhor cozinha da cidade.',
      location: 'Região nobre',
      category: 'Alta gastronomia',
      priceCategory: 'dinner',
      durationMinutes: 120,
      bearingDegrees: 60,
      distanceFromCenterKm: 1,
      localTip: 'Reserve com antecedência, especialmente às sextas e sábados.',
    },
  },
];
