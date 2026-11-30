import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L, { LatLngBoundsExpression } from 'leaflet';
import { DashboardSidebar } from '../components/layout/DashboardSidebar.js';
import { DashboardHeader } from '../components/layout/DashboardHeader.js';
import { useTheme } from '../hooks/useTheme.js';
import { TILE_LAYERS } from '../components/map/map-styles.js';
import { Itinerary } from '../types/index.js';

// Custom Map Controller to smoothly pan & fit bounds on city or zoom changes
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
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15, duration: 0.8 });
    } else {
      map.flyTo(center, zoom, { duration: 0.8 });
    }
  }, [map, center, zoom, bounds]);

  return null;
}

// Function to generate sleek custom Leaflet pin markers
function createDistrictPin(number: number, name: string, isSelected: boolean) {
  const bg = isSelected ? '#2563eb' : '#004ac6';
  const scale = isSelected ? 'scale(1.15)' : 'scale(1)';
  const ring = isSelected
    ? 'box-shadow: 0 0 0 4px rgba(37,99,235,0.35), 0 4px 12px rgba(0,0,0,0.3);'
    : 'box-shadow: 0 2px 8px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'district-pin-marker',
    html: `
      <div style="position: relative; display: flex; align-items: center; cursor: pointer; transform: ${scale}; transition: all 0.2s ease;">
        <div style="
          width: 30px;
          height: 30px;
          border-radius: 9999px;
          background: ${bg};
          color: #ffffff;
          font-weight: 700;
          font-size: 13px;
          font-family: 'JetBrains Mono', monospace;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2.5px solid #ffffff;
          ${ring}
        ">
          ${number}
        </div>
        <div style="
          position: absolute;
          left: 36px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(8px);
          color: #09090b;
          border: 1px solid rgba(0, 0, 0, 0.08);
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 600;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0,0,0,0.12);
        ">
          ${name}
        </div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -18],
  });
}

// Rich destination data for interactive spatial simulation
interface DestinationPreset {
  id: string;
  name: string;
  airportCode: string;
  regionName: string;
  center: [number, number];
  zoom: number;
  bounds: LatLngBoundsExpression;
  imageUrl: string;
  detectedNetwork: string;
  transitBadges: Array<{ label: string; color: string; textColor?: string }>;
  pins: Array<{
    order: number;
    name: string;
    dayLabel: string;
    coordinates: [number, number];
    description: string;
  }>;
  transitLines: Array<{
    id: string;
    name: string;
    color: string;
    dashArray?: string;
    positions: [number, number][];
  }>;
  districts: Array<{
    name: string;
    vibe: string;
    pois: string;
  }>;
  carbonEfficiency: string;
  seasonContext: string;
}

const DESTINATION_PRESETS: Record<string, DestinationPreset> = {
  tokyo: {
    id: 'tokyo',
    name: 'Tóquio, Japão',
    airportCode: 'TYO',
    regionName: 'Tóquio, Região Metropolitana',
    center: [35.685, 139.735],
    zoom: 12,
    bounds: [
      [35.645, 139.685],
      [35.725, 139.815],
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC_-uRVyUgdNOVnbvodRHcBZJU4kHuyD_e2irZ3OF2ASY-hLLUSujCCz-frsRrtjHKLhdMX8KYAozT9kJprriO67dOhoxzXup8SDMmlmGla0kLaCOWOBKhRIl9x8XqOCqDD1HXmiTPcUa69eCy0i4C-yA4GU7VyDDt8eErnbqEo_BDERazJRiHE48EVDO5hj5Jox51X-JnUs7yyy8tGA_NTzZfqEIFKhGsYnhfYd2bj',
    detectedNetwork: '13 Linhas Metrô + 12 Linhas JR prontas',
    transitBadges: [
      { label: 'JY', color: '#80C241', textColor: '#002113' },
      { label: 'G', color: '#FF9500', textColor: '#ffffff' },
      { label: 'M', color: '#F62E36', textColor: '#ffffff' },
    ],
    pins: [
      {
        order: 1,
        name: 'Shinjuku',
        dayLabel: 'Dia 1-2',
        coordinates: [35.6909, 139.7000],
        description: 'Arranha-céus, miradouro Tokyo Gov e vida noturna Omoide Yokocho.',
      },
      {
        order: 2,
        name: 'Shibuya',
        dayLabel: 'Dia 3-4',
        coordinates: [35.6580, 139.7016],
        description: 'Cruzamento icônico, Shibuya Sky e cafeterias de Harajuku.',
      },
      {
        order: 3,
        name: 'Ginza',
        dayLabel: 'Dia 5',
        coordinates: [35.6719, 139.7649],
        description: 'Bulevares arquitetônicos, lojas conceito e sushis premiados.',
      },
      {
        order: 4,
        name: 'Asakusa',
        dayLabel: 'Dia 6-7',
        coordinates: [35.7148, 139.7967],
        description: 'Templo Senso-ji, rua Nakamise e margens do Rio Sumida.',
      },
    ],
    transitLines: [
      {
        id: 'yamanote-loop',
        name: 'Yamanote Loop Line (JY)',
        color: '#80C241',
        positions: [
          [35.6909, 139.7000], // Shinjuku
          [35.6700, 139.7020], // Harajuku
          [35.6580, 139.7016], // Shibuya
          [35.6465, 139.7100], // Ebisu
          [35.6284, 139.7387], // Shinagawa
          [35.6550, 139.7570], // Hamamatsucho
          [35.6812, 139.7671], // Tokyo Station
          [35.7000, 139.7715], // Akihabara
          [35.7140, 139.7770], // Ueno
          [35.7300, 139.7110], // Ikebukuro
          [35.6909, 139.7000], // Loop close
        ],
      },
      {
        id: 'ginza-line',
        name: 'Tokyo Metro Ginza Line (G)',
        color: '#FF9500',
        dashArray: '5 5',
        positions: [
          [35.6580, 139.7016], // Shibuya
          [35.6650, 139.7120], // Omotesando
          [35.6719, 139.7649], // Ginza
          [35.7148, 139.7967], // Asakusa
        ],
      },
    ],
    districts: [
      { name: 'Shibuya & Harajuku', vibe: 'Cafés modernos & Moda vintage', pois: '12 POIs mapeados' },
      { name: 'Shinjuku Oeste', vibe: 'Miradouros 45º andar & Ramen', pois: '8 POIs mapeados' },
      { name: 'Asakusa Histórico', vibe: 'Templo Senso-ji & Chá tradicional', pois: '6 POIs mapeados' },
      { name: 'Ginza Central', vibe: 'Galerias de arte & Alta coquetelaria', pois: '9 POIs mapeados' },
    ],
    carbonEfficiency: '-64% CO₂ via Metrô',
    seasonContext: 'Temporada de Outono (Koyo) • Clima Agradável 19°C',
  },
  paris: {
    id: 'paris',
    name: 'Paris, França',
    airportCode: 'CDG',
    regionName: 'Paris, Île-de-France',
    center: [48.858, 2.34],
    zoom: 12,
    bounds: [
      [48.83, 2.27],
      [48.89, 2.40],
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6hHx2gKerEr-va6qIDLIrENW8GO-GLD61t9nEaSvbkg5y2VEpoQ-fIreDFWsFOAxwq68yJ2KNYIuhc4p3nWIs6xu-RZ0ia-k6IyskpJIbkKeFdj-jw7btFM76psEl91c6arpIwGGf2bEDcN5SHTJrgsLwzknwy-MkJQR0URCZcEfJEC_ZNYjObZ3T56ujleses7LZAGybp7nTRGY5CypKHQDl8aiBBZqXoe5-od_y',
    detectedNetwork: '16 Linhas Metrô + 5 Linhas RER integradas',
    transitBadges: [
      { label: 'M1', color: '#FFCD00', textColor: '#000000' },
      { label: 'M4', color: '#BF237A', textColor: '#ffffff' },
      { label: 'RER A', color: '#E3051B', textColor: '#ffffff' },
    ],
    pins: [
      {
        order: 1,
        name: 'Louvre & Palais-Royal',
        dayLabel: 'Dia 1-2',
        coordinates: [48.8606, 2.3376],
        description: 'Museu do Louvre, pirâmide de vidro e Jardins Tuileries.',
      },
      {
        order: 2,
        name: 'Montmartre & Sacré-Cœur',
        dayLabel: 'Dia 3',
        coordinates: [48.8867, 2.3431],
        description: 'Basílica Sacré-Cœur, praça dos artistas e bistrôs parisienses.',
      },
      {
        order: 3,
        name: 'Torre Eiffel & Trocadéro',
        dayLabel: 'Dia 4',
        coordinates: [48.8584, 2.2945],
        description: 'Vista panorâmica do Campo de Marte e cruzeiro no Rio Sena.',
      },
      {
        order: 4,
        name: 'Le Marais & Vosges',
        dayLabel: 'Dia 5-7',
        coordinates: [48.8575, 2.3622],
        description: 'Place des Vosges, galerias contemporâneas e boulangeries.',
      },
    ],
    transitLines: [
      {
        id: 'paris-line-1',
        name: 'Métro Ligne 1',
        color: '#FFCD00',
        positions: [
          [48.8584, 2.2945],
          [48.8606, 2.3376],
          [48.8575, 2.3622],
          [48.8530, 2.3690],
        ],
      },
      {
        id: 'paris-rer-a',
        name: 'RER A Express',
        color: '#E3051B',
        dashArray: '6 4',
        positions: [
          [48.8738, 2.2950],
          [48.8720, 2.3315],
          [48.8610, 2.3470],
          [48.8470, 2.3900],
        ],
      },
    ],
    districts: [
      { name: '1er / Louvre & Tuileries', vibe: 'Museus globais & Jardins reais', pois: '14 POIs mapeados' },
      { name: '18e / Montmartre Bohème', vibe: 'Miradouro Sacré-Cœur & Cafés', pois: '10 POIs mapeados' },
      { name: '7e / Torre & Invalides', vibe: 'Cartão postal & Rive Gauche', pois: '8 POIs mapeados' },
      { name: '4e / Le Marais & Bastille', vibe: 'Design, moda & Pátios secretos', pois: '12 POIs mapeados' },
    ],
    carbonEfficiency: '-72% CO₂ via RER & Metrô',
    seasonContext: 'Primavera Florida • Temperatura Média 17°C',
  },
  newyork: {
    id: 'newyork',
    name: 'Nova York, EUA',
    airportCode: 'JFK',
    regionName: 'Nova York, Manhattan & Brooklyn',
    center: [40.735, -73.985],
    zoom: 12,
    bounds: [
      [40.69, -74.03],
      [40.79, -73.93],
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBK1JMteANL2-p4cJ0iBeVMdzLFcU_eZARbUPhjkil3T2wTPHn8nboM2uokFlxLBowAHFCbDaJ8XIPwZfr5DijS5D-U72icl0-g_w0omE1skN25JpIUahI2y4UUhq9GFd4M3BauJVIp6duUxCxNMse7r5V5MneoGGNABmxPOM5VTLeR0pcmVpfgkXBTMsjxoqhV_4faBWAQgMNAO6kMYc-q97wO4Wq89-HtmkolYqjZ',
    detectedNetwork: '28 Linhas Subway + OMNY Contactless 24/7',
    transitBadges: [
      { label: '1', color: '#EE352E', textColor: '#ffffff' },
      { label: 'L', color: '#A7A9AC', textColor: '#ffffff' },
      { label: '4', color: '#00933C', textColor: '#ffffff' },
    ],
    pins: [
      {
        order: 1,
        name: 'Midtown & Times Sq',
        dayLabel: 'Dia 1-2',
        coordinates: [40.7580, -73.9855],
        description: 'Broadway, Rockefeller Center e Bryant Park.',
      },
      {
        order: 2,
        name: 'Central Park & UES',
        dayLabel: 'Dia 3',
        coordinates: [40.7829, -73.9654],
        description: 'Metropolitan Museum (Met) e passeio de bicicleta no parque.',
      },
      {
        order: 3,
        name: 'SoHo & Greenwich Village',
        dayLabel: 'Dia 4',
        coordinates: [40.7233, -74.0030],
        description: 'Edifícios Cast-Iron, jazz bars e livrarias independentes.',
      },
      {
        order: 4,
        name: 'Brooklyn Bridge & DUMBO',
        dayLabel: 'Dia 5-7',
        coordinates: [40.7033, -73.9897],
        description: 'Vista icônica da ponte, Manhattan Bridge e orla do East River.',
      },
    ],
    transitLines: [
      {
        id: 'ny-subway-1',
        name: 'Broadway-7th Ave Line (1)',
        color: '#EE352E',
        positions: [
          [40.7829, -73.9654],
          [40.7580, -73.9855],
          [40.7233, -74.0030],
          [40.7040, -74.0130],
        ],
      },
      {
        id: 'ny-subway-l',
        name: 'Canarsie Line (L)',
        color: '#A7A9AC',
        dashArray: '5 5',
        positions: [
          [40.7400, -74.0020],
          [40.7350, -73.9900],
          [40.7200, -73.9600],
        ],
      },
    ],
    districts: [
      { name: 'Midtown Central', vibe: 'Teatros da Broadway & Miradouros', pois: '16 POIs mapeados' },
      { name: 'Central Park West', vibe: 'Natureza urbana & Grandes Museus', pois: '11 POIs mapeados' },
      { name: 'SoHo & West Village', vibe: 'Arquitetura histórica & Gastronomia', pois: '13 POIs mapeados' },
      { name: 'DUMBO & Brooklyn Heights', vibe: 'Skylines cinematográficos & Pizzas', pois: '8 POIs mapeados' },
    ],
    carbonEfficiency: '-61% CO₂ via Subway MTA',
    seasonContext: 'Outono Dourado • Clima Agradável 21°C',
  },
  rome: {
    id: 'rome',
    name: 'Roma, Itália',
    airportCode: 'FCO',
    regionName: 'Roma, Centro Storico & Trastevere',
    center: [41.895, 12.485],
    zoom: 13,
    bounds: [
      [41.86, 12.44],
      [41.93, 12.53],
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC2Y0YHGeh5Mjj5eoV6hQQCWdC15t7OzfbsqsZspTtrVYGuD4wszQu9PJER8gR9GGCyTb5sEMLUY6oLL_pkr_AkQnAlFDWpcyisErrk4Z0w6hkEEo3Ix0Gq39aGtsqsV-qcTa3qyzqzxafCGWygpkWLBFKd7LNgU_hrUyGB6swsmgUwYEacBNtzBvrvA7N8iTTzfIuvtR8HxLNAoHKqydqDlhYHry6Z7pK5roaVS20F',
    detectedNetwork: 'Metrô Linhas A & B + Bondes Elétricos Atac',
    transitBadges: [
      { label: 'MA', color: '#F3811C', textColor: '#ffffff' },
      { label: 'MB', color: '#0054A6', textColor: '#ffffff' },
      { label: 'T8', color: '#009540', textColor: '#ffffff' },
    ],
    pins: [
      {
        order: 1,
        name: 'Coliseu & Fórum Romano',
        dayLabel: 'Dia 1-2',
        coordinates: [41.8902, 12.4922],
        description: 'Monumento imponente do Império Romano e Arco de Constantino.',
      },
      {
        order: 2,
        name: 'Fontana di Trevi & Panteão',
        dayLabel: 'Dia 3',
        coordinates: [41.9009, 12.4833],
        description: 'Praças barrocas, gelato artesanal e cúpula de concreto romano.',
      },
      {
        order: 3,
        name: 'Vaticano & Basílica de S. Pedro',
        dayLabel: 'Dia 4',
        coordinates: [41.9029, 12.4534],
        description: 'Capela Sistina, Museus Vaticanos e praça monumental.',
      },
      {
        order: 4,
        name: 'Trastevere & Rio Tibre',
        dayLabel: 'Dia 5-7',
        coordinates: [41.8890, 12.4700],
        description: 'Ruas de paralelepípedos, trattorias históricas e cacio e pepe.',
      },
    ],
    transitLines: [
      {
        id: 'rome-metro-b',
        name: 'Metropolitana Linea B',
        color: '#0054A6',
        positions: [
          [41.9015, 12.5015], // Termini
          [41.8902, 12.4922], // Colosseo
          [41.8750, 12.4800], // Piramide
        ],
      },
      {
        id: 'rome-metro-a',
        name: 'Metropolitana Linea A',
        color: '#F3811C',
        dashArray: '6 4',
        positions: [
          [41.9029, 12.4534], // Ottaviano
          [41.9090, 12.4760], // Flaminio
          [41.9060, 12.4830], // Spagna
          [41.9015, 12.5015], // Termini
        ],
      },
    ],
    districts: [
      { name: 'Rione Monti & Colosseo', vibe: 'Arqueologia clássica & Enotecas', pois: '15 POIs mapeados' },
      { name: 'Centro Storico', vibe: 'Fontanas barrocas & Panteão', pois: '18 POIs mapeados' },
      { name: 'Borgo & Vaticano', vibe: 'Arte renascentista & Museus', pois: '10 POIs mapeados' },
      { name: 'Trastevere Antigo', vibe: 'Trattorias familiares & Piazzas', pois: '12 POIs mapeados' },
    ],
    carbonEfficiency: '-56% CO₂ via Metrô & Bondes',
    seasonContext: 'Primavera Mediterrânea • 22°C Ensolarado',
  },
  barcelona: {
    id: 'barcelona',
    name: 'Barcelona, Espanha',
    airportCode: 'BCN',
    regionName: 'Barcelona, Catalunha',
    center: [41.395, 2.165],
    zoom: 13,
    bounds: [
      [41.36, 2.12],
      [41.43, 2.22],
    ],
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCQAMFxb3iVLpi7C6aYYjDeklGg7h53Xb1bl1Jdh6-Ml9EmnEpfWtOcg1tJriQKyNjGF3anN0qLzv5Fw1d5JE1mTot1n98d9thFxe9aKuyz39e2MX-KEb8CUUdp5CmNTEIw_Gh2lpVnlt_4q_UBOvW_7KUW6tAyK92hpuApEkr739kGQh9DATYklRMDTlEnnoNziKwR3dpKrd9Ccv5DZLsUqG01AEceh7zE-JXZWi-K',
    detectedNetwork: 'TMB Metrô 8 Linhas + FGC Rodalies Integrados',
    transitBadges: [
      { label: 'L1', color: '#ED1B2F', textColor: '#ffffff' },
      { label: 'L3', color: '#00A651', textColor: '#ffffff' },
      { label: 'L5', color: '#0072CE', textColor: '#ffffff' },
    ],
    pins: [
      {
        order: 1,
        name: 'Sagrada Família',
        dayLabel: 'Dia 1-2',
        coordinates: [41.4036, 2.1744],
        description: 'Obra-prima de Antoni Gaudí com vitrais cromáticos e torres.',
      },
      {
        order: 2,
        name: 'Bairro Gótico & Born',
        dayLabel: 'Dia 3',
        coordinates: [41.3833, 2.1770],
        description: 'Catedral de Barcelona, ruelas medievais e tapas no El Born.',
      },
      {
        order: 3,
        name: 'Passeig de Gràcia & Casa Batlló',
        dayLabel: 'Dia 4',
        coordinates: [41.3916, 2.1649],
        description: 'Modernismo catalão de Gaudí com Casa Batlló e La Pedrera.',
      },
      {
        order: 4,
        name: 'Park Güell & Gràcia',
        dayLabel: 'Dia 5-7',
        coordinates: [41.4145, 2.1527],
        description: 'Mosaicos ondulantes de cerâmica e vista do Mar Mediterrâneo.',
      },
    ],
    transitLines: [
      {
        id: 'barca-l3',
        name: 'TMB Linha L3 (Verde)',
        color: '#00A651',
        positions: [
          [41.3833, 2.1770], // Liceu
          [41.3870, 2.1700], // Catalunya
          [41.3916, 2.1649], // Passeig de Gràcia
          [41.4080, 2.1530], // Lesseps (Park Güell)
        ],
      },
      {
        id: 'barca-l5',
        name: 'TMB Linha L5 (Azul)',
        color: '#0072CE',
        dashArray: '5 5',
        positions: [
          [41.3916, 2.1649], // Diagonal
          [41.4036, 2.1744], // Sagrada Família
          [41.4150, 2.1780], // Sant Pau
        ],
      },
    ],
    districts: [
      { name: 'Eixample & Gràcia', vibe: 'Modernismo catalão & Avenidas arborizadas', pois: '14 POIs mapeados' },
      { name: 'Barri Gòtic', vibe: 'História romana & Bares de tapas', pois: '11 POIs mapeados' },
      { name: 'El Born & Ciutadella', vibe: 'Boutiques artesanais & Parque verde', pois: '9 POIs mapeados' },
      { name: 'Barceloneta Orla', vibe: 'Brisa marinha & Frutos do mar', pois: '7 POIs mapeados' },
    ],
    carbonEfficiency: '-68% CO₂ via Metrô & TMB',
    seasonContext: 'Outono Mediterrâneo • 21°C com Brisa do Mar',
  },
};

export const NewTripPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { theme } = useTheme();
  const tileUrl = TILE_LAYERS[theme].url;
  const mapRef = useRef<L.Map | null>(null);

  // Active destination preset key (default Tokyo)
  const [cityKey, setCityKey] = useState<string>('tokyo');

  // Sync city key if query params exist (e.g. ?city=Paris or ?destination=Roma)
  useEffect(() => {
    const qCity = searchParams.get('city') || searchParams.get('destination');
    if (qCity) {
      const lower = qCity.toLowerCase();
      if (lower.includes('paris')) setCityKey('paris');
      else if (lower.includes('york') || lower.includes('ny')) setCityKey('newyork');
      else if (lower.includes('roma') || lower.includes('rome')) setCityKey('rome');
      else if (lower.includes('barcelona')) setCityKey('barcelona');
      else if (lower.includes('toquio') || lower.includes('tóquio') || lower.includes('tokyo')) setCityKey('tokyo');
    }
  }, [searchParams]);

  const currentPreset = DESTINATION_PRESETS[cityKey] || DESTINATION_PRESETS.tokyo;

  // Form states
  const [destinationInput, setDestinationInput] = useState(currentPreset.name);
  const [startDate, setStartDate] = useState('2026-11-15');
  const [endDate, setEndDate] = useState('2026-11-21');
  const [days, setDays] = useState(7);
  const [currency, setCurrency] = useState<'BRL' | 'USD' | 'EUR' | 'JPY'>('BRL');

  // Helper to add days to a date string YYYY-MM-DD
  const addDaysToDate = (dateStr: string, numDays: number) => {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + numDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Helper to format date range label
  const formatDateRangeLabel = (start: string, end: string) => {
    try {
      const s = new Date(start + 'T00:00:00');
      const e = new Date(end + 'T00:00:00');
      if (isNaN(s.getTime()) || isNaN(e.getTime())) return `${days} Dias`;
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      if (s.getMonth() === e.getMonth()) {
        return `${s.getDate()} a ${e.getDate()} de ${months[s.getMonth()]}`;
      }
      return `${s.getDate()} ${months[s.getMonth()]} a ${e.getDate()} ${months[e.getMonth()]}`;
    } catch {
      return `${days} Dias`;
    }
  };

  const getLuxurySubtitle = (key: string) => {
    switch (key) {
      case 'tokyo':
        return 'Ryokan 5★ & Omakase';
      case 'barcelona':
        return 'Hotéis 5★ & Tapas de Autor';
      case 'paris':
        return 'Hotéis 5★ & Alta Gastronomia';
      case 'rome':
        return 'Hotéis 5★ & Trattorias Gourmet';
      case 'nyc':
        return 'Hotéis 5★ & Michelin Dining';
      default:
        return 'Hotéis 5★ & Alta Gastronomia';
    }
  };

  const handleStartDateChange = (newStart: string) => {
    setStartDate(newStart);
    if (!newStart) return;
    const s = new Date(newStart + 'T00:00:00');
    const e = new Date(endDate + 'T00:00:00');
    if (isNaN(e.getTime()) || e < s) {
      const updatedEnd = addDaysToDate(newStart, Math.max(0, days - 1));
      setEndDate(updatedEnd);
    } else {
      const diffTime = e.getTime() - s.getTime();
      const diffDays = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1);
      setDays(diffDays);
    }
  };

  const handleEndDateChange = (newEnd: string) => {
    setEndDate(newEnd);
    if (!newEnd) return;
    const s = new Date(startDate + 'T00:00:00');
    const e = new Date(newEnd + 'T00:00:00');
    if (!isNaN(s.getTime()) && !isNaN(e.getTime()) && e >= s) {
      const diffTime = e.getTime() - s.getTime();
      const diffDays = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1);
      setDays(diffDays);
    }
  };

  const handleDaysStepper = (newDays: number) => {
    const validDays = Math.max(1, newDays);
    setDays(validDays);
    if (startDate) {
      setEndDate(addDaysToDate(startDate, validDays - 1));
    }
  };
  const [budgetProfile, setBudgetProfile] = useState<'budget' | 'comfort' | 'luxury'>('comfort');
  const [adults, setAdults] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [interests, setInterests] = useState<string[]>([
    'Cultura & Museus',
    'Gastronomia Local',
    'Caminhadas & Miradouros',
  ]);
  const [pace, setPace] = useState<'tranquilo' | 'moderado' | 'intenso'>('moderado');
  const [prioritizeRail, setPrioritizeRail] = useState(true);
  const [walkUpTo15, setWalkUpTo15] = useState(true);
  const [allowRideOver20, setAllowRideOver20] = useState(true);

  // Selected Pin on map
  const [selectedPinOrder, setSelectedPinOrder] = useState<number | null>(null);

  // Agent Orchestrator simulation state
  const [agentStep, setAgentStep] = useState<number>(3); // 1, 2, 3 (running), 4 (done)
  const [agentElapsed, setAgentElapsed] = useState<number>(1.4);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Handle switching city presets
  const handleSelectCityPreset = (key: string) => {
    setCityKey(key);
    const p = DESTINATION_PRESETS[key];
    if (p) {
      setDestinationInput(p.name);
      setSelectedPinOrder(null);
      // Fit map bounds
      if (mapRef.current) {
        mapRef.current.fitBounds(p.bounds, { padding: [30, 30], duration: 0.8 });
      }
    }
  };

  // Keep destination input in sync if user changes preset
  useEffect(() => {
    setDestinationInput(currentPreset.name);
  }, [cityKey, currentPreset.name]);

  // Currency exchange rates for dynamic recalculations
  const currencyRates = {
    BRL: { symbol: 'R$', rate: 1, daily: { budget: 380, comfort: 850, luxury: 2400 } },
    USD: { symbol: '$', rate: 0.18, daily: { budget: 68, comfort: 153, luxury: 432 } },
    EUR: { symbol: '€', rate: 0.16, daily: { budget: 61, comfort: 136, luxury: 384 } },
    JPY: { symbol: '¥', rate: 27.5, daily: { budget: 10450, comfort: 23375, luxury: 66000 } },
  };

  const currInfo = currencyRates[currency];
  const dailyCost = currInfo.daily[budgetProfile];
  const totalCost = dailyCost * days * adults;

  const formatCost = (val: number) => {
    return `${currInfo.symbol} ${val.toLocaleString('pt-BR')}`;
  };

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  // Live Agent Simulation Run & Backend Generation
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setAgentStep(1);
    setAgentElapsed(0.2);

    const startTime = Date.now();
    const timer = setInterval(() => {
      setAgentElapsed(Number(((Date.now() - startTime) / 1000).toFixed(1)));
    }, 100);

    const step2Timer = setTimeout(() => setAgentStep(2), 350);
    const step3Timer = setTimeout(() => setAgentStep(3), 750);

    // Map style type
    const styleType = interests.some((i) => i.toLowerCase().includes('gastronomia'))
      ? 'gastronomic'
      : interests.some((i) => i.toLowerCase().includes('caminhada'))
      ? 'adventure'
      : interests.some((i) => i.toLowerCase().includes('parques'))
      ? 'relax'
      : 'cultural';

    // Map pace
    const stylePace = pace === 'tranquilo' ? 'slow' : pace === 'intenso' ? 'fast' : 'balanced';

    // Map budget tier
    const budgetTier = budgetProfile === 'budget' ? 'backpacker' : budgetProfile === 'luxury' ? 'luxury' : 'moderate';

    const payload = {
      destination: destinationInput.trim() || currentPreset.name,
      days: days,
      budget: {
        amount: totalCost,
        currency: currency,
        tier: budgetTier,
      },
      style: {
        type: styleType,
        pace: stylePace,
      },
      travelersCount: Math.max(1, adults + childrenCount),
      specialInterests: interests,
      departureDate: startDate || undefined,
    };

    let generatedItinerary: Itinerary | null = null;

    try {
      const response = await fetch('/api/itinerary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const json = await response.json();
        if (json.success && json.data) {
          generatedItinerary = json.data;
        }
      }
    } catch (err) {
      console.warn('Orquestrador backend offline ou demorado, acionando fallback inteligente:', err);
    }

    clearTimeout(step2Timer);
    clearTimeout(step3Timer);
    setAgentStep(4);

    let targetTripId: string;
    if (generatedItinerary) {
      targetTripId = generatedItinerary.id;
      try {
        const rawSaved = localStorage.getItem('travecto_saved_itineraries');
        const savedMap = rawSaved ? JSON.parse(rawSaved) : {};
        savedMap[generatedItinerary.id] = generatedItinerary;
        localStorage.setItem('travecto_saved_itineraries', JSON.stringify(savedMap));

        const rawTrips = localStorage.getItem('travecto_dashboard_trips');
        const existingTrips = rawTrips ? JSON.parse(rawTrips) : [];
        const stopsCount = generatedItinerary.days.reduce(
          (acc, d) => acc + d.morning.length + d.afternoon.length + d.evening.length,
          0
        );
        const foodSpotsCount = generatedItinerary.days.reduce(
          (acc, d) =>
            acc +
            [...d.morning, ...d.afternoon, ...d.evening].filter((a) => a.kind === 'meal').length,
          0
        );

        const newDashboardTrip = {
          id: generatedItinerary.id,
          title: generatedItinerary.title || `${destinationInput} - Roteiro Completo`,
          dateBadge: 'Novo Roteiro',
          isDateBadgePulse: true,
          airportCode: currentPreset.airportCode || 'TRIP',
          dateRange: formatDateRangeLabel(startDate, endDate),
          imageUrl: currentPreset.imageUrl,
          imageAlt: destinationInput,
          status: 'upcoming' as const,
          days: generatedItinerary.days.length,
          stops: stopsCount || days * 4,
          foodSpots: foodSpotsCount || Math.round(days * 2),
          passes: [
            {
              name: currentPreset.detectedNetwork.split('+')[0].trim() || 'Transporte Urbano',
              dotColor: 'bg-secondary',
            },
          ],
          budgetLabel: 'Orçamento Estimado',
          budgetValue: formatCost(totalCost),
          budgetSub: `${formatCost(dailyCost)} / dia por pessoa`,
          budgetHighlightClass: 'text-primary',
          primaryActionLabel: 'Abrir Roteiro',
          primaryActionIcon: 'explore',
          primaryActionClass: 'bg-primary hover:bg-primary/90 text-on-primary',
        };

        localStorage.setItem(
          'travecto_dashboard_trips',
          JSON.stringify([newDashboardTrip, ...existingTrips.filter((t: any) => t.id !== newDashboardTrip.id)])
        );
      } catch (saveErr) {
        console.error('Erro ao persistir itinerário gerado:', saveErr);
      }
    } else {
      targetTripId = `trip-${cityKey}-${Date.now()}`;
      try {
        const rawTrips = localStorage.getItem('travecto_dashboard_trips');
        const existingTrips = rawTrips ? JSON.parse(rawTrips) : [];
        const fallbackTrip = {
          id: targetTripId,
          title: `${destinationInput} - Roteiro Completo`,
          dateBadge: 'Novo Roteiro',
          isDateBadgePulse: true,
          airportCode: currentPreset.airportCode,
          dateRange: formatDateRangeLabel(startDate, endDate),
          imageUrl: currentPreset.imageUrl,
          imageAlt: destinationInput,
          status: 'upcoming' as const,
          days: days,
          stops: currentPreset.pins.length * 3,
          foodSpots: Math.round(days * 2.5),
          passes: [{ name: currentPreset.detectedNetwork.split('+')[0].trim(), dotColor: 'bg-secondary' }],
          budgetLabel: 'Orçamento Estimado',
          budgetValue: formatCost(totalCost),
          budgetSub: `${formatCost(dailyCost)} / dia por pessoa`,
          budgetHighlightClass: 'text-primary',
          primaryActionLabel: 'Abrir Roteiro',
          primaryActionIcon: 'explore',
          primaryActionClass: 'bg-primary hover:bg-primary/90 text-on-primary',
        };
        localStorage.setItem('travecto_dashboard_trips', JSON.stringify([fallbackTrip, ...existingTrips]));
      } catch (err) {
        console.error('Falha ao salvar fallback no localStorage:', err);
      }
    }

    clearInterval(timer);
    setIsSubmitting(false);
    setSubmitSuccess(true);

    setTimeout(() => {
      navigate(`/app/viagens/${targetTripId}`);
    }, 1000);
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen">
      {/* Sidebar */}
      <DashboardSidebar currentPath="new-trip" />

      {/* Main Content Area */}
      <div className="pl-64">
        {/* Header */}
        <DashboardHeader />

        <main className="relative pt-16 bg-surface w-full min-h-screen">
          <div className="flex flex-col w-full">
            <div className="w-full px-space-base py-space-md lg:px-space-xl lg:py-space-lg max-w-[1600px] mx-auto">
              {/* ========================================================================= */}
              {/* TOP ACTION BREADCRUMB & SYSTEM STATE BAR                                  */}
              {/* ========================================================================= */}
              <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-lg">
                <div className="flex items-center gap-space-xs font-body-sm text-on-surface-variant">
                  <span onClick={() => navigate('/app')} className="hover:text-primary cursor-pointer transition-colors">
                    Workspace
                  </span>
                  <span>/</span>
                  <span onClick={() => navigate('/app')} className="hover:text-primary cursor-pointer transition-colors">
                    Viagens
                  </span>
                  <span>/</span>
                  <span className="text-primary font-semibold">Novo Planejamento Orquestrado</span>
                </div>
                <div className="flex items-center gap-space-sm">
                  <div className="inline-flex items-center gap-space-xs bg-surface-container-high px-space-sm py-1 rounded-full border border-surface-container">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                    <span className="font-label-data-sm text-label-data-sm text-on-surface">
                      LLM Multi-Agent: <strong className="text-secondary font-semibold">GTFS &amp; RAG Live</strong>
                    </span>
                  </div>
                  <div className="hidden sm:inline-flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1 rounded-full font-label-data-sm text-label-data-sm text-on-surface-variant border border-surface-container">
                    <span className="material-symbols-outlined text-sm text-primary">hub</span>
                    <span>{currentPreset.regionName} (v4.8)</span>
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* MASTER SPLIT VIEW CONTAINER (7 Cols Form / 5 Cols Map)                    */}
              {/* ========================================================================= */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                {/* --------------------------------------------------------------------- */}
                {/* LEFT COLUMN: PRO INTELLIGENT FORM & ORCHESTRATOR (7 Cols)              */}
                {/* --------------------------------------------------------------------- */}
                <section className="lg:col-span-7 flex flex-col gap-space-lg min-w-0">
                  {/* Header Panel */}
                  <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden border border-surface-container">
                    <div className="absolute -right-16 -top-16 w-56 h-56 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex items-center gap-space-xs text-primary font-badge-transit text-badge-transit uppercase tracking-widest mb-1">
                      <span className="material-symbols-outlined text-base">auto_awesome</span>
                      <span>Bespoke Travel Engine</span>
                    </div>
                    <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                      Novo Planejamento de Viagem
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
                      Nossos agentes autônomos de IA e APIs de trânsito em tempo real calcularão conexões ponto a ponto, orçamento e ritmo urbano em poucos segundos.
                    </p>
                  </div>

                  {/* Form Container */}
                  <form className="flex flex-col gap-space-md" onSubmit={handleFormSubmit}>
                    {/* DESTINATION BLOCK */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-sm border border-surface-container">
                      <div className="flex items-center justify-between">
                        <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs" htmlFor="destination-input">
                          <span className="material-symbols-outlined text-primary text-xl">location_on</span>
                          Destino Principal
                        </label>
                        <span className="font-label-data-sm text-label-data-sm text-secondary bg-secondary-fixed/30 px-space-xs py-0.5 rounded">
                          Map Tile: High Density
                        </span>
                      </div>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-space-sm text-primary pointer-events-none">search</span>
                        <input
                          className="w-full bg-surface-container-low focus:bg-surface-container-lowest pl-11 pr-24 py-3 rounded-lg font-body-lg text-body-lg text-on-surface outline-none transition-all shadow-inner focus:shadow-md border border-surface-container"
                          id="destination-input"
                          placeholder="Ex: Tóquio, Paris, Roma..."
                          type="text"
                          value={destinationInput}
                          onChange={(e) => {
                            setDestinationInput(e.target.value);
                            const val = e.target.value.toLowerCase();
                            if (val.includes('paris')) setCityKey('paris');
                            else if (val.includes('york') || val.includes('nova york')) setCityKey('newyork');
                            else if (val.includes('roma') || val.includes('rome')) setCityKey('rome');
                            else if (val.includes('barcelona')) setCityKey('barcelona');
                            else if (val.includes('tóquio') || val.includes('toquio') || val.includes('tokyo')) setCityKey('tokyo');
                          }}
                        />
                        <div className="absolute right-space-sm flex items-center gap-1">
                          <span className="bg-surface-container px-2 py-0.5 rounded font-label-data-sm text-label-data-sm text-on-surface-variant uppercase font-bold">
                            {currentPreset.airportCode}
                          </span>
                        </div>
                      </div>

                      {/* Quick Pill Suggestions with real spatial switching */}
                      <div className="flex flex-wrap items-center gap-space-xs pt-1">
                        <span className="font-body-sm text-body-sm text-outline mr-1">Sugestões:</span>
                        {[
                          { key: 'tokyo', label: 'Tóquio, Japão' },
                          { key: 'paris', label: 'Paris, França' },
                          { key: 'newyork', label: 'Nova York, EUA' },
                          { key: 'rome', label: 'Roma, Itália' },
                          { key: 'barcelona', label: 'Barcelona, Espanha' },
                        ].map((city) => {
                          const isActive = cityKey === city.key;
                          return (
                            <button
                              key={city.key}
                              type="button"
                              onClick={() => handleSelectCityPreset(city.key)}
                              className={`px-3 py-1 rounded-full font-label-data-sm text-label-data-sm font-semibold transition flex items-center gap-1 cursor-pointer ${
                                isActive
                                  ? 'bg-primary/10 text-primary border border-primary/30 shadow-sm'
                                  : 'bg-surface-container-high hover:bg-surface-container text-on-surface-variant border border-transparent'
                              }`}
                            >
                              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>}
                              {city.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* DATES & DURATION AUTOMATIC CALCULATION */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md">
                      {/* Date Selectors: Ida e Volta */}
                      <div className="md:col-span-8 bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col justify-between border border-surface-container gap-space-sm">
                        <div className="flex items-center justify-between">
                          <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-primary text-xl">date_range</span>
                            Período da Viagem
                          </label>
                          <span className="font-label-data-sm text-label-data-sm text-primary font-bold bg-primary-fixed text-on-primary-fixed px-2.5 py-0.5 rounded-full">
                            {formatDateRangeLabel(startDate, endDate)}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                          {/* Data de Ida */}
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm text-secondary">flight_takeoff</span>
                              Data de Ida (Partida)
                            </span>
                            <input
                              type="date"
                              value={startDate}
                              onChange={(e) => handleStartDateChange(e.target.value)}
                              className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-headline-sm text-headline-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                            />
                          </div>

                          {/* Data de Volta */}
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold text-on-surface-variant flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm text-primary">flight_land</span>
                              Data de Retorno (Volta)
                            </span>
                            <input
                              type="date"
                              value={endDate}
                              min={startDate}
                              onChange={(e) => handleEndDateChange(e.target.value)}
                              className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-headline-sm text-headline-sm focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1 border-t border-surface-container/50">
                          <span>{currentPreset.seasonContext}</span>
                          <span className="text-secondary font-medium">Duração calculada automaticamente</span>
                        </div>
                      </div>

                      {/* Fast Days Stepper */}
                      <div className="md:col-span-4 bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col justify-between border border-surface-container">
                        <div className="flex items-center justify-between mb-space-xs">
                          <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-1">
                            <span className="material-symbols-outlined text-base text-tertiary">timelapse</span>
                            Duração
                          </label>
                          <span className="font-label-data-sm text-label-data-sm text-outline">Total de dias</span>
                        </div>
                        <div className="flex items-center justify-between bg-surface-container-low p-2 rounded-lg border border-surface-container">
                          <button
                            type="button"
                            onClick={() => handleDaysStepper(days - 1)}
                            className="w-9 h-9 rounded-md bg-surface-container-lowest hover:bg-surface-container-high text-on-surface flex items-center justify-center transition shadow-sm font-headline-md leading-none select-none cursor-pointer"
                            title="Diminuir 1 dia"
                          >
                            -
                          </button>
                          <div className="flex flex-col items-center">
                            <span className="font-headline-md text-headline-md text-primary font-bold">{days}</span>
                            <span className="font-badge-transit text-badge-transit text-on-surface-variant uppercase tracking-wider font-semibold">
                              {days === 1 ? 'Diária' : 'Diárias'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDaysStepper(days + 1)}
                            className="w-9 h-9 rounded-md bg-surface-container-lowest hover:bg-surface-container-high text-on-surface flex items-center justify-center transition shadow-sm font-headline-md leading-none select-none cursor-pointer"
                            title="Aumentar 1 dia"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* BUDGET & CURRENCY ROW */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-md border border-surface-container">
                      <div className="flex flex-wrap items-center justify-between gap-space-sm">
                        <div className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-primary text-xl">payments</span>
                          <label className="font-headline-sm text-headline-sm text-on-surface">Orçamento por Pessoa</label>
                        </div>
                        {/* Currency Segmented */}
                        <div className="inline-flex bg-surface-container p-1 rounded-lg">
                          {(['BRL', 'USD', 'EUR', 'JPY'] as const).map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setCurrency(c)}
                              className={`px-2.5 py-1 rounded-md font-label-data-sm text-label-data-sm transition cursor-pointer ${
                                currency === c
                                  ? 'bg-surface-container-lowest shadow-sm font-bold text-on-surface'
                                  : 'hover:bg-surface-container-high text-on-surface-variant'
                              }`}
                            >
                              {c} {c === 'BRL' ? '(R$)' : c === 'USD' ? '($)' : c === 'EUR' ? '(€)' : '(¥)'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Profile Cards Selection */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                        <div
                          onClick={() => setBudgetProfile('budget')}
                          className={`p-space-sm rounded-lg cursor-pointer transition flex flex-col gap-1 border ${
                            budgetProfile === 'budget'
                              ? 'bg-primary/10 border-primary shadow-sm'
                              : 'bg-surface-container-low hover:bg-surface-container border-transparent'
                          }`}
                        >
                          <span className="font-body-md text-body-md font-semibold text-on-surface">Econômico</span>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">Hostels &amp; Street Food</span>
                          <span className="font-label-data-md text-label-data-md text-outline mt-1">
                            ~{formatCost(currInfo.daily.budget)}/dia
                          </span>
                        </div>

                        <div
                          onClick={() => setBudgetProfile('comfort')}
                          className={`p-space-sm rounded-lg cursor-pointer transition flex flex-col gap-1 relative overflow-hidden border ${
                            budgetProfile === 'comfort'
                              ? 'bg-primary/10 border-primary shadow-sm'
                              : 'bg-surface-container-low hover:bg-surface-container border-transparent'
                          }`}
                        >
                          {budgetProfile === 'comfort' && (
                            <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"></div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="font-body-md text-body-md font-bold text-primary">Conforto Balanceado</span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface">Hotéis 3-4★ &amp; Bistrôs</span>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="font-headline-sm text-headline-sm font-bold text-primary">
                              {formatCost(currInfo.daily.comfort)}
                            </span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">/dia</span>
                          </div>
                        </div>

                        <div
                          onClick={() => setBudgetProfile('luxury')}
                          className={`p-space-sm rounded-lg cursor-pointer transition flex flex-col gap-1 border ${
                            budgetProfile === 'luxury'
                              ? 'bg-primary/10 border-primary shadow-sm'
                              : 'bg-surface-container-low hover:bg-surface-container border-transparent'
                          }`}
                        >
                          <span className="font-body-md text-body-md font-semibold text-on-surface">Luxo / Exclusivo</span>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">
                            {getLuxurySubtitle(cityKey)}
                          </span>
                          <span className="font-label-data-md text-label-data-md text-outline mt-1">
                            ~{formatCost(currInfo.daily.luxury)}/dia
                          </span>
                        </div>
                      </div>

                      {/* Slider Bar Context */}
                      <div className="flex flex-col gap-1 pt-1">
                        <div className="flex justify-between font-label-data-sm text-label-data-sm text-on-surface-variant">
                          <span>Alocação flexível calculada ({adults} {adults > 1 ? 'adultos' : 'adulto'})</span>
                          <span className="text-secondary font-semibold">
                            Total estimado: {formatCost(totalCost)} ({days} dias)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{
                              width: budgetProfile === 'budget' ? '30%' : budgetProfile === 'comfort' ? '54%' : '88%',
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* TRAVELERS STEPPER */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-sm border border-surface-container">
                      <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary text-xl">group</span>
                        Viajantes
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                        <div className="bg-surface-container-low p-space-sm rounded-lg flex items-center justify-between border border-surface-container">
                          <div>
                            <div className="font-body-md text-body-md font-semibold text-on-surface">Adultos</div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant">Idade 12+</div>
                          </div>
                          <div className="flex items-center gap-space-sm">
                            <button
                              type="button"
                              onClick={() => setAdults(Math.max(1, adults - 1))}
                              className="w-8 h-8 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-headline-sm text-headline-sm text-on-surface w-6 text-center">{adults}</span>
                            <button
                              type="button"
                              onClick={() => setAdults(adults + 1)}
                              className="w-8 h-8 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="bg-surface-container-low p-space-sm rounded-lg flex items-center justify-between border border-surface-container">
                          <div>
                            <div className="font-body-md text-body-md font-semibold text-on-surface">Crianças</div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant">Idade 0 a 11</div>
                          </div>
                          <div className="flex items-center gap-space-sm">
                            <button
                              type="button"
                              onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                              disabled={childrenCount === 0}
                              className={`w-8 h-8 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm ${
                                childrenCount === 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                              }`}
                            >
                              -
                            </button>
                            <span className="font-headline-sm text-headline-sm text-on-surface w-6 text-center">{childrenCount}</span>
                            <button
                              type="button"
                              onClick={() => setChildrenCount(childrenCount + 1)}
                              className="w-8 h-8 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold shadow-sm cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* TRAVEL STYLE (Multi-select pills) */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-sm border border-surface-container">
                      <div className="flex items-center justify-between">
                        <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-primary text-xl">palette</span>
                          Estilo de Viagem &amp; Interesses
                        </label>
                        <span className="font-body-sm text-body-sm text-primary font-medium">
                          {interests.length} selecionados
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Cultura & Museus', icon: 'museum' },
                          { label: 'Gastronomia Local', icon: 'ramen_dining' },
                          { label: 'Caminhadas & Miradouros', icon: 'hiking' },
                          { label: 'Compras & Cafés', icon: 'shopping_bag' },
                          { label: 'Vida Noturna', icon: 'nightlife' },
                          { label: 'Parques & Templos', icon: 'park' },
                        ].map((item) => {
                          const isSelected = interests.includes(item.label);
                          return (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => toggleInterest(item.label)}
                              className={`h-9 px-3.5 rounded-full font-body-md text-body-md font-medium flex items-center gap-1.5 transition cursor-pointer ${
                                isSelected
                                  ? 'bg-primary text-on-primary shadow-sm'
                                  : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant border border-surface-container'
                              }`}
                            >
                              <span className="material-symbols-outlined text-base">{item.icon}</span>
                              {item.label}
                              {isSelected && <span className="material-symbols-outlined text-sm">check</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* TRIP PACE (Segmented) */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-sm border border-surface-container">
                      <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary text-xl">speed</span>
                        Ritmo de Deslocamento Urbano
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-surface-container-low p-1.5 rounded-xl border border-surface-container">
                        <div
                          onClick={() => setPace('tranquilo')}
                          className={`p-space-sm rounded-lg cursor-pointer transition text-center flex flex-col items-center ${
                            pace === 'tranquilo'
                              ? 'bg-surface-container-lowest shadow-sm'
                              : 'hover:bg-surface-container-lowest/60'
                          }`}
                        >
                          <span className={`font-headline-sm text-headline-sm ${pace === 'tranquilo' ? 'text-primary font-bold' : 'text-on-surface'}`}>
                            Tranquilo
                          </span>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">2-3 paradas / dia</span>
                        </div>
                        <div
                          onClick={() => setPace('moderado')}
                          className={`p-space-sm rounded-lg cursor-pointer transition text-center flex flex-col items-center ${
                            pace === 'moderado'
                              ? 'bg-surface-container-lowest shadow-sm'
                              : 'hover:bg-surface-container-lowest/60'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <span className={`font-headline-sm text-headline-sm ${pace === 'moderado' ? 'text-primary font-bold' : 'text-on-surface'}`}>
                              Moderado
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface">4-5 paradas / dia</span>
                        </div>
                        <div
                          onClick={() => setPace('intenso')}
                          className={`p-space-sm rounded-lg cursor-pointer transition text-center flex flex-col items-center ${
                            pace === 'intenso'
                              ? 'bg-surface-container-lowest shadow-sm'
                              : 'hover:bg-surface-container-lowest/60'
                          }`}
                        >
                          <span className={`font-headline-sm text-headline-sm ${pace === 'intenso' ? 'text-primary font-bold' : 'text-on-surface'}`}>
                            Intenso
                          </span>
                          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">6+ paradas (Hardcore)</span>
                        </div>
                      </div>
                    </div>

                    {/* MOBILITY PREFERENCES */}
                    <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm flex flex-col gap-space-sm border border-surface-container">
                      <label className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary text-xl">directions_transit</span>
                        Políticas de Mobilidade Inteligente
                      </label>
                      <div className="flex flex-col gap-2.5">
                        <label className="flex items-center gap-space-sm p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition border border-surface-container">
                          <input
                            type="checkbox"
                            checked={prioritizeRail}
                            onChange={(e) => setPrioritizeRail(e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                          />
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md font-semibold text-on-surface">
                              Priorizar Metrô &amp; Malha de Trilhos
                            </span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">
                              Conexões rápidas com transferências mínimas (≤ 1 baldeação).
                            </span>
                          </div>
                        </label>

                        <label className="flex items-center gap-space-sm p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition border border-surface-container">
                          <input
                            type="checkbox"
                            checked={walkUpTo15}
                            onChange={(e) => setWalkUpTo15(e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                          />
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md font-semibold text-on-surface">
                              Gostar de caminhar a pé até 15 min
                            </span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">
                              Conecta bairros vizinhos para evitar esperas e descobrir ruelas pitorescas.
                            </span>
                          </div>
                        </label>

                        <label className="flex items-center gap-space-sm p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition border border-surface-container">
                          <input
                            type="checkbox"
                            checked={allowRideOver20}
                            onChange={(e) => setAllowRideOver20(e.target.checked)}
                            className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                          />
                          <div className="flex flex-col">
                            <span className="font-body-md text-body-md font-semibold text-on-surface">
                              Permitir Uber / Táxi quando poupar &gt; 20 min
                            </span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">
                              Aciona rotas expressas automáticas em deslocamentos noturnos ou de última milha.
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* HIGHLIGHTED AI AGENTS ORCHESTRATION CARD */}
                    <div className="bg-gradient-to-b from-surface-container-lowest to-surface-container-low p-space-lg rounded-2xl shadow-xl relative overflow-hidden border border-surface-container">
                      {/* Glowing Ambient Accent */}
                      <div className="absolute -top-24 -right-24 w-60 h-60 bg-primary/15 rounded-full blur-3xl pointer-events-none"></div>
                      <div className="flex items-center justify-between pb-space-sm mb-space-sm border-b border-surface-container">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                            <span className="material-symbols-outlined text-lg animate-spin" style={{ animationDuration: '3s' }}>
                              settings_suggest
                            </span>
                          </div>
                          <div>
                            <h2 className="font-headline-sm text-headline-sm text-on-surface">
                              Orquestrador Multi-Agentes de IA
                            </h2>
                            <p className="font-body-sm text-body-sm text-on-surface-variant">
                              Síntese contextual em tempo de execução
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-space-xs bg-surface-container px-3 py-1 rounded-full font-label-data-sm text-label-data-sm text-primary font-bold border border-surface-container">
                          <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                          <span>{agentElapsed.toFixed(1)}s decorridos</span>
                        </div>
                      </div>

                      {/* Agent Nodes Progress Checklist */}
                      <div className="flex flex-col gap-2.5 font-label-data-md text-label-data-md">
                        {/* Agent 1 */}
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest shadow-sm border border-surface-container">
                          <div className="flex items-center gap-space-sm min-w-0">
                            <div className="w-5 h-5 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center flex-shrink-0">
                              <span className="material-symbols-outlined text-sm font-bold">check</span>
                            </div>
                            <span className="text-on-surface truncate">
                              Agent 1: Ingestão de Geografia &amp; Malha GTFS de {currentPreset.name.split(',')[0]}
                            </span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold ml-2 flex-shrink-0">
                            120ms
                          </span>
                        </div>

                        {/* Agent 2 */}
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest shadow-sm border border-surface-container">
                          <div className="flex items-center gap-space-sm min-w-0">
                            <div className="w-5 h-5 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center flex-shrink-0">
                              <span className="material-symbols-outlined text-sm font-bold">check</span>
                            </div>
                            <span className="text-on-surface truncate">
                              Agent 2: RAG Vector Search em 4.200 avaliações culinárias &amp; culturais
                            </span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold ml-2 flex-shrink-0">
                            340ms
                          </span>
                        </div>

                        {/* Agent 3 */}
                        <div
                          className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                            agentStep >= 3
                              ? 'bg-primary/10 shadow-inner border-primary/30'
                              : 'bg-surface-container-lowest border-surface-container'
                          }`}
                        >
                          <div className="flex items-center gap-space-sm min-w-0">
                            {agentStep > 3 ? (
                              <div className="w-5 h-5 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-sm font-bold">check</span>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0 animate-spin">
                                <span className="material-symbols-outlined text-sm">sync</span>
                              </div>
                            )}
                            <span className="text-primary font-semibold truncate">
                              Agent 3: Otimizador de Rotas TSP &amp; {currentPreset.detectedNetwork.split('+')[0]}
                            </span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-primary font-bold ml-2 flex-shrink-0">
                            {agentStep > 3 ? '410ms' : 'Calculando...'}
                          </span>
                        </div>

                        {/* Agent 4 */}
                        <div
                          className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${
                            agentStep === 4
                              ? 'bg-secondary/10 border-secondary/30'
                              : 'bg-surface-container-low opacity-60 border-surface-container'
                          }`}
                        >
                          <div className="flex items-center gap-space-sm min-w-0">
                            {agentStep === 4 ? (
                              <div className="w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-sm font-bold">check</span>
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-surface-dim text-on-surface-variant flex items-center justify-center flex-shrink-0">
                                <span className="material-symbols-outlined text-sm">hourglass_empty</span>
                              </div>
                            )}
                            <span className="text-on-surface-variant truncate">
                              Agent 4: Câmbio {currency} ao vivo &amp; Forecast Climático Sazonal
                            </span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-outline ml-2 flex-shrink-0">
                            {agentStep === 4 ? '95ms' : 'Aguardando'}
                          </span>
                        </div>
                      </div>

                      {/* Skeleton Previews */}
                      <div className="mt-space-md pt-space-sm flex flex-col gap-2 border-t border-surface-container">
                        <div className="flex items-center justify-between">
                          <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                            Previsão Sequencial (Hub {currentPreset.pins[0].name} ➔ {currentPreset.pins[1].name})
                          </span>
                          <span className="font-label-data-sm text-label-data-sm text-primary flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                            Streaming tokens...
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="h-16 rounded-lg bg-surface-container-highest animate-pulse p-2 flex flex-col justify-between">
                            <div className="w-2/3 h-2.5 bg-primary/20 rounded"></div>
                            <div className="w-full h-2 bg-outline-variant/40 rounded"></div>
                          </div>
                          <div
                            className="h-16 rounded-lg bg-surface-container-highest animate-pulse p-2 flex flex-col justify-between"
                            style={{ animationDelay: '150ms' }}
                          >
                            <div className="w-3/4 h-2.5 bg-primary/20 rounded"></div>
                            <div className="w-4/5 h-2 bg-outline-variant/40 rounded"></div>
                          </div>
                          <div
                            className="h-16 rounded-lg bg-surface-container-highest animate-pulse p-2 flex flex-col justify-between"
                            style={{ animationDelay: '300ms' }}
                          >
                            <div className="w-1/2 h-2.5 bg-primary/20 rounded"></div>
                            <div className="w-3/4 h-2 bg-outline-variant/40 rounded"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Primary Submit Action */}
                    <div className="sticky bottom-4 z-30 pt-space-xs">
                      <button
                        className={`w-full py-4 px-space-lg rounded-xl font-headline-md text-headline-md flex items-center justify-center gap-space-sm shadow-xl hover:shadow-2xl active:scale-[0.99] transition-all group cursor-pointer ${
                          submitSuccess
                            ? 'bg-secondary text-on-secondary'
                            : isSubmitting
                            ? 'bg-primary text-on-primary opacity-80 pointer-events-none'
                            : 'bg-primary text-on-primary hover:bg-primary-container'
                        }`}
                        type="submit"
                      >
                        {submitSuccess ? (
                          <>
                            <span className="material-symbols-outlined text-2xl">check_circle</span>
                            <span>Roteiro Criado com Sucesso! Redirecionando...</span>
                          </>
                        ) : isSubmitting ? (
                          <>
                            <span className="material-symbols-outlined text-2xl animate-spin">refresh</span>
                            <span>Sintetizando Roteiro Definitivo...</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-2xl group-hover:rotate-12 transition-transform">
                              rocket_launch
                            </span>
                            <span>Gerar Roteiro Completo com IA</span>
                            <kbd className="hidden sm:inline-flex bg-on-primary/20 text-on-primary px-2 py-0.5 rounded font-label-data-sm text-label-data-sm uppercase">
                              ↵ Enter
                            </kbd>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </section>

                {/* --------------------------------------------------------------------- */}
                {/* RIGHT COLUMN: INTERACTIVE SIMULATION MAP & DISTRICT ENGINE (5 Cols)    */}
                {/* --------------------------------------------------------------------- */}
                <aside className="lg:col-span-5 flex flex-col gap-space-md sticky top-20">
                  {/* Live City Summary & Imagery Header */}
                  <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden flex flex-col border border-surface-container">
                    <div className="relative h-44 w-full bg-surface-container">
                      <img
                        className="w-full h-full object-cover transition-all duration-700"
                        alt={currentPreset.regionName}
                        src={currentPreset.imageUrl}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent"></div>
                      <div className="absolute top-space-sm left-space-sm flex items-center gap-1.5 bg-surface-container-lowest/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm border border-surface-container">
                        <span className="w-2 h-2 rounded-full bg-secondary"></span>
                        <span className="font-label-data-sm text-label-data-sm font-bold text-on-surface">
                          {currentPreset.regionName}
                        </span>
                      </div>
                      <div className="absolute bottom-space-sm left-space-base right-space-base flex items-end justify-between">
                        <div>
                          <span className="font-badge-transit text-badge-transit text-primary uppercase font-bold tracking-wider">
                            Simulação Espacial
                          </span>
                          <h3 className="font-headline-lg text-headline-lg text-on-surface leading-tight">
                            Distritos Selecionados
                          </h3>
                        </div>
                        <div className="bg-primary text-on-primary px-2.5 py-1 rounded-lg font-label-data-sm text-label-data-sm font-semibold">
                          {currentPreset.pins.length} Hubs Ativos
                        </div>
                      </div>
                    </div>

                    {/* MAP CONTAINER REAL LEAFLET */}
                    <div className="p-space-base flex flex-col gap-space-sm">
                      {/* Leaflet Interactive Map View */}
                      <div className="relative w-full h-[440px] rounded-xl overflow-hidden shadow-inner bg-surface-container border border-surface-container">
                        <MapContainer
                          center={currentPreset.center}
                          zoom={currentPreset.zoom}
                          zoomControl={false}
                          className="w-full h-full"
                          ref={(instance) => {
                            if (instance) mapRef.current = instance;
                          }}
                        >
                          <TileLayer url={tileUrl} attribution="&copy; OpenStreetMap &copy; CARTO" />
                          <MapController
                            center={currentPreset.center}
                            zoom={currentPreset.zoom}
                            bounds={currentPreset.bounds}
                          />

                          {/* Transit Polylines */}
                          {currentPreset.transitLines.map((line) => (
                            <Polyline
                              key={line.id}
                              positions={line.positions}
                              pathOptions={{
                                color: line.color,
                                weight: 4.5,
                                opacity: 0.85,
                                dashArray: line.dashArray,
                              }}
                            />
                          ))}

                          {/* Interactive Numbered District Pins */}
                          {currentPreset.pins.map((pin) => (
                            <Marker
                              key={pin.order}
                              position={pin.coordinates}
                              icon={createDistrictPin(
                                pin.order,
                                pin.name,
                                selectedPinOrder === pin.order
                              )}
                              eventHandlers={{
                                click: () => {
                                  setSelectedPinOrder(pin.order);
                                  mapRef.current?.flyTo(pin.coordinates, 14, { duration: 0.6 });
                                },
                              }}
                            >
                              <Popup className="tv-leaflet-popup">
                                <div className="p-1 min-w-[180px]">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold font-mono">
                                      {pin.order}
                                    </span>
                                    <strong className="font-headline-sm text-sm text-on-surface">
                                      {pin.name}
                                    </strong>
                                  </div>
                                  <span className="text-[11px] font-semibold text-primary block mb-1">
                                    {pin.dayLabel}
                                  </span>
                                  <p className="text-xs text-on-surface-variant font-sans leading-relaxed">
                                    {pin.description}
                                  </p>
                                </div>
                              </Popup>
                            </Marker>
                          ))}
                        </MapContainer>

                        {/* Floating Transit Badges & Info Pill (Apple Maps Style) */}
                        <div className="absolute bottom-3 left-3 right-3 z-[1000] bg-surface-container-lowest/90 backdrop-blur-xl p-3 rounded-xl shadow-lg flex items-center justify-between border border-surface-container pointer-events-auto">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                              <span className="material-symbols-outlined text-lg">alt_route</span>
                            </div>
                            <div>
                              <div className="font-headline-sm text-[13px] leading-tight text-on-surface font-semibold">
                                Malha em {currentPreset.name.split(',')[0]}
                              </div>
                              <div className="font-body-sm text-[11px] text-on-surface-variant">
                                {currentPreset.detectedNetwork}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {currentPreset.transitBadges.map((badge, idx) => (
                              <span
                                key={idx}
                                style={{
                                  backgroundColor: badge.color,
                                  color: badge.textColor || '#ffffff',
                                }}
                                className="font-badge-transit text-badge-transit px-2 py-0.5 rounded-full font-bold shadow-xs"
                              >
                                {badge.label}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Map Floating Controls (Top Right) */}
                        <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-1.5">
                          <button
                            aria-label="Aumentar Zoom"
                            onClick={() => mapRef.current?.zoomIn()}
                            className="w-8 h-8 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md shadow text-on-surface flex items-center justify-center hover:bg-surface-container transition cursor-pointer border border-surface-container"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-base">add</span>
                          </button>
                          <button
                            aria-label="Diminuir Zoom"
                            onClick={() => mapRef.current?.zoomOut()}
                            className="w-8 h-8 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md shadow text-on-surface flex items-center justify-center hover:bg-surface-container transition cursor-pointer border border-surface-container"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-base">remove</span>
                          </button>
                          <button
                            aria-label="Recentrar Visão Geral"
                            title="Recentrar Visão Geral"
                            onClick={() => {
                              setSelectedPinOrder(null);
                              mapRef.current?.fitBounds(currentPreset.bounds, { padding: [30, 30], duration: 0.8 });
                            }}
                            className="w-8 h-8 rounded-lg bg-surface-container-lowest/90 backdrop-blur-md shadow text-primary flex items-center justify-center hover:bg-surface-container transition cursor-pointer border border-surface-container"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-base">near_me</span>
                          </button>
                        </div>
                      </div>

                      {/* District Breakdown Feed */}
                      <div className="flex flex-col gap-2 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="font-headline-sm text-headline-sm text-on-surface">
                            Cobertura de Rota Proposta
                          </span>
                          <span className="font-label-data-sm text-label-data-sm text-outline">
                            4 distritos integrados
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {currentPreset.districts.map((district, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                const matchedPin = currentPreset.pins[i];
                                if (matchedPin) {
                                  setSelectedPinOrder(matchedPin.order);
                                  mapRef.current?.flyTo(matchedPin.coordinates, 14, { duration: 0.6 });
                                }
                              }}
                              className="p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container-lowest transition cursor-pointer flex flex-col justify-between border border-surface-container group"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-body-md text-body-md font-bold text-on-surface group-hover:text-primary transition-colors">
                                  {district.name}
                                </span>
                                <span className="w-2 h-2 rounded-full bg-secondary"></span>
                              </div>
                              <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-snug">
                                {district.vibe}
                              </span>
                              <span className="font-label-data-sm text-label-data-sm text-primary mt-2 font-semibold">
                                {district.pois}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Smart Carbon & Efficiency Stat */}
                      <div className="mt-space-xs p-space-sm rounded-xl bg-secondary-fixed/20 flex items-center justify-between border border-secondary-fixed/40">
                        <div className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-secondary text-xl">eco</span>
                          <span className="font-body-sm text-body-sm text-on-surface">
                            Eficiência de Carbono: <strong>{currentPreset.carbonEfficiency}</strong>
                          </span>
                        </div>
                        <span className="font-label-data-sm text-label-data-sm text-secondary font-bold">Excelente</span>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
