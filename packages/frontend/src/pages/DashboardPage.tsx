import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardSidebar } from '../components/layout/DashboardSidebar.js';
import { DashboardHeader } from '../components/layout/DashboardHeader.js';

interface TripItem {
  id: string;
  title: string;
  dateBadge: string;
  isDateBadgePulse?: boolean;
  airportCode: string;
  dateRange: string;
  imageUrl: string;
  imageAlt: string;
  status: 'upcoming' | 'past' | 'drafts';
  days: number;
  stops: number;
  foodSpots: number;
  passes: Array<{ name: string; dotColor: string }>;
  budgetLabel: string;
  budgetValue: string;
  budgetSub: string;
  budgetHighlightClass?: string;
  primaryActionLabel: string;
  primaryActionIcon: string;
  primaryActionClass?: string;
}

const INITIAL_TRIPS: TripItem[] = [
  {
    id: 'tokyo-kyoto',
    title: 'Tóquio & Kyoto: Linhas Shinkansen',
    dateBadge: 'Em 18 dias',
    isDateBadgePulse: true,
    airportCode: 'JP · HND',
    dateRange: '12 NOV - 19 NOV 2025',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC2Y0YHGeh5Mjj5eoV6hQQCWdC15t7OzfbsqsZspTtrVYGuD4wszQu9PJER8gR9GGCyTb5sEMLUY6oLL_pkr_AkQnAlFDWpcyisErrk4Z0w6hkEEo3Ix0Gq39aGtsqsV-qcTa3qyzqzxafCGWygpkWLBFKd7LNgU_hrUyGB6swsmgUwYEacBNtzBvrvA7N8iTTzfIuvtR8HxLNAoHKqydqDlhYHry6Z7pK5roaVS20F',
    imageAlt: 'Tóquio e Kyoto Shinkansen',
    status: 'upcoming',
    days: 7,
    stops: 24,
    foodSpots: 14,
    passes: [
      { name: 'JR Pass 7D', dotColor: 'bg-error' },
      { name: 'Metrô Tóquio 72h', dotColor: 'bg-primary' },
      { name: 'IC Suica', dotColor: 'bg-secondary' },
    ],
    budgetLabel: 'Estimativa Orçamentária',
    budgetValue: '¥ 185.000',
    budgetSub: '(~R$ 6.200)',
    primaryActionLabel: 'Abrir Roteiro',
    primaryActionIcon: 'arrow_forward',
    primaryActionClass: 'bg-primary text-on-primary hover:bg-primary/90',
  },
  {
    id: 'paris-spring',
    title: 'Paris na Primavera: Museus & Linha 1',
    dateBadge: 'Outubro 2025',
    isDateBadgePulse: false,
    airportCode: 'FR · CDG',
    dateRange: '04 OUT - 09 OUT 2025',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCQAMFxb3iVLpi7C6aYYjDeklGg7h53Xb1bl1Jdh6-Ml9EmnEpfWtOcg1tJriQKyNjGF3anN0qLzv5Fw1d5JE1mTot1n98d9thFxe9aKuyz39e2MX-KEb8CUUdp5CmNTEIw_Gh2lpVnlt_4q_UBOvW_7KUW6tAyK92hpuApEkr739kGQh9DATYklRMDTlEnnoNziKwR3dpKrd9Ccv5DZLsUqG01AEceh7zE-JXZWi-K',
    imageAlt: 'Paris Boulevard',
    status: 'upcoming',
    days: 5,
    stops: 18,
    foodSpots: 10,
    passes: [
      { name: 'Navigo Easy', dotColor: 'bg-primary-container' },
      { name: "Vélib' Métropole", dotColor: 'bg-secondary' },
      { name: 'RER B Express', dotColor: 'bg-primary' },
    ],
    budgetLabel: 'Estimativa Orçamentária',
    budgetValue: '€ 1.450',
    budgetSub: '(~R$ 8.900)',
    primaryActionLabel: 'Abrir Roteiro',
    primaryActionIcon: 'arrow_forward',
    primaryActionClass: 'bg-surface-container-high hover:bg-surface-variant text-on-surface',
  },
  {
    id: 'lisbon-sintra',
    title: 'Lisboa & Sintra: Miradouros & Elétrico',
    dateBadge: 'Concluída · Jun 2024',
    isDateBadgePulse: false,
    airportCode: 'PT · LIS',
    dateRange: 'VIAGEM REALIZADA',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDfv5NbvrpSwFCxWFyOkBPbY3rNN6prh7O1JZPjE1uSSd-xvEH9Aladr2NrN1xykNe198IqdpK6-V2-1ebYSoo_2r5nD8CgDNwIj2a1OO5-S0SxqHp1Z_-vixTNC3_bZoTbMGAR4JEx03rgVR00a32tmTf__S88GOtu8TS5Dc6_Q15OvJrIcUZvEF6bjCHXASnSa8UFvu5Tjwj7QIdIdwkuKHfNLoVJi_tqwXfrbnUc',
    imageAlt: 'Lisboa Elétrico 28',
    status: 'past',
    days: 4,
    stops: 15,
    foodSpots: 8,
    passes: [
      { name: 'Viva Viagem', dotColor: 'bg-tertiary' },
      { name: 'CP Comboios', dotColor: 'bg-secondary' },
      { name: 'Carris Elétrico 28', dotColor: 'bg-outline' },
    ],
    budgetLabel: 'Gasto Real Consolidado',
    budgetValue: '€ 680,00',
    budgetSub: '(Abaixo da meta)',
    budgetHighlightClass: 'text-secondary',
    primaryActionLabel: 'Ver Resumo',
    primaryActionIcon: 'receipt_long',
    primaryActionClass: 'bg-surface-container hover:bg-surface-container-high text-on-surface',
  },
];

const STORAGE_KEY_DASHBOARD_TRIPS = 'travecto_dashboard_trips';

function getStoredTrips(): TripItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DASHBOARD_TRIPS);
    return raw ? (JSON.parse(raw) as TripItem[]) : INITIAL_TRIPS;
  } catch {
    return INITIAL_TRIPS;
  }
}

function saveStoredTrips(trips: TripItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY_DASHBOARD_TRIPS, JSON.stringify(trips));
  } catch (err) {
    console.error('Failed to save trips to localStorage', err);
  }
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past' | 'drafts'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'days' | 'stops'>('date');
  const [trips, setTrips] = useState<TripItem[]>(getStoredTrips);
  const [deleteTarget, setDeleteTarget] = useState<TripItem | null>(null);
  const [editTarget, setEditTarget] = useState<TripItem | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    status: 'upcoming' | 'past' | 'drafts';
    dateRange: string;
    days: number;
    budgetValue: string;
  }>({
    title: '',
    status: 'upcoming',
    dateRange: '',
    days: 7,
    budgetValue: '',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenEdit = (trip: TripItem) => {
    setEditTarget(trip);
    setEditForm({
      title: trip.title,
      status: trip.status,
      dateRange: trip.dateRange,
      days: trip.days,
      budgetValue: trip.budgetValue,
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    setTrips((prev) => {
      const updated = prev.map((t) => {
        if (t.id === editTarget.id) {
          return {
            ...t,
            title: editForm.title.trim() || t.title,
            status: editForm.status,
            dateRange: editForm.dateRange.trim() || t.dateRange,
            days: editForm.days > 0 ? editForm.days : t.days,
            budgetValue: editForm.budgetValue.trim() || t.budgetValue,
          };
        }
        return t;
      });
      saveStoredTrips(updated);
      return updated;
    });

    showToast(`Roteiro "${editForm.title || editTarget.title}" atualizado com sucesso!`);
    setEditTarget(null);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Global shortcut ⌘N helper
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        navigate('/app/nova');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // Derived filtered & searched trips
  const filteredTrips = useMemo(() => {
    return trips
      .filter((trip) => {
        if (filter !== 'all' && trip.status !== filter) return false;
        if (!searchQuery.trim()) return true;
        const query = searchQuery.toLowerCase();
        return (
          trip.title.toLowerCase().includes(query) ||
          trip.airportCode.toLowerCase().includes(query) ||
          trip.dateRange.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'days') return b.days - a.days;
        if (sortBy === 'stops') return b.stops - a.stops;
        return 0; // Default order
      });
  }, [trips, filter, searchQuery, sortBy]);

  // Calculated dynamic dashboard metrics
  const totalDays = trips.reduce((acc, t) => acc + t.days, 0);
  const totalStops = trips.reduce((acc, t) => acc + t.stops, 0);
  const estimatedWalkingKm = (totalStops * 0.42).toFixed(1);

  // Duplicate a trip
  const handleDuplicateTrip = (targetTrip: TripItem) => {
    const newTrip: TripItem = {
      ...targetTrip,
      id: `${targetTrip.id}-copy-${Date.now()}`,
      title: `${targetTrip.title} (Cópia)`,
      dateBadge: 'Novo Rascunho',
      isDateBadgePulse: false,
      status: 'upcoming',
    };
    setTrips((prev) => {
      const updated = [newTrip, ...prev];
      saveStoredTrips(updated);
      return updated;
    });
    showToast(`Roteiro "${targetTrip.title}" duplicado com sucesso!`);
  };

  // Copy shareable link
  const handleShareTrip = (targetTrip: TripItem) => {
    const shareUrl = `${window.location.origin}/app/viagens/${targetTrip.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
    }
    showToast(`Link de compartilhamento copiado: travecto.app/share/${targetTrip.id}`);
  };

  // Confirm delete
  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      setTrips((prev) => {
        const updated = prev.filter((t) => t.id !== deleteTarget.id);
        saveStoredTrips(updated);
        return updated;
      });
      showToast(`Roteiro "${deleteTarget.title}" excluído.`);
      setDeleteTarget(null);
    }
  };

  // Restore initial demo trips
  const handleResetToDemoTrips = () => {
    saveStoredTrips(INITIAL_TRIPS);
    setTrips(INITIAL_TRIPS);
    showToast('Roteiros de demonstração restaurados.');
  };

  return (
    <div className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen">
      {/* Fixed Sidebar */}
      <DashboardSidebar currentPath="trips" />

      {/* Main Content Area indented for Sidebar */}
      <div className="pl-64">
        {/* Fixed Topbar */}
        <DashboardHeader />

        <main className="relative pt-16 bg-surface w-full min-h-screen">
          <div className="flex flex-col w-full">
            <div className="px-space-base md:px-margin py-space-xl flex flex-col gap-space-2xl max-w-7xl mx-auto w-full">
              {/* ========================================================================= */}
              {/* TOP SECTION: WELCOME & HIGH-DENSITY METRICS BAR                          */}
              {/* ========================================================================= */}
              <header className="flex flex-col gap-space-lg">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
                  <div className="flex items-center gap-space-md">
                    <div className="relative">
                      <img
                        alt="Sofia Traveler Profile"
                        className="w-14 h-14 rounded-full object-cover shadow-sm bg-surface-container-high ring-2 ring-surface-container-lowest"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCx0QlsORyMAT2HevNYiNgAEHltSS0re2cU0FBvhfG-QliTKsGaOokg0q6PLQWcpUBvu8QAnBaiGMayhVy_lhzVIX03-xT3nZzNALN_Li6KgpbPevFOKILcYVfCT2dGaBrgFq17YwWis1y7S24YSOawG4IKxGqBQj0nf1MuTIjx3rnWvSR7MwO7jtjWngko7XJq8cYaAXagRG0R_gNJKA4zqytKJJVBvOEWUU9mUz6g"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-secondary ring-2 ring-surface-container-lowest"></span>
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-space-xs">
                        <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                          Workspace Pessoal
                        </span>
                        <span className="text-outline-variant">•</span>
                        <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold">
                          Sincronizado
                        </span>
                      </div>
                      <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                        Olá, Sofia. <span className="text-on-surface-variant font-normal">Para onde vamos na próxima aventura?</span>
                      </h1>
                    </div>
                  </div>

                  <div className="flex items-center gap-space-sm self-start lg:self-auto">
                    <button
                      type="button"
                      onClick={() => navigate('/app/nova')}
                      className="group relative inline-flex items-center gap-space-sm bg-primary-container hover:bg-primary text-on-primary font-headline-sm text-headline-sm px-space-lg py-space-sm rounded-lg shadow-sm hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-lg transition-transform group-hover:rotate-90">
                        add
                      </span>
                      <span>Planejar Nova Viagem</span>
                      <span className="hidden sm:inline-flex items-center ml-space-xs px-1.5 py-0.5 rounded bg-primary/30 text-on-primary text-[10px] font-label-data-sm tracking-wide font-medium">
                        ⌘N
                      </span>
                    </button>
                  </div>
                </div>

                {/* Quick Metrics Bar (Dynamic calculations) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm bg-surface-container-low p-space-sm rounded-xl border border-surface-container">
                  <div className="bg-surface-container-lowest px-space-base py-space-sm rounded-lg shadow-sm flex flex-col justify-between border border-surface-container">
                    <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                      Viagens Ativas
                    </span>
                    <div className="flex items-baseline gap-space-xs mt-space-xs">
                      <span className="font-headline-lg text-headline-lg text-on-surface font-bold">
                        {trips.length.toString().padStart(2, '0')}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">cadastradas</span>
                    </div>
                  </div>

                  <div className="bg-surface-container-lowest px-space-base py-space-sm rounded-lg shadow-sm flex flex-col justify-between border border-surface-container">
                    <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                      Duração Acumulada
                    </span>
                    <div className="flex items-baseline gap-space-xs mt-space-xs">
                      <span className="font-headline-lg text-headline-lg text-on-surface font-bold">
                        {totalDays}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">dias de roteiro</span>
                    </div>
                  </div>

                  <div className="bg-surface-container-lowest px-space-base py-space-sm rounded-lg shadow-sm flex flex-col justify-between border border-surface-container">
                    <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                      Mobilidade a Pé
                    </span>
                    <div className="flex items-baseline gap-space-xs mt-space-xs">
                      <span className="font-headline-lg text-headline-lg text-secondary font-bold">
                        {estimatedWalkingKm}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">km estimados</span>
                    </div>
                  </div>

                  <div className="bg-surface-container-lowest px-space-base py-space-sm rounded-lg shadow-sm flex flex-col justify-between border border-surface-container">
                    <div className="flex items-center justify-between">
                      <span className="font-label-data-sm text-label-data-sm uppercase tracking-wider text-outline">
                        Eficiência GTFS
                      </span>
                      <span className="material-symbols-outlined text-secondary text-base">bolt</span>
                    </div>
                    <div className="flex items-baseline gap-space-xs mt-space-xs">
                      <span className="font-headline-lg text-headline-lg text-primary font-bold">92%</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">rotas diretas</span>
                    </div>
                  </div>
                </div>

                {/* Segmented Control Filters & Search Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
                  <div className="inline-flex p-1 bg-surface-container rounded-lg" id="trip-filter-tabs">
                    <button
                      type="button"
                      onClick={() => setFilter('all')}
                      className={`px-space-base py-1.5 rounded-md font-body-md text-body-md transition-all cursor-pointer ${
                        filter === 'all'
                          ? 'text-on-surface bg-surface-container-lowest shadow-sm font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Todas <span className="font-label-data-sm text-label-data-sm text-on-surface-variant ml-1 font-semibold">({trips.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter('upcoming')}
                      className={`px-space-base py-1.5 rounded-md font-body-md text-body-md transition-all cursor-pointer ${
                        filter === 'upcoming'
                          ? 'text-on-surface bg-surface-container-lowest shadow-sm font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Próximas <span className="font-label-data-sm text-label-data-sm text-outline ml-1 font-semibold">({trips.filter((t) => t.status === 'upcoming').length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter('past')}
                      className={`px-space-base py-1.5 rounded-md font-body-md text-body-md transition-all cursor-pointer ${
                        filter === 'past'
                          ? 'text-on-surface bg-surface-container-lowest shadow-sm font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Concluídas <span className="font-label-data-sm text-label-data-sm text-outline ml-1 font-semibold">({trips.filter((t) => t.status === 'past').length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter('drafts')}
                      className={`px-space-base py-1.5 rounded-md font-body-md text-body-md transition-all cursor-pointer ${
                        filter === 'drafts'
                          ? 'text-on-surface bg-surface-container-lowest shadow-sm font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      Rascunhos <span className="font-label-data-sm text-label-data-sm text-outline ml-1 font-semibold">({trips.filter((t) => t.status === 'drafts').length})</span>
                    </button>
                  </div>

                  {/* Search and Sort controls */}
                  <div className="flex items-center gap-space-sm">
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-2.5 text-outline text-sm">search</span>
                      <input
                        type="text"
                        placeholder="Buscar por cidade ou código..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 pr-3 py-1.5 bg-surface-container-low rounded-lg text-body-sm font-sans text-on-surface placeholder:text-outline border border-surface-container focus:outline-none focus:border-primary transition-colors w-52 sm:w-64"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2 text-outline hover:text-on-surface"
                        >
                          <span className="material-symbols-outlined text-xs">close</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-space-xs text-on-surface-variant font-label-data-sm text-label-data-sm">
                      <span className="material-symbols-outlined text-base">sort</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="bg-surface-container-low border border-surface-container rounded-md px-2 py-1 text-on-surface font-semibold focus:outline-none cursor-pointer"
                      >
                        <option value="date">Data de Partida</option>
                        <option value="days">Mais Longas</option>
                        <option value="stops">Mais Paradas</option>
                      </select>
                    </div>
                  </div>
                </div>
              </header>

              {/* ========================================================================= */}
              {/* MAIN TRIP GRID: RICH ARCHITECTURAL CARDS                                  */}
              {/* ========================================================================= */}
              <section className="flex flex-col gap-space-lg">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-space-xs">
                    <span>Seus Roteiros Salvos</span>
                    <span className="font-label-data-sm text-label-data-sm text-outline font-normal px-2 py-0.5 bg-surface-container rounded-full">
                      {filteredTrips.length} {filteredTrips.length === 1 ? 'Itinerário' : 'Itinerários'}
                    </span>
                  </h2>
                </div>

                {filteredTrips.length === 0 ? (
                  <div className="bg-surface-container-low p-space-xl rounded-2xl text-center flex flex-col items-center justify-center border border-surface-container">
                    <span className="material-symbols-outlined text-4xl text-outline mb-2">flight_takeoff</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">Nenhum roteiro encontrado</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      Tente alterar os filtros ou clique abaixo para iniciar um novo planejamento.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/app/nova')}
                      className="mt-4 bg-primary text-on-primary px-4 py-2 rounded-lg font-headline-sm text-headline-sm shadow-sm hover:bg-primary/90 transition-colors"
                    >
                      Planejar Nova Viagem
                    </button>
                    <button
                      type="button"
                      onClick={handleResetToDemoTrips}
                      className="mt-2 text-primary hover:underline text-sm font-headline-sm cursor-pointer"
                    >
                      Restaurar roteiros de demonstração
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
                    {filteredTrips.map((trip) => (
                      <article
                        key={trip.id}
                        className="group relative flex flex-col bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-surface-container"
                      >
                        {/* Card Media Header */}
                        <div className="relative h-48 w-full overflow-hidden bg-surface-container">
                          <img
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            alt={trip.imageAlt}
                            src={trip.imageUrl}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-black/20"></div>

                          {/* Top Pills */}
                          <div className="absolute top-space-sm left-space-sm flex items-center gap-space-xs">
                            <span className="bg-secondary-container text-on-secondary-container px-space-sm py-1 rounded-full font-label-data-sm text-label-data-sm font-semibold shadow-sm flex items-center gap-1">
                              {trip.isDateBadgePulse && (
                                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></span>
                              )}
                              {trip.dateBadge}
                            </span>
                            <span className="bg-surface-container-lowest/90 backdrop-blur text-on-surface px-space-xs py-0.5 rounded font-label-data-sm text-label-data-sm border border-surface-container">
                              {trip.airportCode}
                            </span>
                          </div>

                          {/* Bottom Title on Image */}
                          <div className="absolute bottom-space-sm left-space-sm right-space-sm flex justify-between items-end text-inverse-on-surface">
                            <div>
                              <p className="font-label-data-sm text-label-data-sm text-surface-variant font-medium tracking-wide">
                                {trip.dateRange}
                              </p>
                              <h3 className="font-headline-sm text-headline-sm font-bold text-surface-container-lowest leading-snug drop-shadow-sm">
                                {trip.title}
                              </h3>
                            </div>
                          </div>
                        </div>

                        {/* Card Content Body */}
                        <div className="p-space-base flex flex-col flex-1 justify-between gap-space-md">
                          {/* Tabular Metrics Matrix */}
                          <div className="grid grid-cols-3 gap-space-xs py-space-xs bg-surface-container-low rounded-lg p-space-xs text-center border border-surface-container">
                            <div className="flex flex-col">
                              <span className="font-label-data-sm text-label-data-sm text-outline uppercase">Duração</span>
                              <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                                {trip.days} Dias
                              </span>
                            </div>
                            <div className="flex flex-col bg-surface-container-lowest rounded shadow-sm border border-surface-container">
                              <span className="font-label-data-sm text-label-data-sm text-outline uppercase">Paradas</span>
                              <span className="font-headline-sm text-headline-sm text-primary font-semibold">
                                {trip.stops} Locais
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-label-data-sm text-label-data-sm text-outline uppercase">Gastronomia</span>
                              <span className="font-headline-sm text-headline-sm text-tertiary font-semibold">
                                {trip.foodSpots} Spots
                              </span>
                            </div>
                          </div>

                          {/* Transit & GTFS Integration Chips */}
                          <div className="flex flex-col gap-space-xxs">
                            <span className="font-label-data-sm text-label-data-sm text-outline uppercase tracking-wider">
                              Passes &amp; Redes Mapeadas
                            </span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {trip.passes.map((pass, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-badge-transit text-badge-transit border border-surface-container"
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${pass.dotColor} mr-1`}></span>
                                  {pass.name}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Budget Row */}
                          <div className="flex items-center justify-between px-space-sm py-space-xs bg-surface-container rounded-lg border border-surface-container">
                            <span className="font-label-data-sm text-label-data-sm text-outline">
                              {trip.budgetLabel}
                            </span>
                            <span
                              className={`font-label-data-md text-label-data-md font-semibold ${
                                trip.budgetHighlightClass || 'text-on-surface'
                              }`}
                            >
                              {trip.budgetValue}{' '}
                              <span className="text-on-surface-variant font-normal text-xs">{trip.budgetSub}</span>
                            </span>
                          </div>

                          {/* Card Actions */}
                          <div className="pt-space-xs flex items-center justify-between gap-space-xs border-t border-surface-container">
                            <button
                              type="button"
                              onClick={() => navigate(trip.id === 'tokyo-kyoto' ? '/app/viagens/tokyo-day-01' : `/app/viagens/${trip.id}`)}
                              className={`flex-1 font-headline-sm text-headline-sm py-2 px-space-base rounded-md flex items-center justify-center gap-space-xs shadow-sm transition-colors cursor-pointer ${
                                trip.primaryActionClass || 'bg-primary text-on-primary hover:bg-primary/90'
                              }`}
                            >
                              <span>{trip.primaryActionLabel}</span>
                              <span className="material-symbols-outlined text-base">
                                {trip.primaryActionIcon}
                              </span>
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(trip)}
                                className="p-2 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                                title="Editar Roteiro"
                              >
                                <span className="material-symbols-outlined text-lg">edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateTrip(trip)}
                                className="p-2 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                                title="Duplicar Roteiro"
                              >
                                <span className="material-symbols-outlined text-lg">content_copy</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShareTrip(trip)}
                                className="p-2 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                                title="Compartilhar"
                              >
                                <span className="material-symbols-outlined text-lg">share</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(trip)}
                                className="p-2 rounded-md hover:bg-error-container text-error transition-colors cursor-pointer"
                                title="Excluir"
                              >
                                <span className="material-symbols-outlined text-lg">delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* ========================================================================= */}
              {/* SECTION 3: SMART TRAVEL IDEAS / GTFS EFFICIENCY HUB                       */}
              {/* ========================================================================= */}
              <section className="flex flex-col gap-space-lg bg-surface-container-low p-space-lg md:p-space-xl rounded-2xl relative overflow-hidden border border-surface-container">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-sm z-10">
                  <div>
                    <div className="flex items-center gap-space-xs mb-space-xxs">
                      <span className="material-symbols-outlined text-primary text-xl">recommend</span>
                      <span className="font-badge-transit text-badge-transit uppercase tracking-wider text-primary font-bold">
                        Mobilidade Urbana &amp; Inteligência Territorial
                      </span>
                    </div>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                      Destinos com melhor custo-benefício em transporte
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
                      Cidades com malhas de metrô, ciclovias de alta capacidade e dados de transit GTFS em tempo real certificados pela Travecto.
                    </p>
                  </div>
                  <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold bg-surface-container-lowest px-space-sm py-1 rounded-full shadow-sm border border-surface-container">
                    Índice GTFS de Pontualidade &gt; 98%
                  </span>
                </div>

                {/* Destinations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-base z-10">
                  {/* Berlim */}
                  <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-space-md border border-surface-container">
                    <div className="flex flex-col gap-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-headline-md text-headline-md text-on-surface font-bold">Berlim, Alemanha</span>
                        <span className="font-badge-transit text-badge-transit px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-bold">
                          BVG + S-Bahn
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        Sistema sem catracas mecânicas, alta pontualidade e integração plena entre trem rápido e balsas urbanas.
                      </p>
                    </div>
                    <div className="flex flex-col gap-space-sm pt-space-xs border-t border-surface-container">
                      <div className="flex items-center justify-between font-label-data-sm text-label-data-sm">
                        <span className="text-outline">Custo Diário Estimado:</span>
                        <span className="text-on-surface font-semibold">€ 9,00 / dia</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/app/nova?city=Berlim')}
                        className="w-full bg-surface-container hover:bg-primary hover:text-on-primary text-primary font-headline-sm text-headline-sm py-2 px-space-base rounded-lg transition-colors flex items-center justify-center gap-space-xs cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-base">add_circle</span>
                        <span>Criar Roteiro 1-Click</span>
                      </button>
                    </div>
                  </div>

                  {/* Seul */}
                  <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-space-md border border-surface-container">
                    <div className="flex flex-col gap-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-headline-md text-headline-md text-on-surface font-bold">Seul, Coreia do Sul</span>
                        <span className="font-badge-transit text-badge-transit px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container font-bold">
                          T-Money Hub
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        Metrô ultra veloz climatizado, Wi-Fi 5G contínuo em túneis e conexão direta para Incheon por trem expresso AREX.
                      </p>
                    </div>
                    <div className="flex flex-col gap-space-sm pt-space-xs border-t border-surface-container">
                      <div className="flex items-center justify-between font-label-data-sm text-label-data-sm">
                        <span className="text-outline">Custo Diário Estimado:</span>
                        <span className="text-on-surface font-semibold">₩ 4.500 / dia (~R$ 17)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/app/nova?city=Seul')}
                        className="w-full bg-surface-container hover:bg-primary hover:text-on-primary text-primary font-headline-sm text-headline-sm py-2 px-space-base rounded-lg transition-colors flex items-center justify-center gap-space-xs cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-base">add_circle</span>
                        <span>Criar Roteiro 1-Click</span>
                      </button>
                    </div>
                  </div>

                  {/* Amsterdã */}
                  <div className="bg-surface-container-lowest p-space-base rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-space-md border border-surface-container">
                    <div className="flex flex-col gap-space-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-headline-md text-headline-md text-on-surface font-bold">Amsterdã, Holanda</span>
                        <span className="font-badge-transit text-badge-transit px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-bold">
                          GVB + Ciclovias
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant">
                        Referência global de mobilidade ativa com ciclovias segregadas, VLTs elétricos silenciosos e ferries gratuitos.
                      </p>
                    </div>
                    <div className="flex flex-col gap-space-sm pt-space-xs border-t border-surface-container">
                      <div className="flex items-center justify-between font-label-data-sm text-label-data-sm">
                        <span className="text-outline">Custo Diário Estimado:</span>
                        <span className="text-on-surface font-semibold">€ 8,50 / dia</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/app/nova?city=Amsterd%C3%A3')}
                        className="w-full bg-surface-container hover:bg-primary hover:text-on-primary text-primary font-headline-sm text-headline-sm py-2 px-space-base rounded-lg transition-colors flex items-center justify-center gap-space-xs cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-base">add_circle</span>
                        <span>Criar Roteiro 1-Click</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[100] bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-2xl flex items-center gap-space-sm border border-surface-container animate-in slide-in-from-bottom-5 duration-200">
          <span className="material-symbols-outlined text-secondary text-xl">check_circle</span>
          <span className="font-body-md text-body-md font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Modal de Edição de Roteiro */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-space-base">
          <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-2xl max-w-lg w-full flex flex-col gap-space-md animate-in fade-in zoom-in-95 duration-200 border border-surface-container">
            <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
              <div className="flex items-center gap-space-xs text-primary">
                <span className="material-symbols-outlined text-2xl">edit_note</span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Editar Roteiro
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-on-surface-variant">Título do Roteiro</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                    className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                  >
                    <option value="upcoming">Próxima Viagem</option>
                    <option value="past">Concluída</option>
                    <option value="drafts">Rascunho</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant">Duração (Diárias)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={editForm.days}
                    onChange={(e) => setEditForm({ ...editForm, days: parseInt(e.target.value, 10) || 1 })}
                    className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant">Período / Datas</label>
                  <input
                    type="text"
                    value={editForm.dateRange}
                    onChange={(e) => setEditForm({ ...editForm, dateRange: e.target.value })}
                    placeholder="Ex: 15 a 21 de Novembro"
                    className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant">Orçamento Estimado</label>
                  <input
                    type="text"
                    value={editForm.budgetValue}
                    onChange={(e) => setEditForm({ ...editForm, budgetValue: e.target.value })}
                    placeholder="Ex: R$ 5.950"
                    className="w-full bg-surface-container-low border border-surface-container rounded-lg px-space-sm py-2 text-on-surface font-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-space-sm pt-space-sm border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-space-base py-2 rounded-lg text-on-surface-variant hover:bg-surface-container font-body-md text-body-md transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-space-lg py-2 rounded-lg bg-primary text-on-primary font-headline-sm text-headline-sm hover:bg-primary/90 transition-colors cursor-pointer shadow-sm flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-base">save</span>
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Deletions */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-space-base">
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xl max-w-sm w-full flex flex-col gap-space-md animate-in fade-in zoom-in-95 duration-200 border border-surface-container">
            <div className="flex items-center gap-space-sm text-error">
              <span className="material-symbols-outlined text-2xl">warning</span>
              <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                Excluir este roteiro?
              </h4>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Você está prestes a remover <strong className="text-on-surface font-semibold">"{deleteTarget.title}"</strong>. Todos os dados de passagens, mapas e rotas salvos offline serão removidos.
            </p>
            <div className="flex items-center justify-end gap-space-sm pt-space-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-space-base py-2 rounded-lg text-on-surface-variant hover:bg-surface-container font-body-md text-body-md transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-space-base py-2 rounded-lg bg-error text-on-error font-body-md text-body-md hover:bg-error/90 transition-colors cursor-pointer shadow-sm"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
