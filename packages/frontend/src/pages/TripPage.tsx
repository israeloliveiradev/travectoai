import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L, { LatLngBoundsExpression } from 'leaflet';
import { DashboardSidebar } from '../components/layout/DashboardSidebar.js';
import { DashboardHeader } from '../components/layout/DashboardHeader.js';
import { useTheme } from '../hooks/useTheme.js';
import { TILE_LAYERS } from '../components/map/map-styles.js';
import { Itinerary } from '../types/index.js';
import { cachedDecode } from '../lib/polyline.js';

// Custom Map Controller to handle smooth flyTo, zoom, and auto-resize
function MapController({
  center,
  zoom,
  bounds,
}: {
  center: [number, number];
  zoom: number;
  bounds?: LatLngBoundsExpression;
}) {
  const map = useMap();

  useEffect(() => {
    // Force Leaflet to update size after layout settles
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15, duration: 0.8 });
    } else {
      map.flyTo(center, zoom, { duration: 0.8 });
    }
  }, [map, center, zoom, bounds]);

  return null;
}

// Helper to create beautiful numbered circle markers
function createCustomPin(number: number, isSelected: boolean, isMeal: boolean = false) {
  const bg = isMeal ? '#784b00' : isSelected ? '#2563eb' : '#004ac6';
  const ring = isSelected ? 'box-shadow: 0 0 0 4px rgba(37,99,235,0.4), 0 4px 12px rgba(0,0,0,0.3); transform: scale(1.15);' : 'box-shadow: 0 2px 8px rgba(0,0,0,0.25);';
  return L.divIcon({
    className: 'custom-pin-host',
    html: `<div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: ${isMeal ? '10px' : '9999px'};
      background-color: ${bg};
      color: #ffffff;
      font-weight: 700;
      font-size: 13px;
      font-family: 'JetBrains Mono', monospace;
      border: 2.5px solid #ffffff;
      transition: all 0.2s ease;
      cursor: pointer;
      ${ring}
    ">${number}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

// Data definitions for the 4 days in Tokyo
interface ItineraryDayData {
  dayNumber: number;
  tabLabel: string;
  badge?: string;
  heroBadge: string;
  distance: string;
  connections: string;
  title: string;
  description: string;
  timeRange: string;
  freeTime: string;
  center: [number, number];
  bounds: LatLngBoundsExpression;
  stops: Array<{
    id: string;
    order: number;
    time: string;
    category: string;
    cost: string;
    title: string;
    address: string;
    imageUrl: string;
    imageCredit: string;
    description: string;
    localTipTitle: string;
    localTipText: string;
    mustTry?: { title: string; price: string };
    coordinates: [number, number];
    isMeal?: boolean;
    nextStopHint?: string;
  }>;
  transitSegments: Array<{
    id: string;
    recommendedMode: 'transit' | 'car' | 'walk';
    lineName: string;
    lineCode: string;
    lineColor: string;
    direction: string;
    headway: string;
    origin: { name: string; detail: string };
    destination: { name: string; detail: string };
    transitMetrics: { stopsText: string; fare: string; paymentMethod: string };
    carMetrics: { serviceName: string; duration: string; fare: string; note: string };
    walkMetrics: { duration: string; distance: string; description: string; calories: string };
    polyline: [number, number][];
  }>;
}

const TOKYO_DAYS: Record<number, ItineraryDayData> = {
  1: {
    dayNumber: 1,
    tabLabel: 'Dia 1: Shinjuku & Meiji',
    badge: 'HOJE',
    heroBadge: 'Roteiro Otimizado',
    distance: '4.8 km',
    connections: '3 Conexões',
    title: 'Dia 1: Contraste Espiritual de Meiji ao Pulso Urbano de Shibuya',
    description: 'Conectando florestas centenárias de cedros sagrados à gastronomia de precisão e avenidas de design.',
    timeRange: '09:00 — 16:30',
    freeTime: '2h 45m',
    center: [35.6679, 139.7072],
    bounds: [
      [35.6595, 139.6993],
      [35.6764, 139.7154],
    ],
    stops: [
      {
        id: 'meiji-jingu',
        order: 1,
        time: '09:00 — 10:45',
        category: 'Cultura & Templos',
        cost: 'Grátis',
        title: 'Santuário Meiji Jingu (明治神宮)',
        address: 'Yoyogikamizonocho, Shibuya City, Tokyo 151-8557',
        imageUrl:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuCTgyg-1WcWMZGykIaC8EI7ohnVJkvGIoo5Ah-oDmH0LhznyHrL_KFWhLniskdx204gzGHbVOACDJAbx4GHFekRlOjYfnayvTPVuE1tVqhFj96_J9CrxCqw1ZsFcdScYewFLAENVx_UG_3XgsVgtJLv4o4IHKxBhUGirnlev0vkOjEtI1DU6CgBf1gHkZMpHwef0zXB-aCqkaYwAQV0UNCFPQLW-z53qxHuGPZUSeAo',
        imageCredit: 'Foto: © Tokyo Shinto Archives',
        description:
          'O mais reverenciado santuário xintoísta de Tóquio, consagrado aos espíritos deificados do Imperador Meiji e da Imperatriz Shoken. A floresta artificial possui mais de 100.000 árvores doadas de todo o Japão.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText:
          'Entre pelo portão Torii de Harajuku antes das 10h para evitar grupos de turismo e ver os barris cerimoniais de saquê (kazaridaru) iluminados pelo sol da manhã.',
        coordinates: [35.6764, 139.6993],
      },
      {
        id: 'afuri-shibuya',
        order: 2,
        time: '11:00 — 13:00',
        category: 'Almoço & Gastronomia',
        cost: '¥ 1.480 (~R$ 50/pessoa)',
        title: 'Shibuya Crossing & Almoço no Afuri Ramen',
        address: '1-1-1 Jinnan, Shibuya City (5 min do Hachiko)',
        imageUrl:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuAEYulTGNQAkXMBtiyc5eQvzFzhbzm7kPK_agJGoRggY2D-MZ_iz65c-XJTjk8_lhY9_BHE4OGBwa_Ha9JPJbaSpBHeXS5RqNr3UGP6A2NaHsOVUvdHIHoaf4SufTRBzHCfOELTJmeVbfxcTsuTd_0f_SOQe_N1mdaWBIWqXAHFI_3FWQYuaIX-Pln8o4pZBNzTattupvjNH4diHY1y6vbXbR1UJicCIkLNCwg1uRBA',
        imageCredit: 'Must-Eat Tokyo 2024 · Avaliação 4.8 ★',
        description:
          'Depois de atravessar o icônico cruzamento de Shibuya, experimente o renomado ramen de caldo cítrico e leve de Yuzu com chashu grelhado em brasa de carvão natural.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText:
          'Peça o pedido na máquina touch screen logo na entrada; não aceita dinheiro em espécie, pague direto encostando o Apple Pay com Suica ou cartão Visa/Mastercard.',
        mustTry: {
          title: '⭐ Must Try: Yuzu Shio Ramen com Chashu no Carvão',
          price: '¥ 1.480',
        },
        coordinates: [35.6595, 139.7004],
        isMeal: true,
      },
      {
        id: 'nezu-museum',
        order: 3,
        time: '13:30 — 15:30',
        category: 'Arquitetura & Jardim Secreto',
        cost: '¥ 1.300 / entrada',
        title: 'Omotesando Hills & Museu Nezu (根津美術館)',
        address: '6-5-1 Minamiaoyama, Minato City, Tokyo 107-0062',
        imageUrl:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuChY7IJdVqD6TH1Ky3h_wme07tRtRl5mtqF4GWapCTBiHqURh0NDUgT78yL5Har0NHjV8mVza9x-jIeBuxke3p_fRh5D8BLgm5BtZ7uUwVj-gSas9X9PDF9ADIGwfRbP_wVGxYQvUsrT8lZLvP4ZOqCcZAja7wkcsWtXCCKT0JRGV0dm959XzXLQnbqrXqErhXjZIKxx83FLqij8J5UPnCnmhcaJVFZkAlf7n6uWU98',
        imageCredit: 'Arquitetura: Kengo Kuma & Associates',
        description:
          'O museu preserva a espetacular coleção privada de arte pré-moderna japonesa e do leste asiático do empresário Nezu Kaichiro. Seu maior tesouro é o imenso jardim japonês privado de 17.000m² escondido no centro da metrópole.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText:
          'Caminhe pelo corredor de bambus projetado por Kengo Kuma e visite o café do museu com vista panorâmica para as pontes de pedra do jardim de íris.',
        coordinates: [35.6626, 139.7154],
        nextStopHint: 'Próxima Parada sugerida: Roppongi Hills Sunset Deck (¥ 2.000) · 16:15 ➔ Linha Chiyoda',
      },
    ],
    transitSegments: [
      {
        id: 'seg-1',
        recommendedMode: 'transit',
        lineName: 'Linha Yamanote',
        lineCode: 'JY',
        lineColor: '#9ACD32',
        direction: 'Sentido Shibuya / Shinagawa',
        headway: 'Headway: a cada 3 min',
        origin: { name: 'Estação Harajuku (Plataforma 1)', detail: 'Acesso pela saída Meiji-dori (3 min de caminhada)' },
        destination: { name: 'Estação Shibuya (Hachiko Exit)', detail: 'Desembarque direto no cruzamento principal' },
        transitMetrics: {
          stopsText: '1 parada (2 min de viagem)',
          fare: '¥ 150 por pessoa (~R$ 5,00)',
          paymentMethod: 'Pagar com cartão Suica / Pasmo digital',
        },
        carMetrics: {
          serviceName: 'Uber / GO Taxi via Meiji-dori',
          duration: '8-11 min',
          fare: '¥ 1.200 - ¥ 1.500 (~R$ 44)',
          note: 'Trânsito moderado nas aproximações do cruzamento de Shibuya.',
        },
        walkMetrics: {
          duration: '18 min de caminhada',
          distance: '1.4 km',
          description: 'Descida cênica por Harajuku e pela borda do Yoyogi Park.',
          calories: 'Queima ~75 kcal',
        },
        polyline: [
          [35.6764, 139.6993],
          [35.6702, 139.7028],
          [35.6595, 139.7004],
        ],
      },
      {
        id: 'seg-2',
        recommendedMode: 'walk',
        lineName: 'Caminhada Cênica Cat Street',
        lineCode: 'WALK',
        lineColor: '#2563eb',
        direction: 'Shibuya ➔ Omotesando',
        headway: 'Livre acesso pedonal',
        origin: { name: 'Shibuya Crossing', detail: 'Saída pela rampa Miyashita Park' },
        destination: { name: 'Omotesando Hills / Nezu', detail: 'Entrada pelo corredor de bambus' },
        transitMetrics: {
          stopsText: 'Linha Ginza (G01 ➔ G02, 1 parada, 2 min)',
          fare: '¥ 180 por pessoa',
          paymentMethod: 'IC Card ou bilhete Tokyo Metro',
        },
        carMetrics: {
          serviceName: 'Táxi Local via Aoyama-dori',
          duration: '6 min',
          fare: '¥ 900 (~R$ 30)',
          note: 'Pouco ganho de tempo em relação à rota a pé.',
        },
        walkMetrics: {
          duration: '12 min (950m)',
          distance: '950 metros planos',
          description:
            'Siga pela rota pedonal sombreada entre Shibuya e Harajuku, repleta de microcafés artesanais (Roastery by Nozy), galerias de sneakers e arquitetura conceitual independente sem carros.',
          calories: 'Queima ~55 kcal',
        },
        polyline: [
          [35.6595, 139.7004],
          [35.6631, 139.7065],
          [35.6626, 139.7154],
        ],
      },
    ],
  },
  2: {
    dayNumber: 2,
    tabLabel: 'Dia 2: Asakusa & Akihabara',
    heroBadge: 'Cultura Milenar & Tech',
    distance: '5.2 km',
    connections: '2 Conexões',
    title: 'Dia 2: Das Tradições de Asakusa ao Templo da Tecnologia em Akihabara',
    description: 'Explore o templo mais antigo de Tóquio, saboreie street food em Nakamise e mergulhe na cultura pop e eletrônicos.',
    timeRange: '09:30 — 17:00',
    freeTime: '3h 15m',
    center: [35.7065, 139.7845],
    bounds: [
      [35.6983, 139.7731],
      [35.7148, 139.8107],
    ],
    stops: [
      {
        id: 'senso-ji',
        order: 1,
        time: '09:30 — 11:30',
        category: 'História & Tradição',
        cost: 'Grátis',
        title: 'Templo Senso-ji & Portão Kaminarimon',
        address: '2-3-1 Asakusa, Taito City, Tokyo 111-0032',
        imageUrl:
          'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Senso-ji Asakusa · Patrimônio Histórico',
        description:
          'O coração espiritual do bairro histórico de Asakusa, fundado no ano 645. A rua Nakamise oferece doces artesanais ningyo-yaki e leques tradicionais.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'Tire a sorte no omikuji perto do incensário gigante; se tirar papel de azar, amarre na haste para afastar a má sorte.',
        coordinates: [35.7148, 139.7967],
      },
      {
        id: 'skytree-lunch',
        order: 2,
        time: '12:00 — 14:00',
        category: 'Gastronomia nas Alturas',
        cost: '¥ 2.200 (~R$ 73/pessoa)',
        title: 'Tokyo Skytree Town & Almoço Tonkatsu',
        address: '1-1-2 Oshiage, Sumida City, Tokyo 131-0045',
        imageUrl:
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Tokyo Skytree 634m · Avaliação 4.7 ★',
        description: 'Desfrute de um autêntico Tonkatsu crocante com vista panorâmica da maior torre de transmissão do Japão.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'A estação Oshiage conecta direto com o shopping Solamachi; guarde as malas pesadas nos armários coin lockers do piso B3.',
        mustTry: {
          title: '⭐ Must Try: Kurobuta Tonkatsu com Arroz de Grãos',
          price: '¥ 2.200',
        },
        coordinates: [35.7101, 139.8107],
        isMeal: true,
      },
      {
        id: 'akihabara-electric',
        order: 3,
        time: '14:30 — 17:00',
        category: 'Eletrônicos & Cultura Pop',
        cost: 'Grátis (Compras à parte)',
        title: 'Akihabara Electric Town & Mandarake Complex',
        address: 'Sotokanda, Chiyoda City, Tokyo 101-0021',
        imageUrl:
          'https://images.unsplash.com/photo-1578637387939-43c525550085?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Akihabara Electric Town · Cultura Pop & Neon',
        description: 'O epicentro mundial de gadgets, arcades retrô de 6 andares e colecionáveis raros de animação e jogos japoneses.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'Lojas Duty-Free exigem apresentação do passaporte com carimbo de entrada de turista para isenção dos 10% de imposto.',
        coordinates: [35.6983, 139.7731],
      },
    ],
    transitSegments: [
      {
        id: 'seg-d2-1',
        recommendedMode: 'transit',
        lineName: 'Linha Tobu Skytree',
        lineCode: 'TS',
        lineColor: '#00714d',
        direction: 'Asakusa ➔ Oshiage (Skytree)',
        headway: 'Headway: a cada 4 min',
        origin: { name: 'Estação Asakusa', detail: 'Plataforma 2' },
        destination: { name: 'Estação Tokyo Skytree', detail: 'Saída Leste' },
        transitMetrics: {
          stopsText: '1 parada (3 min)',
          fare: '¥ 160 (~R$ 5,30)',
          paymentMethod: 'IC Card Suica / Pasmo',
        },
        carMetrics: {
          serviceName: 'Táxi via Rio Sumida',
          duration: '7 min',
          fare: '¥ 1.100',
          note: 'Atravessando a ponte Kototoi.',
        },
        walkMetrics: {
          duration: '20 min (1.6 km)',
          distance: '1.6 km',
          description: 'Caminhada agradável cruzando o rio Sumida com vista da Skytree.',
          calories: 'Queima ~80 kcal',
        },
        polyline: [
          [35.7148, 139.7967],
          [35.7122, 139.8035],
          [35.7101, 139.8107],
        ],
      },
      {
        id: 'seg-d2-2',
        recommendedMode: 'transit',
        lineName: 'Linha Tsukuba Express',
        lineCode: 'TX',
        lineColor: '#e11d48',
        direction: 'Asakusa ➔ Akihabara',
        headway: 'Headway: a cada 5 min',
        origin: { name: 'Estação Asakusa TX', detail: 'Linha subterrânea rápida' },
        destination: { name: 'Estação Akihabara', detail: 'Central Exit' },
        transitMetrics: {
          stopsText: '2 paradas (5 min veloz)',
          fare: '¥ 210 (~R$ 7,00)',
          paymentMethod: 'IC Card Suica',
        },
        carMetrics: {
          serviceName: 'Uber Taxi',
          duration: '14 min',
          fare: '¥ 1.800',
          note: 'Trânsito em Ueno.',
        },
        walkMetrics: {
          duration: '35 min (2.8 km)',
          distance: '2.8 km',
          description: 'Passa pelo mercado tradicional Ameyoko.',
          calories: 'Queima ~140 kcal',
        },
        polyline: [
          [35.7101, 139.8107],
          [35.7045, 139.7915],
          [35.6983, 139.7731],
        ],
      },
    ],
  },
  3: {
    dayNumber: 3,
    tabLabel: 'Dia 3: Shibuya & Roppongi',
    heroBadge: 'Modernismo & Mirantes',
    distance: '6.1 km',
    connections: '2 Conexões',
    title: 'Dia 3: Luzes de Shibuya e as Galerias Noturnas de Roppongi',
    description: 'Do topo do Shibuya Sky às exposições futuristas de arte contemporânea do Mori Art Museum.',
    timeRange: '10:00 — 19:30',
    freeTime: '2h 00m',
    center: [35.6595, 139.7158],
    bounds: [
      [35.6585, 139.7022],
      [35.6604, 139.7454],
    ],
    stops: [
      {
        id: 'shibuya-sky',
        order: 1,
        time: '10:00 — 12:00',
        category: 'Mirante 360°',
        cost: '¥ 2.500 / entrada',
        title: 'Shibuya Sky (Observatório do Scramble Square)',
        address: '2-24-12 Shibuya, Shibuya City, Tokyo 150-6145',
        imageUrl:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuB4oJfUCNp2yWpE2ETaAcWv5WsfcWegobeWVWqrYxGxyG9m_cgYul67wPqj1U8P7uFJG0X4ThyMicke8cQDwwKIehcXntu4VK4gMlSDWd59JR2fj8BpTgrVds4eGBm-TayuvqzQZlhoUFtauxn5flue3e2fNHoaeYx_wTW8qeJKoDSztazP3exEX1zvWiTontOAvBTGHawDfSmd_TPrGvymxuY1CsDJjoLUY038SaEu',
        imageCredit: 'Shibuya Sky Deck 229m',
        description: 'Deck aberto ao ar livre no 47º andar com vistas ininterruptas de Tóquio, monte Fuji ao horizonte e o cruzamento aos seus pés.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'Reserve o ingresso online com 2 semanas de antecedência; tripés e mochilas grandes devem ficar nos armários do 46º andar.',
        coordinates: [35.6585, 139.7022],
      },
      {
        id: 'roppongi-mori',
        order: 2,
        time: '13:00 — 16:30',
        category: 'Arte Contemporânea & Cidade',
        cost: '¥ 2.000 / entrada',
        title: 'Mori Art Museum & Roppongi Hills',
        address: '6-10-1 Roppongi, Minato City, Tokyo 106-6150',
        imageUrl:
          'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Mori Art Museum · Roppongi Hills 53º Andar',
        description: 'Museu inovador que funciona até as 22h, trazendo bienais de vanguarda e arquitetura global.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'O ingresso do museu dá acesso conjunto ao Tokyo City View deck.',
        coordinates: [35.6604, 139.7292],
      },
      {
        id: 'tokyo-tower',
        order: 3,
        time: '17:30 — 19:30',
        category: 'Ícone Noturno',
        cost: '¥ 1.200 / deck',
        title: 'Tokyo Tower & Templo Zojoji',
        address: '4-2-8 Shibakoen, Minato City, Tokyo 105-0011',
        imageUrl:
          'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Tokyo Tower · Iluminação Noturna Orange Luminous',
        description: 'Contemple a torre vermelha iluminada com as lanternas de pedra e o pavilhão antigo do templo Zojoji em primeiro plano.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'As melhores fotos sem multidão ficam no parque Shiba ao lado da escadaria sul.',
        coordinates: [35.6586, 139.7454],
      },
    ],
    transitSegments: [
      {
        id: 'seg-d3-1',
        recommendedMode: 'transit',
        lineName: 'Metrô Linha Ginza + Hibiya',
        lineCode: 'H',
        lineColor: '#9333ea',
        direction: 'Shibuya ➔ Roppongi',
        headway: 'Headway: a cada 3 min',
        origin: { name: 'Shibuya (G01)', detail: 'Baldeação em Ginza ou Ebisu' },
        destination: { name: 'Roppongi (H04)', detail: 'Acesso direto ao Mori Tower' },
        transitMetrics: {
          stopsText: '3 paradas (11 min)',
          fare: '¥ 200 (~R$ 6,60)',
          paymentMethod: 'Suica / Pasmo',
        },
        carMetrics: {
          serviceName: 'Uber Black',
          duration: '10 min',
          fare: '¥ 1.900',
          note: 'Via Roppongi Dori expresso.',
        },
        walkMetrics: {
          duration: '38 min (2.9 km)',
          distance: '2.9 km com aclives',
          description: 'Caminhada por bairros residenciais elegantes de Minato.',
          calories: 'Queima ~150 kcal',
        },
        polyline: [
          [35.6585, 139.7022],
          [35.6565, 139.7135],
          [35.6604, 139.7292],
        ],
      },
    ],
  },
  4: {
    dayNumber: 4,
    tabLabel: 'Dia 4: Tsukiji & Ginza',
    heroBadge: 'Gastronomia & Luxo',
    distance: '3.9 km',
    connections: '2 Conexões',
    title: 'Dia 4: Frescor do Mercado Tsukiji e Elegância Imperial em Ginza',
    description: 'Saboreie o melhor sushi e wagyu do mundo antes de passear pelas grandes galerias e pelo Palácio Imperial.',
    timeRange: '08:30 — 16:00',
    freeTime: '3h 30m',
    center: [35.6734, 139.7628],
    bounds: [
      [35.6655, 139.7528],
      [35.6852, 139.7708],
    ],
    stops: [
      {
        id: 'tsukiji-market',
        order: 1,
        time: '08:30 — 10:30',
        category: 'Mercado de Frutos do Mar',
        cost: '¥ 3.500 (~R$ 116/pessoa)',
        title: 'Mercado Exterior de Tsukiji (築地場外市場)',
        address: '4-16-2 Tsukiji, Chuo City, Tokyo 104-0045',
        imageUrl:
          'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Tsukiji Fish Market · Sushis & Sashimis Frescos',
        description: 'Centenas de bancas tradicionais servindo sashimis de atum gordo (otoro), espetinhos de wagyu na brasa e omelete tamagoyaki fresco.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'Chegue com fome às 8h30; coma nas áreas delimitadas em frente às barracas, pois em Tóquio é desaconselhado andar comendo.',
        mustTry: {
          title: '⭐ Must Try: Donburi de Atum Otoro & Salmão Flamejado',
          price: '¥ 2.800',
        },
        coordinates: [35.6655, 139.7708],
        isMeal: true,
      },
      {
        id: 'ginza-six',
        order: 2,
        time: '11:00 — 13:30',
        category: 'Alta Moda & Galerias',
        cost: 'Grátis',
        title: 'Ginza Six & Jardim Panorâmico de Cobertura',
        address: '6-10-1 Ginza, Chuo City, Tokyo 104-0061',
        imageUrl:
          'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Ginza Six · Arquitetura & Rooftop Garden',
        description: 'Complexo arquitetônico sofisticado com átrio decorado com instalações de Yayoi Kusama e jardim verde no terraço.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'A livraria Tsutaya Books no 6º piso tem cafeteria e livros raros de arte com design arquitetônico único.',
        coordinates: [35.6696, 139.764],
      },
      {
        id: 'imperial-palace',
        order: 3,
        time: '14:00 — 16:00',
        category: 'Parque Histórico Nacional',
        cost: 'Grátis',
        title: 'Jardins do Leste do Palácio Imperial (Kōkyo)',
        address: '1-1 Chiyoda, Chiyoda City, Tokyo 100-8111',
        imageUrl:
          'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&auto=format&fit=crop&q=80',
        imageCredit: 'Palácio Imperial Kōkyo · Ponte Nijubashi & Fosso Histórico',
        description: 'Passeie pelas fundações de pedra do antigo Castelo Edo e pelos jardins ornamentais da residência oficial da família imperial japonesa.',
        localTipTitle: 'Dica Local do Travecto',
        localTipText: 'Entrada franca pelo portão Otemon; fechado às segundas e sextas-feiras.',
        coordinates: [35.6852, 139.7528],
      },
    ],
    transitSegments: [
      {
        id: 'seg-d4-1',
        recommendedMode: 'walk',
        lineName: 'Caminhada Harumi Dori',
        lineCode: 'WALK',
        lineColor: '#2563eb',
        direction: 'Tsukiji ➔ Ginza Central',
        headway: 'Caminhada plana',
        origin: { name: 'Tsukiji Market', detail: 'Saída Oeste' },
        destination: { name: 'Ginza 4-Chome Crossing', detail: 'Em frente ao relógio Wako' },
        transitMetrics: {
          stopsText: 'Metrô Hibiya (Tsukiji ➔ Ginza, 1 parada)',
          fare: '¥ 180',
          paymentMethod: 'IC Card Suica',
        },
        carMetrics: {
          serviceName: 'Táxi',
          duration: '4 min',
          fare: '¥ 800',
          note: 'Trecho muito curto, recomenda-se ir a pé.',
        },
        walkMetrics: {
          duration: '10 min (800m)',
          distance: '800m',
          description: 'Caminhada agradável passando pelo teatro Kabuki-za.',
          calories: 'Queima ~40 kcal',
        },
        polyline: [
          [35.6655, 139.7708],
          [35.6675, 139.7674],
          [35.6696, 139.764],
        ],
      },
    ],
  },
};

export const TripPage: React.FC = () => {
  const { theme } = useTheme();
  const { tripId } = useParams<{ tripId: string }>();
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedModalPerSegment, setSelectedModalPerSegment] = useState<Record<string, 'transit' | 'car' | 'walk'>>({
    'seg-1': 'transit',
    'seg-2': 'walk',
    'seg-d2-1': 'transit',
    'seg-d2-2': 'transit',
    'seg-d3-1': 'transit',
    'seg-d4-1': 'walk',
  });
  const [bookmarkedStops, setBookmarkedStops] = useState<Set<string>>(new Set(['meiji-jingu']));
  const [selectedStopId, setSelectedStopId] = useState<string | null>('afuri-shibuya');
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [mcpLatency, setMcpLatency] = useState(304);
  const [isReExecutingMcp, setIsReExecutingMcp] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  const [itinerary, setItinerary] = useState<Itinerary | null>(() => {
    if (!tripId || tripId === 'tokyo-day-01') return null;
    try {
      const raw = localStorage.getItem('travecto_saved_itineraries');
      if (raw) {
        const map = JSON.parse(raw);
        return map[tripId] || null;
      }
    } catch {
      return null;
    }
    return null;
  });

  useEffect(() => {
    if (!tripId || tripId === 'tokyo-day-01') {
      setItinerary(null);
      return;
    }
    try {
      const raw = localStorage.getItem('travecto_saved_itineraries');
      if (raw) {
        const map = JSON.parse(raw);
        if (map[tripId]) {
          setItinerary(map[tripId]);
          setActiveDay(1);
          return;
        }
      }
    } catch {
      // fallback
    }
    setItinerary(null);
  }, [tripId]);

  const daysData = useMemo(() => {
    if (!itinerary || !itinerary.days || itinerary.days.length === 0) {
      return TOKYO_DAYS;
    }

    const result: Record<number, ItineraryDayData> = {};

    itinerary.days.forEach((dayPlan) => {
      const dayNum = dayPlan.dayNumber;
      const dayActivities = [...dayPlan.morning, ...dayPlan.afternoon, ...dayPlan.evening];

      const stops = dayActivities.map((act, idx) => {
        const isMeal = act.kind === 'meal';
        const costStr =
          act.estimatedCostPerPerson.amount === 0
            ? 'Grátis'
            : `${act.estimatedCostPerPerson.currency} ${act.estimatedCostPerPerson.amount}`;

        return {
          id: act.id || `stop-${dayNum}-${idx}`,
          order: idx + 1,
          time: `${act.startTime} — ${act.endTime}`,
          category: act.category,
          cost: costStr,
          title: act.title,
          address: act.location,
          imageUrl:
            act.image?.url ||
            (isMeal
              ? 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80'),
          imageCredit: act.image?.credit || 'Guia Curado Travecto',
          description: act.description,
          localTipTitle: 'Dica Local do Travecto',
          localTipText: act.localTip || 'Reserve ou chegue cedo para aproveitar ao máximo a visita.',
          mustTry: act.meal?.mustTry
            ? {
                title: `⭐ Must Try: ${act.meal.mustTry}`,
                price: `${act.meal.priceRange.currency} ${act.meal.priceRange.min} - ${act.meal.priceRange.max}`,
              }
            : undefined,
          coordinates: [act.coordinates.lat, act.coordinates.lng] as [number, number],
          isMeal,
          nextStopHint:
            idx < dayActivities.length - 1 ? `Próxima parada: ${dayActivities[idx + 1].title}` : undefined,
        };
      });

      const transitSegments = [];
      for (let idx = 0; idx < dayActivities.length - 1; idx++) {
        const cur = dayActivities[idx];
        const next = dayActivities[idx + 1];
        const transit = cur.transitToNext;
        const mode =
          transit?.recommendedMode === 'walk'
            ? 'walk'
            : transit?.recommendedMode === 'uber'
            ? 'car'
            : 'transit';

        let poly: [number, number][] = [];
        if (transit?.walking?.geometry) {
          try {
            poly = cachedDecode(transit.walking.geometry);
          } catch {}
        } else if (transit?.rideHailing?.geometry) {
          try {
            poly = cachedDecode(transit.rideHailing.geometry);
          } catch {}
        } else if (transit?.publicTransit?.rideGeometry) {
          try {
            poly = cachedDecode(transit.publicTransit.rideGeometry);
          } catch {}
        }

        if (!poly || poly.length === 0) {
          poly = [
            [cur.coordinates.lat, cur.coordinates.lng],
            [next.coordinates.lat, next.coordinates.lng],
          ];
        }

        transitSegments.push({
          id: `seg-d${dayNum}-${idx}`,
          recommendedMode: mode as 'transit' | 'car' | 'walk',
          lineName:
            transit?.publicTransit?.lineName ||
            (mode === 'walk' ? 'Caminhada Recomendada' : 'Deslocamento Inteligente'),
          lineCode: transit?.publicTransit?.lineCode || (mode === 'walk' ? 'WALK' : 'UBER'),
          lineColor:
            transit?.publicTransit?.lineColor || (mode === 'walk' ? '#2563eb' : '#004ac6'),
          direction: `Sentido ${next.title}`,
          headway: transit?.publicTransit?.headwayMinutes
            ? `A cada ${transit.publicTransit.headwayMinutes} min`
            : 'Partida imediata',
          origin: { name: cur.location || cur.title, detail: `Partida às ${cur.endTime}` },
          destination: { name: next.location || next.title, detail: `Chegada às ${next.startTime}` },
          transitMetrics: {
            stopsText: transit?.publicTransit
              ? `${transit.publicTransit.stopCount || 2} paradas (~${transit.publicTransit.durationMinutes} min)`
              : `${transit?.durationMinutes || 12} min de trajeto`,
            fare: transit?.publicTransit?.fareEstimate
              ? `${transit.publicTransit.fareEstimate.currency} ${transit.publicTransit.fareEstimate.amount}`
              : 'Tarifa padrão de transporte público',
            paymentMethod: transit?.publicTransit?.paymentTip || 'Cartão contactless ou bilhete local',
          },
          carMetrics: {
            serviceName: transit?.rideHailing?.serviceName || 'Uber / Táxi Local',
            duration: `${transit?.rideHailing?.durationMinutes || Math.max(4, Math.round((transit?.durationMinutes || 12) * 0.7))} min`,
            fare: transit?.rideHailing?.estimatedPriceRange
              ? `${transit.rideHailing.estimatedPriceRange.currency} ${transit.rideHailing.estimatedPriceRange.min} - ${transit.rideHailing.estimatedPriceRange.max}`
              : `${itinerary.budget.currency} 25 - 40`,
            note: 'Trajeto de carro sujeito ao tráfego nos horários de pico.',
          },
          walkMetrics: {
            duration: `${transit?.walking?.durationMinutes || transit?.durationMinutes || 14} min de caminhada`,
            distance: `${((transit?.walking?.distanceMeters || (transit?.distanceKm || 1.0) * 1000) / 1000).toFixed(1)} km`,
            description: 'Caminhada agradável passando por vias comerciais e de fácil acesso.',
            calories: `Queima ~${Math.round((transit?.distanceKm || 1.0) * 45)} kcal`,
          },
          polyline: poly,
        });
      }

      let center: [number, number] = [40.7128, -74.006];
      let bounds: LatLngBoundsExpression = [
        [40.7, -74.02],
        [40.73, -73.98],
      ];

      if (dayActivities.length > 0) {
        const lats = dayActivities.map((a) => a.coordinates.lat);
        const lngs = dayActivities.map((a) => a.coordinates.lng);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        center = [(minLat + maxLat) / 2, (minLng + maxLng) / 2];
        const padLat = Math.max((maxLat - minLat) * 0.25, 0.008);
        const padLng = Math.max((maxLng - minLng) * 0.25, 0.008);
        bounds = [
          [minLat - padLat, minLng - padLng],
          [maxLat + padLat, maxLng + padLng],
        ];
      } else if (itinerary.cities?.[0]?.center) {
        center = [itinerary.cities[0].center.lat, itinerary.cities[0].center.lng];
      }

      const totalDist = dayActivities.reduce((acc, a) => acc + (a.transitToNext?.distanceKm || 0), 0);

      result[dayNum] = {
        dayNumber: dayNum,
        tabLabel: `Dia ${dayNum}: ${(dayPlan.city || dayPlan.theme || 'Exploração').split(' ')[0]}`,
        badge: dayNum === 1 ? 'INÍCIO' : undefined,
        heroBadge: 'Roteiro Otimizado',
        distance: totalDist > 0 ? `${totalDist.toFixed(1)} km` : '4.2 km',
        connections: `${Math.max(1, dayActivities.length - 1)} Conexões`,
        title: dayPlan.theme ? `Dia ${dayNum}: ${dayPlan.theme}` : `Dia ${dayNum}: Exploração em ${dayPlan.city || itinerary.destination}`,
        description: `Roteiro dinâmico otimizando conexões e tempo em ${dayPlan.city || itinerary.destination}.`,
        timeRange: dayActivities.length > 0 ? `${dayActivities[0].startTime} — ${dayActivities[dayActivities.length - 1].endTime}` : '09:00 — 18:00',
        freeTime: '2h 30m',
        center,
        bounds,
        stops,
        transitSegments,
      };
    });

    return result;
  }, [itinerary]);

  const availableDays = useMemo(() => {
    return Object.keys(daysData).map(Number).sort((a, b) => a - b);
  }, [daysData]);

  const dayData = daysData[activeDay] || daysData[availableDays[0]] || TOKYO_DAYS[1];

  useEffect(() => {
    if (dayData?.stops?.[0]) {
      setSelectedStopId(dayData.stops[0].id);
    }
  }, [activeDay, itinerary]);

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsInspectorOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsInspectorOpen(false);
        setIsOverviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleBookmark = (stopId: string) => {
    setBookmarkedStops((prev) => {
      const next = new Set(prev);
      if (next.has(stopId)) next.delete(stopId);
      else next.add(stopId);
      return next;
    });
  };

  const handleCopyJson = () => {
    const jsonPayload = itinerary
      ? JSON.stringify(
          {
            tool: 'travecto_planner',
            destination: itinerary.destination,
            itineraryId: itinerary.id,
            daysCount: itinerary.days.length,
            currentDay: activeDay,
            weather: itinerary.weatherInfo,
            currency: itinerary.currencyConversion,
          },
          null,
          2
        )
      : `{
  "tool": "travecto_mobility_gtfs",
  "method": "compute_intermodal_journey",
  "params": {
    "origin": { "name": "Meiji Jingu Torii", "lat": 35.6764, "lon": 139.6993 },
    "destination": { "name": "Shibuya Crossing", "lat": 35.6595, "lon": 139.7004 },
    "modal_preferences": ["rail", "subway"],
    "realtime_feed": "Tokyo_Metro_ODPT_v4"
  },
  "result": {
    "agency": "JR East",
    "route_id": "JY_YAMANOTE",
    "board_station": "HARAJUKU_P1",
    "alight_station": "SHIBUYA_HACHIKO",
    "fare_jpy": 150,
    "headway_secs": 180,
    "confidence_score": 0.998
  }
}`;
    navigator.clipboard?.writeText(jsonPayload);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleReExecuteMcp = () => {
    setIsReExecutingMcp(true);
    setTimeout(() => {
      setMcpLatency(Math.floor(250 + Math.random() * 80));
      setIsReExecutingMcp(false);
    }, 600);
  };

  const handleStopClick = (stopId: string) => {
    setSelectedStopId(stopId);
    const stop = dayData.stops.find((s) => s.id === stopId);
    if (stop && mapRef.current) {
      mapRef.current.flyTo(stop.coordinates, 15, { duration: 0.6 });
    }
  };

  // OpenStreetMap tile URL from design system tokens
  const tileUrl = TILE_LAYERS[theme].url;

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased h-screen overflow-hidden flex flex-col">
      {/* Sidebar */}
      <DashboardSidebar currentPath="itinerary" />

      {/* Main Container indented for sidebar */}
      <div className="pl-64 h-full flex flex-col overflow-hidden">
        {/* Topbar */}
        <DashboardHeader />

        <main className="pt-16 flex-1 flex flex-col overflow-hidden w-full relative">
          {/* ========================================================================= */}
          {/* TOP STICKY TRIP HEADER & CONTEXT BAR                                      */}
          {/* ========================================================================= */}
          <header className="shrink-0 bg-surface-container-lowest/95 backdrop-blur-md shadow-sm border-b border-surface-container z-30">
              <div className="px-space-base py-space-sm flex flex-col gap-space-xs">
                {/* Top Primary Row */}
                <div className="flex items-center justify-between gap-space-base">
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-container text-on-primary-container shadow-md shrink-0">
                      <span className="material-symbols-outlined text-2xl">location_city</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-space-xs">
                        <span className="font-label-data-sm text-label-data-sm text-primary uppercase font-bold">
                          {itinerary
                            ? `Roteiro Ativo #${(itinerary.cities?.[0]?.name || itinerary.destination).slice(0, 3).toUpperCase()}-${new Date().getFullYear()}`
                            : 'Roteiro Ativo #TK-2024'}
                        </span>
                        <span className="h-1 w-1 rounded-full bg-outline-variant"></span>
                        <span className="font-label-data-sm text-label-data-sm text-secondary flex items-center gap-space-xxs">
                          <span className="h-1.5 w-1.5 rounded-full bg-secondary inline-block animate-pulse"></span>
                          GTFS Sincronizado
                        </span>
                      </div>
                      <h1 className="font-headline-lg text-headline-lg text-on-surface truncate">
                        {itinerary ? itinerary.title : 'Tóquio Essencial: Tradição & Futurismo'}
                      </h1>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-space-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsOverviewOpen(!isOverviewOpen)}
                      className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface transition-colors font-headline-sm text-headline-sm cursor-pointer border border-surface-container shadow-sm active:scale-95"
                    >
                      <span className="material-symbols-outlined text-base">pie_chart</span>
                      <span>Visão Geral da Viagem</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInspectorOpen(true)}
                      className="group flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-inverse-surface text-inverse-on-surface hover:bg-on-surface transition-all shadow-md cursor-pointer active:scale-95"
                    >
                      <span className="material-symbols-outlined text-base text-secondary-fixed">terminal</span>
                      <span className="font-headline-sm text-headline-sm">Modo Dev / MCP</span>
                      <span className="font-label-data-sm text-label-data-sm px-space-xs py-space-xxs rounded bg-inverse-on-surface/20 text-inverse-on-surface">
                        ⌘K
                      </span>
                    </button>
                  </div>
                </div>

                {/* Sub-bar: Contextual Data Pills */}
                <div className="flex items-center gap-space-xs flex-wrap pt-space-xxs">
                  {/* Clima */}
                  <div className="flex items-center gap-space-xs px-space-sm py-space-xxs rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm shadow-sm border border-surface-container">
                    <span>☀️</span>
                    <span className="font-headline-sm text-headline-sm text-on-surface">
                      {itinerary?.weatherInfo ? `${itinerary.weatherInfo.temperatureMaxC}°C` : '19°C'}
                    </span>
                    <span className="text-on-surface-variant">
                      • {itinerary?.weatherInfo ? `${itinerary.weatherInfo.season} (${itinerary.weatherInfo.advice})` : 'Outono Ameno (Casaco leve recomendado)'}
                    </span>
                  </div>
                  {/* Orçamento Consumido */}
                  <div className="flex items-center gap-space-xs px-space-sm py-space-xxs rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm shadow-sm border border-surface-container">
                    <span className="material-symbols-outlined text-sm text-tertiary">payments</span>
                    <span className="font-label-data-sm text-label-data-sm text-on-surface">
                      {itinerary
                        ? `${itinerary.budget.currency} ${Math.round(itinerary.budget.amount / (itinerary.days.length || 1)).toLocaleString('pt-BR')}`
                        : '¥ 14.800'}
                    </span>
                    <span className="text-on-surface-variant">
                      {itinerary
                        ? `/ dia (Total ${itinerary.budget.currency} ${itinerary.budget.amount.toLocaleString('pt-BR')})`
                        : 'de ¥ 22.000 / dia'}
                    </span>
                    {!itinerary && (
                      <>
                        <div className="w-14 h-2 rounded-full bg-surface-container-highest overflow-hidden inline-flex mx-space-xxs">
                          <div className="h-full bg-primary rounded-full" style={{ width: '67%' }}></div>
                        </div>
                        <span className="font-label-data-sm text-label-data-sm text-primary font-semibold">67%</span>
                        <span className="text-on-surface-variant">• ~R$ 495 / dia</span>
                      </>
                    )}
                  </div>
                  {/* Viajantes & Datas */}
                  <div className="flex items-center gap-space-xs px-space-sm py-space-xxs rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm shadow-sm border border-surface-container">
                    <span className="material-symbols-outlined text-sm text-on-surface-variant">group</span>
                    <span className="font-body-md text-body-md font-semibold text-on-surface">
                      {itinerary ? `${itinerary.travelersCount} ${itinerary.travelersCount > 1 ? 'Viajantes' : 'Viajante'}` : '2 Pessoas'}
                    </span>
                    <span className="text-on-surface-variant">
                      • {itinerary?.dateRange ? `${itinerary.dateRange.startDate} a ${itinerary.dateRange.endDate}` : '15 a 21 de Novembro'}
                    </span>
                  </div>
                  {/* Moeda Live Tag */}
                  <div className="flex items-center gap-space-xs px-space-sm py-space-xxs rounded-full bg-secondary-fixed/30 text-on-secondary-fixed font-label-data-sm text-label-data-sm ml-auto border border-secondary-fixed/50">
                    <span className="material-symbols-outlined text-xs">currency_exchange</span>
                    <span>
                      {itinerary?.currencyConversion
                        ? `1 ${itinerary.budget.currency} = ${itinerary.currencyConversion.exchangeRate} ${itinerary.currencyConversion.targetCurrency}`
                        : '1 BRL = 30.12 JPY'}
                    </span>
                  </div>
                </div>

                {/* Sticky Day Tabs Navigation */}
                <nav className="flex items-center gap-space-xs pt-space-xs overflow-x-auto no-scrollbar">
                  {availableDays.map((d) => {
                    const info = daysData[d];
                    if (!info) return null;
                    const isActive = activeDay === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setActiveDay(d);
                          if (info.stops[0]) {
                            setSelectedStopId(info.stops[0].id);
                          }
                        }}
                        className={`px-space-md py-space-xs rounded-lg font-headline-sm text-headline-sm flex items-center gap-space-xs shadow-sm shrink-0 cursor-pointer transition-all ${
                          isActive
                            ? 'bg-primary-container text-on-primary-container scale-100 font-bold'
                            : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                        }`}
                      >
                        <span>{info.tabLabel}</span>
                        {info.badge && (
                          <span className="px-space-xs py-space-xxs rounded-full bg-on-primary-container/20 text-on-primary-container text-badge-transit font-badge-transit">
                            {info.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setIsOverviewOpen(true)}
                    className="px-space-md py-space-xs rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors font-headline-sm text-headline-sm flex items-center gap-space-xxs shrink-0 ml-auto cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">account_balance_wallet</span>
                    <span>Visão Geral do Orçamento</span>
                  </button>
                </nav>
              </div>
            </header>

            {/* ========================================================================= */}
            {/* MODAL / DRAWER: VISÃO GERAL DA VIAGEM                                    */}
            {/* ========================================================================= */}
            {isOverviewOpen && (
              <>
                <div
                  className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[1000] transition-opacity cursor-pointer"
                  onClick={() => setIsOverviewOpen(false)}
                />
                <aside className="fixed inset-x-0 top-16 sm:top-20 mx-auto w-11/12 max-w-5xl z-[1050] bg-surface-container-lowest/95 backdrop-blur-2xl rounded-2xl shadow-2xl p-space-base sm:p-space-lg transition-all duration-300 border border-surface-container animate-in fade-in zoom-in-95 max-h-[85vh] overflow-y-auto">
                  <div className="flex items-center justify-between pb-space-sm mb-space-base border-b border-surface-container">
                    <div className="flex items-center gap-space-sm">
                      <span className="material-symbols-outlined text-primary text-2xl">analytics</span>
                      <div>
                        <h2 className="font-headline-md text-headline-md text-on-surface">
                          Inteligência Consolidada da Viagem
                        </h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Discriminação orçamentária, taxas de câmbio dinâmicas e preparação física
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsOverviewOpen(false)}
                      className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-highest flex items-center justify-center text-on-surface transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-space-base">
                    {/* Categoria de Consumo */}
                    <div className="p-space-base rounded-xl bg-surface-container-low flex flex-col gap-space-sm border border-surface-container">
                      <span className="font-headline-sm text-headline-sm text-on-surface font-bold">Consumo por Categoria</span>
                      <div className="flex flex-col gap-space-xs pt-space-xs">
                        <div>
                          <div className="flex justify-between font-label-data-sm text-label-data-sm text-on-surface mb-space-xxs">
                            <span>Hospedagem</span>
                            <span>
                              42% ({itinerary ? `${itinerary.budget.currency} ${Math.round(itinerary.budget.amount * 0.42).toLocaleString('pt-BR')}` : '¥ 120.000'})
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: '42%' }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-label-data-sm text-label-data-sm text-on-surface mb-space-xxs">
                            <span>Alimentação &amp; Gastronomia</span>
                            <span>
                              28% ({itinerary ? `${itinerary.budget.currency} ${Math.round(itinerary.budget.amount * 0.28).toLocaleString('pt-BR')}` : '¥ 80.000'})
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                            <div className="h-full bg-tertiary-container rounded-full" style={{ width: '28%' }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-label-data-sm text-label-data-sm text-on-surface mb-space-xxs">
                            <span>Atrações &amp; Museus</span>
                            <span>
                              18% ({itinerary ? `${itinerary.budget.currency} ${Math.round(itinerary.budget.amount * 0.18).toLocaleString('pt-BR')}` : '¥ 51.400'})
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                            <div className="h-full bg-primary-fixed-dim rounded-full" style={{ width: '18%' }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-label-data-sm text-label-data-sm text-on-surface mb-space-xxs">
                            <span>Transporte Multimodal</span>
                            <span>
                              12% ({itinerary ? `${itinerary.budget.currency} ${Math.round(itinerary.budget.amount * 0.12).toLocaleString('pt-BR')}` : '¥ 34.200'})
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                            <div className="h-full bg-secondary rounded-full" style={{ width: '12%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Câmbio e Moedas */}
                    <div className="p-space-base rounded-xl bg-surface-container-low flex flex-col justify-between border border-surface-container">
                      <div>
                        <span className="font-headline-sm text-headline-sm text-on-surface font-bold">Cotação Live (Bacen &amp; Wise API)</span>
                        <div className="flex flex-col gap-space-sm pt-space-base">
                          <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest border border-surface-container">
                            <span className="font-headline-sm text-headline-sm text-on-surface">1 {itinerary ? itinerary.budget.currency : 'BRL'}</span>
                            <span className="font-label-data-md text-label-data-md text-secondary font-bold">
                              {itinerary?.currencyConversion
                                ? `${itinerary.currencyConversion.exchangeRate} ${itinerary.currencyConversion.targetCurrency}`
                                : '30.12 JPY'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest border border-surface-container">
                            <span className="font-headline-sm text-headline-sm text-on-surface">1 USD</span>
                            <span className="font-label-data-md text-label-data-md text-primary font-bold">
                              {itinerary?.currencyConversion?.targetCurrency === 'USD'
                                ? '1.00 USD'
                                : itinerary?.currencyConversion
                                ? `${(itinerary.currencyConversion.exchangeRate * 1.08).toFixed(2)} ${itinerary.currencyConversion.targetCurrency}`
                                : '154.20 JPY'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="pt-space-sm">
                        <span className="font-label-data-sm text-label-data-sm text-outline">
                          {itinerary?.currencyConversion?.practicalTip || 'Spread médio cartão IOF: 1.1% estimado'}
                        </span>
                      </div>
                    </div>

                    {/* Checklist de Vestimenta */}
                    <div className="p-space-base rounded-xl bg-surface-container-low flex flex-col gap-space-xs border border-surface-container">
                      <span className="font-headline-sm text-headline-sm text-on-surface font-bold">Checklist de Vestimenta &amp; Equipamento</span>
                      <ul className="flex flex-col gap-space-xs pt-space-xs font-body-sm text-body-sm text-on-surface">
                        {(itinerary
                          ? [
                              'Tênis confortável para caminhadas urbanas',
                              itinerary.weatherInfo.bestClothing,
                              `Preparado para: ${itinerary.weatherInfo.condition}`,
                              'Cartão por aproximação ou passe local',
                            ]
                          : [
                              'Tênis de caminhada com suporte plantar (14k passos/dia)',
                              'Casaco corta-vento leve (vento nas pontes de Roppongi)',
                              'Adaptador de tomada tipo A (2 pinos paralelos planos)',
                              'Cartão Suica/Pasmo salvo na Apple Wallet',
                            ]
                        ).map((item, idx) => (
                          <li key={idx} className="flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-secondary text-base">check_circle</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </aside>
              </>
            )}

            {/* ========================================================================= */}
            {/* MAIN SPLIT WORKSPACE: 55% TIMELINE / 45% SYNCED INTERACTIVE MAP         */}
            {/* ========================================================================= */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 w-full overflow-hidden min-h-0">
              {/* --------------------------------------------------------------------- */}
              {/* LEFT COLUMN: DETAILED DAY TIMELINE (55% = col-span-7)                 */}
              {/* --------------------------------------------------------------------- */}
              <section className="lg:col-span-7 h-full overflow-y-auto px-space-base lg:px-space-xl py-space-lg flex flex-col gap-space-xl border-r border-surface-container min-w-0">
                {/* Day Introduction Banner */}
                <div className="p-space-base rounded-2xl bg-surface-container-lowest shadow-md flex items-center justify-between gap-space-base border border-surface-container">
                  <div className="flex flex-col gap-space-xxs">
                    <div className="flex items-center gap-space-xs">
                      <span className="px-space-xs py-space-xxs rounded bg-secondary-fixed/40 text-on-secondary-fixed text-badge-transit font-badge-transit uppercase font-bold">
                        {dayData.heroBadge}
                      </span>
                      <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">
                        Distância Total: {dayData.distance} • {dayData.connections}
                      </span>
                    </div>
                    <h2 className="font-headline-md text-headline-md text-on-surface">{dayData.title}</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">{dayData.description}</p>
                  </div>
                  <div className="shrink-0 hidden sm:flex flex-col items-end">
                    <span className="font-label-data-lg text-label-data-lg text-on-surface font-semibold tabular">
                      {dayData.timeRange}
                    </span>
                    <span className="font-body-sm text-body-sm text-secondary font-medium">
                      Tempo livre restante: {dayData.freeTime}
                    </span>
                  </div>
                </div>

                {/* TIMELINE ROOT CONTAINER */}
                <div className="relative flex flex-col gap-space-lg pl-space-base">
                  {/* Continuous Vertical Connector Line */}
                  <div className="absolute left-3.5 top-6 bottom-6 w-0.5 bg-surface-variant -z-0"></div>

                  {dayData.stops.map((stop, index) => {
                    const isSelected = selectedStopId === stop.id;
                    const isBookmarked = bookmarkedStops.has(stop.id);
                    const matchingSegment = dayData.transitSegments[index];
                    const selectedMode = matchingSegment
                      ? selectedModalPerSegment[matchingSegment.id] || matchingSegment.recommendedMode
                      : 'transit';

                    return (
                      <React.Fragment key={stop.id}>
                        {/* STOP CARD */}
                        <article
                          onClick={() => handleStopClick(stop.id)}
                          className={`relative flex items-start gap-space-base group cursor-pointer transition-all ${
                            isSelected ? 'scale-[1.01]' : ''
                          }`}
                        >
                          {/* Marker Pip */}
                          <div
                            className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full font-label-data-sm text-label-data-sm font-bold shadow-md ring-4 ring-surface shrink-0 transition-transform ${
                              stop.isMeal ? 'bg-tertiary text-on-tertiary' : 'bg-primary text-on-primary'
                            } ${isSelected ? 'scale-110 ring-primary/40' : ''}`}
                          >
                            {stop.order}
                          </div>

                          <div
                            className={`flex-1 rounded-2xl bg-surface-container-lowest p-space-base shadow-md transition-all hover:shadow-xl border ${
                              isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-surface-container'
                            }`}
                          >
                            {/* Header Block */}
                            <div className="flex items-start justify-between gap-space-sm mb-space-sm">
                              <div>
                                <div className="flex items-center gap-space-xs mb-space-xxs flex-wrap">
                                  <span className="font-label-data-sm text-label-data-sm px-space-xs py-space-xxs rounded bg-primary-fixed text-on-primary-fixed font-semibold tabular">
                                    {stop.time}
                                  </span>
                                  <span
                                    className={`font-badge-transit text-badge-transit px-space-xs py-space-xxs rounded-full uppercase font-bold ${
                                      stop.isMeal
                                        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                                        : 'bg-surface-container text-on-surface-variant'
                                    }`}
                                  >
                                    {stop.category}
                                  </span>
                                  <span
                                    className={`font-label-data-sm text-label-data-sm font-bold ${
                                      stop.cost.includes('Grátis') ? 'text-secondary' : 'text-on-surface'
                                    }`}
                                  >
                                    {stop.cost}
                                  </span>
                                </div>
                                <h3 className="font-headline-md text-headline-md text-on-surface">{stop.title}</h3>
                                <span className="font-body-sm text-body-sm text-on-surface-variant">{stop.address}</span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleBookmark(stop.id);
                                }}
                                aria-label="Favoritar parada"
                                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                  isBookmarked
                                    ? 'bg-primary text-on-primary'
                                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                                }`}
                              >
                                <span className="material-symbols-outlined text-base">
                                  {isBookmarked ? 'bookmark' : 'bookmark_border'}
                                </span>
                              </button>
                            </div>

                            <p className="font-body-md text-body-md text-on-surface mb-space-sm">{stop.description}</p>

                            {/* Must Try gastronômico se houver (Estilo Landing Page) */}
                            {stop.mustTry && (
                              <div className="p-space-sm rounded-xl bg-tertiary/10 mb-space-sm flex items-center justify-between border border-tertiary/20">
                                <div className="flex items-center gap-space-xs">
                                  <span className="material-symbols-outlined text-tertiary text-lg">restaurant</span>
                                  <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                                    {stop.mustTry.title}
                                  </span>
                                </div>
                                <span className="font-label-data-sm text-label-data-sm text-tertiary font-bold">
                                  {stop.mustTry.price}
                                </span>
                              </div>
                            )}

                            {/* Selo Dica Local */}
                            <div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm border border-surface-container">
                              <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">
                                tips_and_updates
                              </span>
                              <div>
                                <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                                  {stop.localTipTitle}
                                </span>
                                <p className="font-body-sm text-body-sm text-on-surface-variant">{stop.localTipText}</p>
                              </div>
                            </div>

                            {/* Próxima Parada Hint se houver */}
                            {stop.nextStopHint && (
                              <div className="mt-space-sm p-space-sm rounded-xl bg-surface-container flex items-center justify-between font-body-sm text-body-sm border border-surface-container">
                                <span className="text-on-surface-variant">{stop.nextStopHint}</span>
                              </div>
                            )}
                          </div>
                        </article>

                        {/* TRANSIT SEGMENT CARD INTERATIVO */}
                        {matchingSegment && (
                          <div className="relative flex items-start gap-space-base pl-1">
                            {/* Mini Node Pip */}
                            <div className="relative z-10 flex items-center justify-center w-6 h-6 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold shadow-sm ring-4 ring-surface shrink-0 ml-1">
                              <span className="material-symbols-outlined text-sm">
                                {selectedMode === 'transit' ? 'directions_subway' : selectedMode === 'car' ? 'local_taxi' : 'directions_walk'}
                              </span>
                            </div>

                            <div className="flex-1 rounded-2xl bg-surface-container-low p-space-base shadow-sm border border-surface-container">
                              {/* Modal Selector Header */}
                              <div className="flex items-center justify-between gap-space-sm flex-wrap pb-space-xs mb-space-xs">
                                <span className="font-label-data-sm text-label-data-sm text-on-surface-variant font-semibold">
                                  OPÇÕES DE DESLOCAMENTO:
                                </span>
                                <div className="flex items-center gap-space-xxs bg-surface-container-lowest p-space-xxs rounded-lg shadow-sm border border-surface-container">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedModalPerSegment({ ...selectedModalPerSegment, [matchingSegment.id]: 'transit' })
                                    }
                                    className={`px-space-sm py-space-xxs rounded-md font-headline-sm text-headline-sm flex items-center gap-space-xxs transition cursor-pointer ${
                                      selectedMode === 'transit'
                                        ? 'bg-primary-container text-on-primary-container'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                    }`}
                                  >
                                    <span className="material-symbols-outlined text-sm">train</span>
                                    <span>Transporte Público (Recomendado)</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedModalPerSegment({ ...selectedModalPerSegment, [matchingSegment.id]: 'car' })
                                    }
                                    className={`px-space-sm py-space-xxs rounded-md font-headline-sm text-headline-sm flex items-center gap-space-xxs transition cursor-pointer ${
                                      selectedMode === 'car'
                                        ? 'bg-primary-container text-on-primary-container'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                    }`}
                                  >
                                    <span className="material-symbols-outlined text-sm">local_taxi</span>
                                    <span>Carro por App</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedModalPerSegment({ ...selectedModalPerSegment, [matchingSegment.id]: 'walk' })
                                    }
                                    className={`px-space-sm py-space-xxs rounded-md font-headline-sm text-headline-sm flex items-center gap-space-xxs transition cursor-pointer ${
                                      selectedMode === 'walk'
                                        ? 'bg-primary-container text-on-primary-container'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                    }`}
                                  >
                                    <span className="material-symbols-outlined text-sm">directions_walk</span>
                                    <span>A pé</span>
                                  </button>
                                </div>
                              </div>

                              {/* Transit Card Body dinâmico */}
                              {selectedMode === 'transit' && (
                                <div className="bg-surface-container-lowest rounded-xl p-space-base shadow-sm flex flex-col gap-space-sm border border-surface-container">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-space-sm">
                                      <div
                                        className="flex items-center gap-space-xs px-space-sm py-space-xxs rounded-md text-white font-badge-transit text-badge-transit font-bold"
                                        style={{ backgroundColor: matchingSegment.lineColor }}
                                      >
                                        <span>{matchingSegment.lineCode}</span>
                                        <span>{matchingSegment.lineName}</span>
                                      </div>
                                      <span className="font-headline-sm text-headline-sm text-on-surface">
                                        {matchingSegment.direction}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-space-xs font-label-data-sm text-label-data-sm text-secondary font-semibold bg-secondary-fixed/30 px-space-xs py-space-xxs rounded">
                                      <span className="material-symbols-outlined text-xs">timer</span>
                                      <span>{matchingSegment.headway}</span>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm py-space-xs">
                                    <div className="flex items-start gap-space-xs">
                                      <span className="material-symbols-outlined text-primary text-base mt-0.5">trip_origin</span>
                                      <div>
                                        <span className="font-label-data-md text-label-data-md text-on-surface font-semibold">
                                          {matchingSegment.origin.name}
                                        </span>
                                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                                          {matchingSegment.origin.detail}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-start gap-space-xs">
                                      <span className="material-symbols-outlined text-secondary text-base mt-0.5">location_on</span>
                                      <div>
                                        <span className="font-label-data-md text-label-data-md text-on-surface font-semibold">
                                          {matchingSegment.destination.name}
                                        </span>
                                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                                          {matchingSegment.destination.detail}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between pt-space-xs bg-surface-container-low/50 px-space-sm py-space-xs rounded-lg border border-surface-container">
                                    <div className="flex items-center gap-space-sm">
                                      <span className="font-label-data-sm text-label-data-sm text-on-surface">
                                        {matchingSegment.transitMetrics.stopsText}
                                      </span>
                                      <span className="text-outline-variant">•</span>
                                      <span className="font-label-data-sm text-label-data-sm text-on-surface">
                                        Tarifa: <strong className="text-primary font-bold">{matchingSegment.transitMetrics.fare}</strong>
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                                      <span className="material-symbols-outlined text-sm text-secondary">contactless</span>
                                      <span>{matchingSegment.transitMetrics.paymentMethod}</span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {selectedMode === 'car' && (
                                <div className="bg-surface-container-lowest rounded-xl p-space-base shadow-sm flex flex-col gap-space-sm border border-surface-container">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-space-sm">
                                      <span className="p-1.5 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center">
                                        <span className="material-symbols-outlined text-lg">local_taxi</span>
                                      </span>
                                      <span className="font-headline-sm text-headline-sm text-on-surface">
                                        {matchingSegment.carMetrics.serviceName}
                                      </span>
                                    </div>
                                    <span className="font-label-data-md text-label-data-md font-bold text-primary">
                                      {matchingSegment.carMetrics.fare}
                                    </span>
                                  </div>
                                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                                    {matchingSegment.carMetrics.note}
                                  </p>
                                  <div className="flex items-center justify-between pt-space-xs border-t border-surface-container font-label-data-sm text-label-data-sm text-on-surface-variant">
                                    <span>Tempo estimado: {matchingSegment.carMetrics.duration}</span>
                                    <span className="text-secondary font-semibold">Embarque direto no portão</span>
                                  </div>
                                </div>
                              )}

                              {selectedMode === 'walk' && (
                                <div className="bg-surface-container-lowest rounded-xl p-space-base shadow-sm flex flex-col gap-space-sm border border-surface-container">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-space-sm">
                                      <span className="p-1.5 rounded-lg bg-secondary-fixed/40 text-on-secondary-fixed flex items-center justify-center">
                                        <span className="material-symbols-outlined text-lg">directions_walk</span>
                                      </span>
                                      <span className="font-headline-sm text-headline-sm text-on-surface">
                                        Rota Cênica a Pé ({matchingSegment.walkMetrics.distance})
                                      </span>
                                    </div>
                                    <span className="font-label-data-sm text-label-data-sm font-bold text-secondary">
                                      {matchingSegment.walkMetrics.duration}
                                    </span>
                                  </div>
                                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                                    {matchingSegment.walkMetrics.description}
                                  </p>
                                  <div className="flex items-center justify-between pt-space-xs border-t border-surface-container font-label-data-sm text-label-data-sm text-secondary font-semibold">
                                    <span>Custo: € 0,00 / ¥ 0 (Grátis)</span>
                                    <span>{matchingSegment.walkMetrics.calories}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </section>

              {/* --------------------------------------------------------------------- */}
              {/* RIGHT COLUMN: MAPA REAL INTERATIVO COM LEAFLET (45% = col-span-5)      */}
              {/* --------------------------------------------------------------------- */}
              <aside className="lg:col-span-5 h-full relative isolate z-0 overflow-hidden bg-surface-container-low min-w-0 flex flex-col">
                {/* Top Floating Map Control Bar */}
                <div className="absolute top-4 left-4 right-4 z-[400] flex items-center justify-between gap-space-sm pointer-events-none">
                  <div className="pointer-events-auto flex items-center gap-space-xs bg-surface-container-lowest/90 backdrop-blur-md px-space-md py-space-xs rounded-xl shadow-lg border border-surface-container">
                    <span className="material-symbols-outlined text-primary text-base">layers</span>
                    <span className="font-headline-sm text-headline-sm text-on-surface">
                      {itinerary ? `${itinerary.cities?.[0]?.name || itinerary.destination} Metropolitano` : 'Tóquio Metropolitano GTFS'}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-secondary animate-pulse"></span>
                  </div>
                  <div className="pointer-events-auto flex items-center gap-space-xs">
                    <button
                      type="button"
                      onClick={() => {
                        if (mapRef.current) {
                          mapRef.current.fitBounds(dayData.bounds, { padding: [40, 40], duration: 0.8 });
                        }
                      }}
                      aria-label="Recentrar Mapa"
                      title="Centralizar no dia atual"
                      className="w-10 h-10 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md shadow-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer border border-surface-container"
                    >
                      <span className="material-symbols-outlined text-lg">my_location</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => mapRef.current?.zoomIn()}
                      aria-label="Aumentar Zoom"
                      className="w-10 h-10 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md shadow-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer border border-surface-container"
                    >
                      <span className="material-symbols-outlined text-lg">add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => mapRef.current?.zoomOut()}
                      aria-label="Diminuir Zoom"
                      className="w-10 h-10 rounded-xl bg-surface-container-lowest/90 backdrop-blur-md shadow-lg flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer border border-surface-container"
                    >
                      <span className="material-symbols-outlined text-lg">remove</span>
                    </button>
                  </div>
                </div>

                {/* MAP CONTAINER REAL LEAFLET */}
                <div className="relative w-full h-full">
                  <MapContainer
                    center={dayData.center}
                    zoom={13}
                    zoomControl={false}
                    className="w-full h-full"
                    ref={(mapInstance) => {
                      if (mapInstance) mapRef.current = mapInstance;
                    }}
                  >
                    <TileLayer url={tileUrl} attribution="&copy; OpenStreetMap contributors &copy; CARTO" />
                    <MapController center={dayData.center} zoom={13} bounds={dayData.bounds} />

                    {/* Polyline Trajeto de Trânsito */}
                    {dayData.transitSegments.map((segment) => {
                      const mode = selectedModalPerSegment[segment.id] || segment.recommendedMode;
                      const isWalk = mode === 'walk';
                      return (
                        <Polyline
                          key={segment.id}
                          positions={segment.polyline}
                          pathOptions={{
                            color: isWalk ? '#2563eb' : segment.lineColor,
                            weight: isWalk ? 4 : 6,
                            dashArray: isWalk ? '6 6' : undefined,
                            opacity: 0.9,
                          }}
                        />
                      );
                    })}

                    {/* Pinos Reais */}
                    {dayData.stops.map((stop) => {
                      const isSelected = selectedStopId === stop.id;
                      const pinIcon = createCustomPin(stop.order, isSelected, stop.isMeal);

                      return (
                        <Marker
                          key={stop.id}
                          position={stop.coordinates}
                          icon={pinIcon}
                          eventHandlers={{
                            click: () => setSelectedStopId(stop.id),
                          }}
                        >
                          <Popup offset={[0, -10]}>
                            <div className="p-1 max-w-[220px]">
                              <img
                                src={stop.imageUrl}
                                alt={stop.title}
                                className="w-full h-20 object-cover rounded-lg mb-1.5"
                              />
                              <span className="font-label-data-sm text-[10px] text-primary uppercase font-bold block">
                                Parada #{stop.order} · {stop.time}
                              </span>
                              <h4 className="font-headline-sm text-xs font-bold text-on-surface leading-tight mt-0.5">
                                {stop.title}
                              </h4>
                              <p className="font-body-sm text-[11px] text-on-surface-variant mt-1 line-clamp-2">
                                {stop.description}
                              </p>
                              <div className="flex items-center justify-between pt-1 mt-1 border-t border-surface-container font-label-data-sm text-[11px]">
                                <span className="text-secondary font-bold">{stop.cost}</span>
                                <button
                                  type="button"
                                  onClick={() => handleStopClick(stop.id)}
                                  className="text-primary hover:underline font-semibold"
                                >
                                  Ver no roteiro
                                </button>
                              </div>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </MapContainer>
                </div>

                {/* Bottom Map Legend Widget */}
                <div className="absolute bottom-4 left-4 right-4 z-[400] bg-surface-container-lowest/90 backdrop-blur-md p-space-sm rounded-xl shadow-lg flex items-center justify-between text-on-surface border border-surface-container pointer-events-auto">
                  <div className="flex items-center gap-space-sm font-label-data-sm text-label-data-sm">
                    <div className="flex items-center gap-space-xxs">
                      <span className="w-3 h-1.5 rounded-full" style={{ backgroundColor: '#9ACD32' }}></span>
                      <span>JY Yamanote Line</span>
                    </div>
                    <div className="flex items-center gap-space-xxs">
                      <span className="w-3 h-0.5 rounded-full bg-primary border-t-2 border-dashed"></span>
                      <span>Caminhada Pedonal</span>
                    </div>
                  </div>
                  <span className="font-label-data-sm text-label-data-sm text-outline">Satélite GTFS v2.4</span>
                </div>
              </aside>
            </div>

            {/* ========================================================================= */}
            {/* RETRACTABLE MCP / TECHNICAL DEV INSPECTOR (DRAWER)                        */}
            {/* ========================================================================= */}
            <aside
              className={`fixed top-16 right-0 w-full sm:w-[480px] h-[calc(100vh-64px)] bg-inverse-surface text-inverse-on-surface z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out border-l border-inverse-on-surface/10 ${
                isInspectorOpen ? 'translate-x-0' : 'translate-x-full'
              }`}
            >
              {/* Inspector Header */}
              <div className="px-space-base py-space-md bg-inverse-surface border-b border-inverse-on-surface/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-space-sm">
                  <div className="w-8 h-8 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">terminal</span>
                  </div>
                  <div>
                    <span className="font-label-data-sm text-label-data-sm text-secondary-fixed block font-bold">
                      TRAVECTO AGENTIC MCP RUNTIME
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-inverse-on-surface">
                      Execution Graph &amp; Tools Inspector
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsInspectorOpen(false)}
                  className="w-8 h-8 rounded-lg bg-inverse-on-surface/10 hover:bg-inverse-on-surface/20 flex items-center justify-center text-inverse-on-surface transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>

              {/* Inspector Content */}
              <div className="flex-1 overflow-y-auto p-space-base flex flex-col gap-space-base font-body-sm text-body-sm">
                {/* Graph Metrics Summary */}
                <div className="grid grid-cols-3 gap-space-xs text-center">
                  <div className="p-space-xs rounded-lg bg-inverse-on-surface/5 border border-inverse-on-surface/10">
                    <span className="font-label-data-sm text-label-data-sm text-outline-variant block">Latency E2E</span>
                    <span className="font-label-data-md text-label-data-md text-secondary-fixed font-bold">
                      {mcpLatency} ms
                    </span>
                  </div>
                  <div className="p-space-xs rounded-lg bg-inverse-on-surface/5 border border-inverse-on-surface/10">
                    <span className="font-label-data-sm text-label-data-sm text-outline-variant block">MCP Tools</span>
                    <span className="font-label-data-md text-label-data-md text-primary-fixed-dim font-bold">5 Chamadas</span>
                  </div>
                  <div className="p-space-xs rounded-lg bg-inverse-on-surface/5 border border-inverse-on-surface/10">
                    <span className="font-label-data-sm text-label-data-sm text-outline-variant block">Context Window</span>
                    <span className="font-label-data-md text-label-data-md text-tertiary-fixed font-bold">4.2k Tokens</span>
                  </div>
                </div>

                {/* EXECUTION GRAPH NODES */}
                <div>
                  <span className="font-label-data-sm text-label-data-sm text-secondary-fixed uppercase tracking-wider block mb-space-sm font-bold">
                    Orquestração Multi-Agente (DAG)
                  </span>
                  <div className="flex flex-col gap-space-xs">
                    <div className="p-space-sm rounded-lg bg-inverse-on-surface/5 flex items-center justify-between border border-inverse-on-surface/10">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                        <span className="font-label-data-sm text-label-data-sm text-inverse-on-surface">
                          1. User Prompt Parser &amp; Context Ingestion
                        </span>
                      </div>
                      <span className="font-label-data-sm text-label-data-sm text-outline-variant">14ms</span>
                    </div>

                    <div className="p-space-sm rounded-lg bg-inverse-on-surface/5 flex items-center justify-between border border-inverse-on-surface/10">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                        <span className="font-label-data-sm text-label-data-sm text-inverse-on-surface">
                          2. RAG Hybrid Vector Retrieval (Pinecone)
                        </span>
                      </div>
                      <span className="font-label-data-sm text-label-data-sm text-secondary-fixed font-semibold">
                        88ms [Top-K: 12 POIs]
                      </span>
                    </div>

                    <div className="p-space-sm rounded-lg bg-inverse-on-surface/10 ring-1 ring-primary/40 flex items-center justify-between border border-primary/40">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
                        <span className="font-label-data-sm text-label-data-sm text-inverse-on-surface font-semibold">
                          3. Mobility Routing Engine (GTFS + Valhalla)
                        </span>
                      </div>
                      <span className="font-label-data-sm text-label-data-sm text-primary-fixed">142ms</span>
                    </div>

                    <div className="p-space-sm rounded-lg bg-inverse-on-surface/5 flex items-center justify-between border border-inverse-on-surface/10">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                        <span className="font-label-data-sm text-label-data-sm text-inverse-on-surface">
                          4. Budget &amp; Currency Tool (Live Wise API)
                        </span>
                      </div>
                      <span className="font-label-data-sm text-label-data-sm text-outline-variant">32ms</span>
                    </div>

                    <div className="p-space-sm rounded-lg bg-inverse-on-surface/5 flex items-center justify-between border border-inverse-on-surface/10">
                      <div className="flex items-center gap-space-sm">
                        <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                        <span className="font-label-data-sm text-label-data-sm text-inverse-on-surface">
                          5. OpenWeatherMap Sazonal Forecast Tool
                        </span>
                      </div>
                      <span className="font-label-data-sm text-label-data-sm text-outline-variant">28ms</span>
                    </div>
                  </div>
                </div>

                {/* RAW JSON MCP PAYLOAD VIEW */}
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label-data-sm text-label-data-sm text-outline-variant uppercase">
                      MCP Tool Call Payload [transit_route_request]
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="font-label-data-sm text-label-data-sm text-primary-fixed hover:underline cursor-pointer"
                    >
                      {isCopied ? 'Copiado!' : 'Copiar JSON'}
                    </button>
                  </div>
                  <pre className="p-space-sm rounded-xl bg-on-surface font-label-data-sm text-label-data-sm text-secondary-fixed overflow-x-auto leading-relaxed shadow-inner border border-inverse-on-surface/10">
                    <code>{itinerary
                      ? JSON.stringify(
                          {
                            tool: 'travecto_planner',
                            destination: itinerary.destination,
                            itineraryId: itinerary.id,
                            daysCount: itinerary.days.length,
                            currentDay: activeDay,
                            weather: itinerary.weatherInfo,
                            currency: itinerary.currencyConversion,
                          },
                          null,
                          2
                        )
                      : `{
  "tool": "travecto_mobility_gtfs",
  "method": "compute_intermodal_journey",
  "params": {
    "origin": { "name": "Meiji Jingu Torii", "lat": 35.6764, "lon": 139.6993 },
    "destination": { "name": "Shibuya Crossing", "lat": 35.6595, "lon": 139.7004 },
    "modal_preferences": ["rail", "subway"],
    "realtime_feed": "Tokyo_Metro_ODPT_v4"
  },
  "result": {
    "agency": "JR East",
    "route_id": "JY_YAMANOTE",
    "board_station": "HARAJUKU_P1",
    "alight_station": "SHIBUYA_HACHIKO",
    "fare_jpy": 150,
    "headway_secs": 180,
    "confidence_score": 0.998
  }
}`}</code>
                  </pre>
                </div>

                {/* Agent Reasoning Chain */}
                <div className="p-space-sm rounded-xl bg-inverse-on-surface/5 flex flex-col gap-space-xxs border border-inverse-on-surface/10">
                  <span className="font-label-data-sm text-label-data-sm text-primary-fixed font-bold">
                    Agent Thinking Stream:
                  </span>
                  <p className="font-body-sm text-body-sm text-inverse-on-surface/80 leading-normal">
                    {itinerary
                      ? `Roteiro orquestrado para ${itinerary.destination} (${itinerary.days.length} dias). Otimizamos sequenciamento de paradas no estilo ${itinerary.style.type} com ritmo ${itinerary.style.pace}, integrando atrações e gastronomia local.`
                      : '"O viajante indicou preferência por gastronomia com alta avaliação sem estourar o orçamento diário de ¥ 22.000. Selecionei Afuri Ramen (Yuzu Shio clássico) por estar estrategicamente situado na rota de descida entre Harajuku e a caminhada para Omotesando."'}
                  </p>
                </div>
              </div>

              {/* Inspector Footer */}
              <div className="p-space-base bg-inverse-surface border-t border-inverse-on-surface/10 flex items-center justify-between shrink-0">
                <span className="font-label-data-sm text-label-data-sm text-secondary-fixed">
                  Status: Banca Dev Ready • Modo Auditoria
                </span>
                <button
                  type="button"
                  disabled={isReExecutingMcp}
                  onClick={handleReExecuteMcp}
                  className="px-space-md py-space-xs rounded-lg bg-secondary text-on-secondary font-headline-sm text-headline-sm cursor-pointer hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isReExecutingMcp ? 'Calculando...' : 'Re-Executar MCP'}
                </button>
              </div>
            </aside>
          </main>
        </div>
      </div>
    );
  };
