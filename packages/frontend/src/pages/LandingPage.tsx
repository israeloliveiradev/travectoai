import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L, { LatLngBoundsExpression } from 'leaflet';
import { PublicHeader } from '../components/layout/PublicHeader.js';
import { Footer } from '../components/layout/Footer.js';
import { useTheme } from '../hooks/useTheme.js';
import { TILE_LAYERS } from '../components/map/map-styles.js';

// Custom controller to keep map responsive and support animated camera pan
function DemoMapController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [map, center, zoom]);

  return null;
}

// Custom markers for demo waypoints
function createDemoPin(number: number, isSelected: boolean, iconName: string = 'pin') {
  const bg = isSelected ? '#2563eb' : '#004ac6';
  const ring = isSelected
    ? 'box-shadow: 0 0 0 4px rgba(37,99,235,0.4), 0 4px 12px rgba(0,0,0,0.3); transform: scale(1.15);'
    : 'box-shadow: 0 2px 8px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'demo-pin-host',
    html: `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 9999px;
        background: ${bg};
        color: #ffffff;
        font-weight: 700;
        font-size: 13px;
        font-family: 'JetBrains Mono', monospace;
        border: 2.5px solid #ffffff;
        transition: all 0.2s ease;
        cursor: pointer;
        ${ring}
      ">
        ${number}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const tileUrl = TILE_LAYERS[theme].url;
  const demoMapRef = useRef<L.Map | null>(null);

  // Demo interactive state
  const [activeSegment, setActiveSegment] = useState<number>(2); // 1: Hotel Shinjuku, 2: Yamanote Train, 3: Ichiran Ramen
  const [selectedBenchmark, setSelectedBenchmark] = useState<'metro' | 'car' | 'walk'>('metro');

  // Hero Quick Planner Form
  const [quickCity, setQuickCity] = useState('Berlim, Alemanha');
  const [quickPace, setQuickPace] = useState('Metrô + Caminhadas Curtas');
  const [quickSubmitted, setQuickSubmitted] = useState(false);

  // Demo Waypoint coordinates & details
  const waypoints = [
    {
      order: 1,
      title: 'Hotel Groovy Shinjuku',
      time: '09:15 JST • Partida',
      tag: 'A Pé 4 min',
      coords: [35.6938, 139.7020] as [number, number],
      lineInfo: 'Partida em Shinjuku',
      subtext: 'Caminhada plana até a Estação de Shinjuku (Plataforma 14).',
      overlay: {
        icon: 'hotel',
        title: 'Hotel Groovy Shinjuku',
        badge: 'Partida às 09:15 JST',
        detail: 'Caminhada de 4 min até a Plataforma 14 (Linha Yamanote)',
      },
    },
    {
      order: 2,
      title: 'Shinjuku para Shibuya (3 paradas)',
      time: '09:23 → 09:30',
      tag: 'No Horário',
      coords: [35.6762, 139.7016] as [number, number], // Center of train transit
      lineInfo: 'Yamanote Line (JY17)',
      subtext: '3 paradas rápidas pelo loop oeste. Cartão IC Suica: ¥178.',
      overlay: {
        icon: 'directions_transit',
        title: 'Yamanote Line (JY17)',
        badge: 'A cada 3 min • No Horário',
        detail: 'Próxima chegada: Plataforma 14 em 02 min e 45 seg',
      },
    },
    {
      order: 3,
      title: 'Ichiran Ramen Shibuya Dogenzaka',
      time: '11:30 JST • Gastronomia Curada',
      tag: '★ 4.9 (840+)',
      coords: [35.6595, 139.6975] as [number, number],
      lineInfo: 'Gastronomia Curada',
      subtext: 'Tonkotsu Ramen Clássico com caldo reduzido e ovo marinado.',
      overlay: {
        icon: 'restaurant',
        title: 'Ichiran Ramen Shibuya',
        badge: '★ 4.9 (840+ avaliações)',
        detail: 'Mesa individual com pedido no painel • Sem filas com Travecto Pass',
      },
    },
  ];

  const currentWp = waypoints[activeSegment - 1] || waypoints[1];

  // Yamanote Line Polyline track
  const yamanoteTrack: [number, number][] = [
    [35.6938, 139.7020], // Shinjuku
    [35.6812, 139.7005], // Yoyogi
    [35.6700, 139.7020], // Harajuku
    [35.6580, 139.7016], // Shibuya
  ];

  // Walking track from Shibuya station to Ichiran
  const walkTrack: [number, number][] = [
    [35.6580, 139.7016], // Shibuya Station Hachiko
    [35.6588, 139.6995], // Shibuya Crossing
    [35.6595, 139.6975], // Ichiran Dogenzaka
  ];

  const scrollToDemo = () => {
    const el = document.getElementById('demo-preview');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickSubmitted(true);
    setTimeout(() => {
      navigate(`/app/nova?city=${encodeURIComponent(quickCity)}`);
    }, 700);
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen flex flex-col">
      <PublicHeader activePath="landing" />

      <main className="w-full pt-16 bg-surface flex-1">
        <div className="flex flex-col w-full">
          {/* ========================================================================= */}
          {/* HERO SECTION                                                              */}
          {/* ========================================================================= */}
          <section className="relative w-full overflow-hidden py-space-2xl md:py-32 flex flex-col items-center justify-center">
            {/* Subtle Ambient Glow */}
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-gradient-to-tr from-primary-fixed/40 via-surface-variant/30 to-secondary-fixed/20 blur-3xl pointer-events-none -z-10 rounded-full"></div>

            <div className="w-full max-w-6xl mx-auto px-gutter flex flex-col items-center text-center">
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-space-xs bg-surface-container-low px-space-md py-1.5 rounded-full shadow-sm mb-space-lg transition-transform hover:scale-105 duration-200 cursor-default">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <span className="font-label-data-sm text-label-data-sm text-primary font-semibold tracking-wide">
                  ✨ Powered by Multi-Agent RAG &amp; Real-Time Transit APIs
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="font-display-lg text-display-lg text-on-surface max-w-4xl tracking-tight leading-none mb-space-base">
                Seu roteiro sob medida.<br />
                <span className="text-primary-container">Rotas reais</span>, zero imprevistos.
              </h1>

              {/* Subtitle */}
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto mb-space-xl">
                A primeira IA de viagens que calcula horários exatos de metrô, ônibus, caminhadas passo a passo e custos reais em tempo real em mais de 120 metrópoles.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-space-md w-full sm:w-auto mb-space-2xl">
                <button
                  type="button"
                  onClick={() => navigate('/app/nova')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs bg-primary-container text-on-primary-container px-space-xl py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-headline-sm text-headline-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">route</span>
                  Planejar Minha Viagem
                </button>
                <button
                  type="button"
                  onClick={scrollToDemo}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-space-xs bg-surface-container text-on-surface px-space-lg py-3 rounded-lg hover:bg-surface-container-high transition-colors font-headline-sm text-headline-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg text-primary">play_circle</span>
                  Ver Demonstração ao Vivo
                </button>
              </div>

              {/* Micro Metrics Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-base w-full max-w-3xl pt-space-base">
                <div className="flex flex-col items-center bg-surface-container-lowest/80 backdrop-blur-md p-space-base rounded-xl shadow-sm border border-surface-container">
                  <span className="font-label-data-lg text-label-data-lg text-primary font-bold">45.000+</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Rotas urbanas otimizadas</span>
                </div>
                <div className="flex flex-col items-center bg-surface-container-lowest/80 backdrop-blur-md p-space-base rounded-xl shadow-sm border border-surface-container">
                  <span className="font-label-data-lg text-label-data-lg text-secondary font-bold">99,4%</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Precisão de conexões</span>
                </div>
                <div className="flex flex-col items-center bg-surface-container-lowest/80 backdrop-blur-md p-space-base rounded-xl shadow-sm border border-surface-container">
                  <span className="font-label-data-lg text-label-data-lg text-tertiary font-bold">120+ Cidades</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Sincronização em tempo real</span>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* INTERACTIVE PRODUCT PREVIEW (FLOATING WINDOW UI + LIVE MAP)               */}
          {/* ========================================================================= */}
          <section className="w-full max-w-6xl mx-auto px-gutter pb-space-2xl -mt-6" id="demo-preview">
            <div className="bg-surface-container-lowest rounded-2xl shadow-xl overflow-hidden border border-surface-container">
              {/* Window Title Bar */}
              <div className="h-12 bg-surface-container-low px-space-base flex items-center justify-between border-b border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-error inline-block"></span>
                  <span className="w-3 h-3 rounded-full bg-tertiary-fixed-dim inline-block"></span>
                  <span className="w-3 h-3 rounded-full bg-secondary-fixed-dim inline-block"></span>
                  <span className="ml-space-sm font-label-data-sm text-label-data-sm text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">lock</span>
                    travecto.app/itinerary/tokyo-day-01
                  </span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span className="inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded text-secondary font-label-data-sm text-label-data-sm font-semibold border border-surface-container">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span> Live Sync GTFS-RT
                  </span>
                </div>
              </div>

              {/* Window Workspace Layout: Split View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
                {/* Itinerary Left Column */}
                <div className="lg:col-span-6 p-space-base sm:p-space-lg flex flex-col justify-between bg-surface-container-lowest border-r border-surface-container">
                  <div>
                    <div className="flex items-center justify-between mb-space-base">
                      <div>
                        <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-primary font-semibold">
                          Roteiro Ativo • Dia 1 de 4
                        </span>
                        <h2 className="font-headline-md text-headline-md text-on-surface">Tóquio: Tradição &amp; Futurismo</h2>
                      </div>
                      <div className="text-right">
                        <span className="font-label-data-sm text-label-data-sm text-on-surface-variant block">Custo Estimado</span>
                        <span className="font-label-data-md text-label-data-md text-on-surface font-bold">¥ 3.840 (~R$ 138)</span>
                      </div>
                    </div>

                    {/* Segment 1: Shinjuku departure */}
                    <div
                      onClick={() => setActiveSegment(1)}
                      className={`relative pl-7 pb-space-lg cursor-pointer group transition-all`}
                    >
                      <span className="absolute left-2 top-1 bottom-0 w-0.5 bg-surface-container-highest"></span>
                      <span className={`absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] transition-transform ${
                        activeSegment === 1 ? 'bg-primary text-on-primary ring-4 ring-primary/20 scale-110' : 'bg-primary-container text-on-primary'
                      }`}>
                        <span className="material-symbols-outlined text-xs">radio_button_checked</span>
                      </span>
                      <div className={`p-space-sm rounded-xl transition-all border ${
                        activeSegment === 1
                          ? 'bg-primary/10 border-primary shadow-sm'
                          : 'bg-surface-container-low border-transparent hover:bg-surface-container'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">09:15 JST • Partida</span>
                          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full font-label-data-sm text-label-data-sm font-semibold">
                            A Pé 4 min
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Hotel Groovy Shinjuku</h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Caminhada plana até a Estação de Shinjuku (Plataforma 14).
                        </p>
                      </div>
                    </div>

                    {/* Segment 2: Transit via Yamanote Line */}
                    <div
                      onClick={() => setActiveSegment(2)}
                      className={`relative pl-7 pb-space-lg cursor-pointer group transition-all`}
                    >
                      <span className="absolute left-2 top-1 bottom-0 w-0.5 bg-secondary"></span>
                      <span className={`absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center transition-transform ${
                        activeSegment === 2 ? 'bg-secondary text-on-secondary ring-4 ring-secondary/20 scale-110' : 'bg-secondary text-on-secondary'
                      }`}>
                        <span className="material-symbols-outlined text-xs">train</span>
                      </span>
                      <div className={`p-space-sm rounded-xl transition-all border ${
                        activeSegment === 2
                          ? 'bg-secondary/10 border-secondary shadow-sm'
                          : 'bg-surface-container-lowest border-surface-container hover:bg-surface-container-low'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-space-xs">
                            <span className="bg-[#80C241] text-[#002113] font-badge-transit text-badge-transit px-2 py-0.5 rounded-full font-bold">
                              JY17 YAMANOTE
                            </span>
                            <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">09:23 → 09:30</span>
                          </div>
                          <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold">No Horário</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                          Shinjuku para Shibuya (3 paradas)
                        </h3>
                        <div className="flex items-center gap-space-sm mt-1 text-on-surface-variant font-body-sm text-body-sm">
                          <span className="inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs text-primary">credit_card</span> IC Card: ¥178
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs text-secondary">airline_seat_recline_normal</span> Ocupação Baixa
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Segment 3: Shibuya Crossing & Lunch Spot */}
                    <div
                      onClick={() => setActiveSegment(3)}
                      className={`relative pl-7 pb-space-sm cursor-pointer group transition-all`}
                    >
                      <span className={`absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center transition-transform ${
                        activeSegment === 3 ? 'bg-tertiary text-on-tertiary ring-4 ring-tertiary/20 scale-110' : 'bg-tertiary-container text-on-tertiary'
                      }`}>
                        <span className="material-symbols-outlined text-xs">restaurant</span>
                      </span>
                      <div className={`p-space-sm rounded-xl transition-all border ${
                        activeSegment === 3
                          ? 'bg-tertiary/10 border-tertiary shadow-sm'
                          : 'bg-surface-container-low border-transparent hover:bg-surface-container'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-label-data-sm text-label-data-sm text-tertiary font-semibold">
                            11:30 JST • Gastronomia Curada
                          </span>
                          <span className="bg-tertiary-fixed text-on-tertiary-fixed font-label-data-sm text-label-data-sm px-2 py-0.5 rounded-full font-bold">
                            ★ 4.9 (840+)
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                          Ichiran Ramen Shibuya Dogenzaka
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Prato sugerido: Tonkotsu Ramen Clássico com caldo reduzido e ovo marinado.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Navigation Action */}
                  <div className="pt-space-base flex items-center justify-between bg-surface-container-low/50 p-space-sm rounded-xl mt-space-sm border border-surface-container">
                    <div className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-primary text-xl">departure_board</span>
                      <span className="font-body-sm text-body-sm text-on-surface">
                        Waypoint ativo: <strong>{currentWp.title}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/app/viagens/tokyo-day-01')}
                      className="bg-primary text-on-primary px-space-md py-1.5 rounded-lg text-body-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                    >
                      <span>Abrir Roteiro Completo</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                </div>

                {/* Spatial Map Canvas Right Column with REAL Leaflet Map */}
                <div className="lg:col-span-6 bg-surface-container-high relative min-h-[420px] lg:min-h-full flex flex-col justify-between overflow-hidden">
                  <MapContainer
                    center={currentWp.coords}
                    zoom={13}
                    zoomControl={false}
                    className="absolute inset-0 w-full h-full z-0"
                    ref={(instance) => {
                      if (instance) demoMapRef.current = instance;
                    }}
                  >
                    <TileLayer url={tileUrl} attribution="&copy; OpenStreetMap &copy; CARTO" />
                    <DemoMapController center={currentWp.coords} zoom={13} />

                    {/* Yamanote loop line polyline */}
                    <Polyline
                      positions={yamanoteTrack}
                      pathOptions={{
                        color: '#80C241',
                        weight: 5,
                        opacity: 0.9,
                      }}
                    />

                    {/* Walking path to Ichiran */}
                    <Polyline
                      positions={walkTrack}
                      pathOptions={{
                        color: '#2563eb',
                        weight: 3.5,
                        dashArray: '5 5',
                        opacity: 0.85,
                      }}
                    />

                    {/* Interactive Pins */}
                    {waypoints.map((wp) => (
                      <Marker
                        key={wp.order}
                        position={wp.coords}
                        icon={createDemoPin(wp.order, activeSegment === wp.order)}
                        eventHandlers={{
                          click: () => setActiveSegment(wp.order),
                        }}
                      >
                        <Popup className="tv-leaflet-popup">
                          <div className="p-1 min-w-[160px]">
                            <strong className="font-headline-sm text-sm text-on-surface block mb-1">
                              {wp.title}
                            </strong>
                            <span className="text-[11px] font-semibold text-primary block mb-1">
                              {wp.time}
                            </span>
                            <p className="text-xs text-on-surface-variant font-sans">
                              {wp.subtext}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>

                  {/* Interactive Glassmorphic Controls Top */}
                  <div className="relative z-10 m-space-base flex items-center justify-between pointer-events-auto">
                    <div className="bg-surface-container-lowest/90 backdrop-blur-md px-space-md py-1.5 rounded-full shadow-sm flex items-center gap-space-xs border border-surface-container">
                      <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
                      <span className="font-label-data-sm text-label-data-sm text-on-surface font-semibold">
                        Tóquio Metropolitano • Live GPS
                      </span>
                    </div>
                    <div className="flex gap-space-xs">
                      <button
                        type="button"
                        onClick={toggleTheme}
                        title="Alternar Tema Mapa"
                        className="w-9 h-9 rounded-full bg-surface-container-lowest/90 backdrop-blur-md shadow-sm flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer border border-surface-container"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          demoMapRef.current?.flyTo(currentWp.coords, 14, { duration: 0.8 });
                        }}
                        title="Recentrar no Waypoint Ativo"
                        className="w-9 h-9 rounded-full bg-surface-container-lowest/90 backdrop-blur-md shadow-sm flex items-center justify-center text-primary hover:bg-surface-container transition-colors cursor-pointer border border-surface-container"
                      >
                        <span className="material-symbols-outlined text-sm">my_location</span>
                      </button>
                    </div>
                  </div>

                  {/* Floating Waypoint Overlay Pill */}
                  <div className="relative z-10 m-space-base bg-surface-container-lowest/95 backdrop-blur-md p-space-base rounded-xl shadow-lg border border-surface-container pointer-events-auto transition-all">
                    <div className="flex items-center gap-space-md">
                      <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary flex-shrink-0">
                        <span className="material-symbols-outlined">{currentWp.overlay.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-headline-sm text-headline-sm text-on-surface truncate">
                            {currentWp.overlay.title}
                          </span>
                          <span className="font-label-data-sm text-label-data-sm text-secondary font-bold ml-2">
                            {currentWp.overlay.badge}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {currentWp.overlay.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* HOW IT WORKS SECTION (4 CONNECTED PRO-GRADE CARDS)                        */}
          {/* ========================================================================= */}
          <section className="w-full bg-surface-container-low py-space-2xl">
            <div className="w-full max-w-6xl mx-auto px-gutter">
              <div className="text-center max-w-2xl mx-auto mb-space-2xl">
                <span className="font-label-data-sm text-label-data-sm uppercase tracking-widest text-primary font-bold">
                  Engenharia Autônoma de Viagens
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                  Como o Travecto Constrói sua Jornada Perfeita
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">
                  Sem listas genéricas de blogs. Orquestramos cada minuto considerando trânsito real, tempo de fila e preferências pessoais.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-base">
                {/* Step 1 */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-surface-container">
                  <div>
                    <div className="flex items-center justify-between mb-space-base">
                      <span className="font-label-data-lg text-label-data-lg text-primary font-bold">01</span>
                      <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-lg">tune</span>
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">Defina Estilo &amp; Orçamento</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Escolha o ritmo (slow travel vs intensivo), modal preferido (metrô, bikes ou caminhada) e teto de gastos diário.
                    </p>
                  </div>
                  <div className="mt-space-lg pt-space-sm bg-surface-container-low px-space-sm py-1.5 rounded-lg flex items-center justify-between font-label-data-sm text-label-data-sm text-on-surface-variant border border-surface-container">
                    <span>Ritmo: Otimizado</span>
                    <span className="text-primary font-semibold">100% Personalizado</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-surface-container">
                  <div>
                    <div className="flex items-center justify-between mb-space-base">
                      <span className="font-label-data-lg text-label-data-lg text-primary font-bold">02</span>
                      <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-lg">smart_toy</span>
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">Agentes Paralelos Atuam</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Modelos RAG consultam horários de funcionamento, previsão meteorológica e densidade de filas ao vivo nas atrações.
                    </p>
                  </div>
                  <div className="mt-space-lg pt-space-sm bg-surface-container-low px-space-sm py-1.5 rounded-lg flex items-center justify-between font-label-data-sm text-label-data-sm text-on-surface-variant border border-surface-container">
                    <span>RAG Concorrente</span>
                    <span className="text-secondary font-semibold">Ativo</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-surface-container">
                  <div>
                    <div className="flex items-center justify-between mb-space-base">
                      <span className="font-label-data-lg text-label-data-lg text-primary font-bold">03</span>
                      <span className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-lg">sync_alt</span>
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">Sincronização de Trânsito</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Cruzamento de linhas metroviárias, tarifas exatas em moeda local, relevo de caminhadas e risco de trânsito em apps de carona.
                    </p>
                  </div>
                  <div className="mt-space-lg pt-space-sm bg-surface-container-low px-space-sm py-1.5 rounded-lg flex items-center justify-between font-label-data-sm text-label-data-sm text-on-surface-variant border border-surface-container">
                    <span>Feed GTFS &amp; APIs</span>
                    <span className="text-primary font-semibold">Sub-segundo</span>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-surface-container">
                  <div>
                    <div className="flex items-center justify-between mb-space-base">
                      <span className="font-label-data-lg text-label-data-lg text-primary font-bold">04</span>
                      <span className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined text-lg">navigation</span>
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">Navegação Dinâmica</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Receba alertas contextuais com antecedência: atrasos na linha, troca de plataforma e recalculação inteligente instantânea.
                    </p>
                  </div>
                  <div className="mt-space-lg pt-space-sm bg-surface-container-low px-space-sm py-1.5 rounded-lg flex items-center justify-between font-label-data-sm text-label-data-sm text-on-surface-variant border border-surface-container">
                    <span>Auto-Reroute</span>
                    <span className="text-secondary font-semibold">Instantâneo</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* REAL TRIP COMPARATIVE SHOWCASE (MILAN TRANSIT EXAMPLE)                    */}
          {/* ========================================================================= */}
          <section className="w-full py-space-2xl">
            <div className="w-full max-w-6xl mx-auto px-gutter">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl gap-space-sm">
                <div>
                  <span className="font-label-data-sm text-label-data-sm text-primary uppercase font-bold tracking-wider">
                    Benchmark Multimodal em Tempo Real
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">
                    Comparativo de Deslocamento Inteligente
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Trecho verificado: <strong>Milano Centrale → Navigli (Darsena)</strong> em horário de pico (18:15).
                  </p>
                </div>
                <div className="bg-surface-container-low px-space-md py-space-xs rounded-xl flex items-center gap-space-sm border border-surface-container">
                  <span className="material-symbols-outlined text-secondary text-sm">verified</span>
                  <span className="font-label-data-sm text-label-data-sm text-on-surface">Atualizado há 4 minutos</span>
                </div>
              </div>

              {/* Comparative Bento Grid with Interactive Selection */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-base">
                {/* 1. Subway Card (Recommended by Travecto) */}
                <div
                  onClick={() => setSelectedBenchmark('metro')}
                  className={`bg-surface-container-lowest p-space-lg rounded-2xl shadow-md relative overflow-hidden flex flex-col justify-between border-2 transition-all cursor-pointer ${
                    selectedBenchmark === 'metro'
                      ? 'border-secondary ring-2 ring-secondary/30 scale-[1.01]'
                      : 'border-surface-container hover:border-secondary/50'
                  }`}
                >
                  <div className="absolute top-0 right-0 bg-secondary text-on-secondary px-space-md py-1 rounded-bl-xl font-label-data-sm text-label-data-sm font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">recommend</span> RECOMENDAÇÃO TRAVECTO
                  </div>
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-base mt-2">
                      <span className="w-10 h-10 rounded-xl bg-secondary/15 flex items-center justify-center text-secondary">
                        <span className="material-symbols-outlined">subway</span>
                      </span>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Metrô ATM Milão</h3>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Linha M3 Amarela + M2 Verde</span>
                      </div>
                    </div>
                    {/* Stats Bar Graphic */}
                    <div className="space-y-space-sm mb-space-lg">
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Duração</span>
                        <span className="text-secondary font-bold">18 min (Previsível)</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                        <div className="bg-secondary h-full rounded-full" style={{ width: '35%' }}></div>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md pt-space-xs">
                        <span className="text-on-surface-variant">Tarifa</span>
                        <span className="text-on-surface font-bold">€ 2,20 (~R$ 13)</span>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Impacto Trânsito</span>
                        <span className="text-secondary font-semibold">0% (Independente)</span>
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low p-space-sm rounded-xl border border-surface-container">
                      <strong>Como fazer:</strong> Embarque na M3 em Centrale FS sentido San Donato, baldeação em Duomo para a M2 sentido Assago Milanofiori.
                    </p>
                  </div>
                  <div className="pt-space-base mt-space-base border-t border-surface-container">
                    <div className="flex items-center justify-between font-label-data-sm text-label-data-sm text-secondary font-bold">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">savings</span> Economiza €22,30
                      </span>
                      <span>14 min mais rápido</span>
                    </div>
                  </div>
                </div>

                {/* 2. Ride Hailing (Uber / Taxi) */}
                <div
                  onClick={() => setSelectedBenchmark('car')}
                  className={`bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between border transition-all cursor-pointer ${
                    selectedBenchmark === 'car'
                      ? 'border-tertiary-container ring-2 ring-tertiary-container/30 scale-[1.01]'
                      : 'border-surface-container hover:border-outline'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-base">
                      <span className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface">
                        <span className="material-symbols-outlined">local_taxi</span>
                      </span>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Uber / Táxi Local</h3>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Via Bastioni di Porta Nuova</span>
                      </div>
                    </div>
                    {/* Stats Bar Graphic */}
                    <div className="space-y-space-sm mb-space-lg">
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Duração</span>
                        <span className="text-tertiary-container font-bold">32-40 min (+8 min pico)</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                        <div className="bg-tertiary-container h-full rounded-full" style={{ width: '75%' }}></div>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md pt-space-xs">
                        <span className="text-on-surface-variant">Tarifa</span>
                        <span className="text-on-surface font-bold">€ 24,50 - € 29,00</span>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Impacto Trânsito</span>
                        <span className="text-error font-semibold">Alto (Engarrafamentos)</span>
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low p-space-sm rounded-xl border border-surface-container">
                      <strong>Atenção:</strong> Zona ZTL restrita no centro histórico exige desvio pelos anéis viários externos, ampliando o tempo.
                    </p>
                  </div>
                  <div className="pt-space-base mt-space-base border-t border-surface-container">
                    <span className="font-label-data-sm text-label-data-sm text-on-surface-variant block">
                      Conforto para bagagem pesada (Custo 11x maior)
                    </span>
                  </div>
                </div>

                {/* 3. Scenic Walking Route */}
                <div
                  onClick={() => setSelectedBenchmark('walk')}
                  className={`bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm flex flex-col justify-between border transition-all cursor-pointer ${
                    selectedBenchmark === 'walk'
                      ? 'border-primary ring-2 ring-primary/30 scale-[1.01]'
                      : 'border-surface-container hover:border-outline'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-base">
                      <span className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface">
                        <span className="material-symbols-outlined">directions_walk</span>
                      </span>
                      <div>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Rota Panorâmica a Pé</h3>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Via Brera &amp; Corso di Porta Ticinese</span>
                      </div>
                    </div>
                    {/* Stats Bar Graphic */}
                    <div className="space-y-space-sm mb-space-lg">
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Duração</span>
                        <span className="text-on-surface font-bold">48 min (3,4 km)</span>
                      </div>
                      <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                        <div className="bg-outline h-full rounded-full" style={{ width: '100%' }}></div>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md pt-space-xs">
                        <span className="text-on-surface-variant">Tarifa</span>
                        <span className="text-secondary font-bold">€ 0,00 (Grátis)</span>
                      </div>
                      <div className="flex items-center justify-between font-label-data-md text-label-data-md">
                        <span className="text-on-surface-variant">Altimetria</span>
                        <span className="text-secondary font-semibold">Totalmente plano (+12m)</span>
                      </div>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low p-space-sm rounded-xl border border-surface-container">
                      <strong>Riqueza do trajeto:</strong> Passa em frente à Galeria Vittorio Emanuele II, Pinacoteca di Brera e 3 cafeterias de torra especial.
                    </p>
                  </div>
                  <div className="pt-space-base mt-space-base border-t border-surface-container">
                    <span className="font-label-data-sm text-label-data-sm text-primary font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">local_fire_department</span> Queima ~210 kcal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* POPULAR TRANSIT CITIES GRID                                               */}
          {/* ========================================================================= */}
          <section className="w-full bg-surface-container-low py-space-2xl">
            <div className="w-full max-w-6xl mx-auto px-gutter">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl gap-space-sm">
                <div>
                  <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-primary font-bold">
                    Metrópoles Otimizadas
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1">
                    Conectividade Global de Alta Densidade
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Descubra métricas de mobilidade pré-calculadas antes de comprar a passagem.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/app/nova')}
                  className="font-headline-sm text-headline-sm text-primary hover:text-primary-container transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  Ver todas as 120 cidades <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>

              {/* Grid of Destinations */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-base">
                {/* City 1: Tokyo */}
                <div
                  onClick={() => navigate('/app/nova?city=T%C3%B3quio')}
                  className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group border border-surface-container cursor-pointer"
                >
                  <div className="h-44 w-full relative overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt="Tóquio"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUcVWZyH6Kwdcep-jFDorf61smH7ZXvKpBiPqwP5fbkKsBY2kqVAYJwUbyaqRTBFiZPSBq26BwMUfEQH1YmEQ87fRvAUgXGBkoyQH9Rp7U2gzp6xRp9a9S7of5K4fBAySODqBKTdlnhY3NzJ18alUXloHlcYYOacj5jMqN-N-MqS6j_LguO2cNK91lRpJDnXi2qcpRUrQheSTQNPRBb8kYMnHJ7lWOh550I847QLvv"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent"></div>
                    <span className="absolute top-space-sm right-space-sm bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-full font-label-data-sm text-label-data-sm font-bold text-on-surface border border-surface-container">
                      WalkScore 96
                    </span>
                  </div>
                  <div className="p-space-base">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-headline-md text-headline-md text-on-surface font-semibold group-hover:text-primary transition-colors">
                        Tóquio, Japão
                      </h3>
                      <span className="text-secondary font-label-data-sm text-label-data-sm font-semibold">100% Integrado</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-base">
                      Suica &amp; Pasmo digitais na Apple Wallet com conexão direta em 882 estações.
                    </p>
                    <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-space-sm rounded-xl text-center font-label-data-sm text-label-data-sm border border-surface-container">
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Custo Médio/Dia</span>
                        <span className="font-bold text-on-surface">¥ 800 (~R$ 28)</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Pontualidade</span>
                        <span className="font-bold text-secondary">99.8%</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Clima Sazonal</span>
                        <span className="font-bold text-on-surface">19°C Sol</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* City 2: Paris */}
                <div
                  onClick={() => navigate('/app/nova?city=Paris')}
                  className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group border border-surface-container cursor-pointer"
                >
                  <div className="h-44 w-full relative overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt="Paris"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuD6hHx2gKerEr-va6qIDLIrENW8GO-GLD61t9nEaSvbkg5y2VEpoQ-fIreDFWsFOAxwq68yJ2KNYIuhc4p3nWIs6xu-RZ0ia-k6IyskpJIbkKeFdj-jw7btFM76psEl91c6arpIwGGf2bEDcN5SHTJrgsLwzknwy-MkJQR0URCZcEfJEC_ZNYjObZ3T56ujleses7LZAGybp7nTRGY5CypKHQDl8aiBBZqXoe5-od_y"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent"></div>
                    <span className="absolute top-space-sm right-space-sm bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-full font-label-data-sm text-label-data-sm font-bold text-on-surface border border-surface-container">
                      WalkScore 98
                    </span>
                  </div>
                  <div className="p-space-base">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-headline-md text-headline-md text-on-surface font-semibold group-hover:text-primary transition-colors">
                        Paris, França
                      </h3>
                      <span className="text-primary font-label-data-sm text-label-data-sm font-semibold">Navigo Easy</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-base">
                      Rede RER + Metrô cobrindo cada ponto em raio máximo de 400 metros de caminhada.
                    </p>
                    <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-space-sm rounded-xl text-center font-label-data-sm text-label-data-sm border border-surface-container">
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Custo Médio/Dia</span>
                        <span className="font-bold text-on-surface">€ 8,60 (~R$ 51)</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Ciclovias</span>
                        <span className="font-bold text-secondary">1.040 km</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Clima Sazonal</span>
                        <span className="font-bold text-on-surface">16°C Nublado</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* City 3: New York */}
                <div
                  onClick={() => navigate('/app/nova?city=Nova%20York')}
                  className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group border border-surface-container cursor-pointer"
                >
                  <div className="h-44 w-full relative overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      alt="Nova York"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBK1JMteANL2-p4cJ0iBeVMdzLFcU_eZARbUPhjkil3T2wTPHn8nboM2uokFlxLBowAHFCbDaJ8XIPwZfr5DijS5D-U72icl0-g_w0omE1skN25JpIUahI2y4UUhq9GFd4M3BauJVIp6duUxCxNMse7r5V5MneoGGNABmxPOM5VTLeR0pcmVpfgkXBTMsjxoqhV_4faBWAQgMNAO6kMYc-q97wO4Wq89-HtmkolYqjZ"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent"></div>
                    <span className="absolute top-space-sm right-space-sm bg-surface-container-lowest/90 backdrop-blur-md px-2.5 py-1 rounded-full font-label-data-sm text-label-data-sm font-bold text-on-surface border border-surface-container">
                      WalkScore 91
                    </span>
                  </div>
                  <div className="p-space-base">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-headline-md text-headline-md text-on-surface font-semibold group-hover:text-primary transition-colors">
                        Nova York, EUA
                      </h3>
                      <span className="text-secondary font-label-data-sm text-label-data-sm font-semibold">Subway 24/7</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-base">
                      OMNY Contactless Pay-As-You-Go com limite semanal de tarifa em 12 viagens.
                    </p>
                    <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-space-sm rounded-xl text-center font-label-data-sm text-label-data-sm border border-surface-container">
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Custo Médio/Dia</span>
                        <span className="font-bold text-on-surface">$ 5,80 (~R$ 33)</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Frequência</span>
                        <span className="font-bold text-primary">3-6 min</span>
                      </div>
                      <div>
                        <span className="text-on-surface-variant block text-[10px]">Clima Sazonal</span>
                        <span className="font-bold text-on-surface">22°C Agradável</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* INTERACTIVE TESTIMONIALS & PROOF BANNER                                   */}
          {/* ========================================================================= */}
          <section className="w-full py-space-2xl">
            <div className="w-full max-w-6xl mx-auto px-gutter">
              <div className="bg-surface-container-highest p-space-xl rounded-2xl flex flex-col lg:flex-row items-center justify-between gap-space-xl border border-surface-container">
                <div className="max-w-xl">
                  <span className="font-label-data-sm text-label-data-sm uppercase tracking-widest text-primary font-bold">
                    Feedback de Viajantes Autônomos
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">
                    “Nunca mais perdi uma baldeação ou peguei trem no sentido errado.”
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-space-sm">
                    “O Travecto me avisou em Tóquio exatamente qual vagão descer para sair direto na escada rolante da linha Ginza. Economizou mais de 40 minutos em um único dia.”
                  </p>
                  <div className="flex items-center gap-space-sm mt-space-base">
                    <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-headline-sm flex items-center justify-center font-bold">
                      ML
                    </span>
                    <div>
                      <span className="font-headline-sm text-headline-sm text-on-surface block font-semibold">
                        Mariana Lacerda
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">Product Designer • 14 países explorados</span>
                    </div>
                  </div>
                </div>

                {/* Quick Form Call-to-action Card */}
                <div className="w-full lg:w-96 bg-surface-container-lowest p-space-lg rounded-xl shadow-md border border-surface-container">
                  <span className="font-headline-sm text-headline-sm text-on-surface block mb-1 font-semibold">
                    Experimente a IA do Travecto
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-base">
                    Gere um plano de mobilidade de 24h instantâneo para qualquer cidade.
                  </p>
                  <form className="space-y-space-sm" onSubmit={handleQuickSubmit}>
                    <div>
                      <label className="block font-label-data-sm text-label-data-sm text-on-surface-variant mb-1">
                        Cidade Destino
                      </label>
                      <div className="flex items-center bg-surface-container-low px-space-sm py-2 rounded-lg border border-surface-container">
                        <span className="material-symbols-outlined text-sm text-primary mr-2">location_on</span>
                        <input
                          className="bg-transparent text-body-md text-on-surface focus:outline-none w-full"
                          placeholder="Ex: Berlim, Londres, Seul..."
                          required
                          type="text"
                          value={quickCity}
                          onChange={(e) => setQuickCity(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-label-data-sm text-label-data-sm text-on-surface-variant mb-1">
                        Perfil de Deslocamento
                      </label>
                      <select
                        className="w-full bg-surface-container-low text-body-md text-on-surface px-space-sm py-2 rounded-lg focus:outline-none border border-surface-container cursor-pointer"
                        value={quickPace}
                        onChange={(e) => setQuickPace(e.target.value)}
                      >
                        <option>Metrô + Caminhadas Curtas</option>
                        <option>Rotas 100% Pedestres &amp; Parques</option>
                        <option>Mobilidade Veloz (Trens Expressos)</option>
                      </select>
                    </div>
                    <button
                      className="w-full mt-space-sm bg-primary-container text-on-primary-container py-2.5 rounded-lg font-headline-sm text-headline-sm hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-center gap-2"
                      type="submit"
                    >
                      {quickSubmitted ? (
                        <>
                          <span className="material-symbols-outlined text-lg animate-spin">sync</span>
                          <span>Iniciando IA do Travecto...</span>
                        </>
                      ) : (
                        <span>Gerar Itinerário Inteligente</span>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
