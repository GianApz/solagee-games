import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, Film, MapPin, RefreshCw, Search, X } from 'lucide-react';

const THEATER_STORAGE_KEY = 'solagee_cinema_theater';
const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];

function formatDayCard(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    weekday: WEEKDAYS[dt.getDay()] || '',
    day: d,
    month: MONTHS[m - 1] || '',
  };
}

function getLimaNowInfo() {
  const limaNow = new Date(Date.now() - 5 * 60 * 60 * 1000);
  return {
    dateStr: limaNow.toISOString().slice(0, 10),
    timeStr: limaNow.toISOString().slice(11, 16),
  };
}

function getLangBadgeStyle(language) {
  if (language === 'DOBLADA' || language === 'ESPAÑOL') {
    return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
  }
  if (language === 'SUBTITULADA') {
    return 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30';
  }
  return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700';
}

export default function CinemaTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedTheaterId, setSelectedTheaterId] = useState(() => {
    try {
      return localStorage.getItem(THEATER_STORAGE_KEY) || 'cp-alcazar';
    } catch {
      return 'cp-alcazar';
    }
  });
  const [selectedDate, setSelectedDate] = useState('');
  const [langFilter, setLangFilter] = useState('all'); // 'all' | 'es' | 'sub'
  const [searchQuery, setSearchQuery] = useState('');

  const loadCartelera = useCallback(async (forceFresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const url = forceFresh ? `./cartelera.json?t=${Date.now()}` : './cartelera.json';
      const res = await fetch(url);
      if (!res.ok) throw new Error('No se pudo cargar cartelera.json');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('./cartelera.json')
      .then((res) => {
        if (!res.ok) throw new Error('No se pudo cargar cartelera.json');
        return res.json();
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const theaters = useMemo(() => data?.theaters || [], [data]);

  const activeTheater = useMemo(() => {
    if (theaters.length === 0) return null;
    return theaters.find((t) => t.id === selectedTheaterId) || theaters[0];
  }, [theaters, selectedTheaterId]);

  useEffect(() => {
    if (activeTheater?.id) {
      try {
        localStorage.setItem(THEATER_STORAGE_KEY, activeTheater.id);
      } catch {}
    }
  }, [activeTheater]);

  const limaNow = useMemo(() => getLimaNowInfo(), []);

  const availableDates = useMemo(() => {
    const allDates = Object.keys(activeTheater?.dates || {}).sort();
    const upcoming = allDates.filter((d) => d >= limaNow.dateStr);
    return upcoming.length > 0 ? upcoming : allDates;
  }, [activeTheater, limaNow.dateStr]);

  const activeDate = useMemo(() => {
    if (availableDates.length === 0) return '';
    return availableDates.includes(selectedDate) ? selectedDate : availableDates[0];
  }, [availableDates, selectedDate]);

  const moviesForDay = useMemo(() => {
    const raw = activeTheater?.dates?.[activeDate] || [];
    const q = searchQuery.trim().toLowerCase();

    return raw
      .filter((movie) => !q || movie.title.toLowerCase().includes(q))
      .map((movie) => {
        if (langFilter === 'all') return movie;
        const filteredGroups = movie.groups.filter((g) => {
          if (langFilter === 'es') return g.language === 'DOBLADA' || g.language === 'ESPAÑOL';
          if (langFilter === 'sub') return g.language === 'SUBTITULADA';
          return true;
        });
        return { ...movie, groups: filteredGroups };
      })
      .filter((m) => m.groups.length > 0);
  }, [activeTheater, activeDate, langFilter, searchQuery]);

  const updatedLabel = useMemo(() => {
    if (!data?.updatedAt) return '';
    try {
      return new Date(data.updatedAt).toLocaleString('es-PE', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }, [data]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-8 text-center space-y-3">
        <RefreshCw className="w-7 h-7 text-[#EB4A36] animate-spin mx-auto" />
        <p className="text-sm text-zinc-600 dark:text-zinc-300">Cargando cartelera de cines...</p>
      </div>
    );
  }

  if (error || !activeTheater) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-6 text-center space-y-3">
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {error || 'Sin datos de cartelera'}
        </p>
        <button
          type="button"
          onClick={() => loadCartelera(true)}
          className="px-4 py-2 rounded-xl bg-[#EB4A36] text-white text-xs font-bold cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const isViewingToday = activeDate === limaNow.dateStr;

  return (
    <div className="space-y-4">
      {/* Selector de sede */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#EB4A36]" />
            Elige tu cine
          </span>
          <button
            type="button"
            onClick={() => loadCartelera(true)}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
            title="Refrescar datos"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            {updatedLabel ? `Act: ${updatedLabel}` : 'Actualizar'}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {theaters.map((t) => {
            const active = t.id === activeTheater.id;
            const isCinemark = t.chain === 'Cinemark';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTheaterId(t.id)}
                className={`shrink-0 px-3 py-2 rounded-xl border text-left transition active:scale-95 cursor-pointer ${
                  active
                    ? isCinemark
                      ? 'bg-[#EB4A36] border-[#EB4A36] text-white shadow-sm'
                      : 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#1A1C21] border-[#E5E2D9] dark:border-[#2A2D35] text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <span
                  className={`block text-[9px] font-extrabold uppercase tracking-wider ${
                    active
                      ? 'text-white/85'
                      : isCinemark
                      ? 'text-[#EB4A36]'
                      : 'text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {t.chain}
                </span>
                <span className="block text-xs font-bold whitespace-nowrap">
                  {t.name.replace(/^CP\s+/, '').replace(/^Cinemark\s+/, '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selector de días estilo tarjeta como la captura */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {availableDates.map((dateStr) => {
          const { weekday, day, month } = formatDayCard(dateStr);
          const active = dateStr === activeDate;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDate(dateStr)}
              className={`shrink-0 w-[70px] py-2 px-1 rounded-xl border text-center transition active:scale-95 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#1A1C21] border-2 border-[#EB4A36] text-[#EB4A36] shadow-xs'
                  : 'bg-white dark:bg-[#1A1C21] border-[#E5E2D9] dark:border-[#2A2D35] text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <span className="block text-[10px] font-bold truncate">{weekday}</span>
              <span
                className={`block font-mono text-xl font-bold leading-tight ${
                  active ? 'text-[#EB4A36]' : 'text-zinc-900 dark:text-white'
                }`}
              >
                {day}
              </span>
              <span className="block text-[10px] opacity-80">{month}</span>
            </button>
          );
        })}
      </div>

      {/* Buscador + Filtro de idioma */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar película..."
            className="w-full rounded-xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] pl-9 pr-8 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#EB4A36]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-white dark:bg-[#1A1C21] p-1 rounded-xl border border-[#E5E2D9] dark:border-[#2A2D35]">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'es', label: 'Doblada / Esp' },
            { id: 'sub', label: 'Subtitulada' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLangFilter(f.id)}
              className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                langFilter === f.id
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de películas */}
      {moviesForDay.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-6 text-center space-y-2">
          <Film className="w-7 h-7 text-zinc-400 mx-auto" />
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No hay funciones con ese filtro para este día.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {moviesForDay.map((movie, idx) => (
            <article
              key={`${movie.title}-${idx}`}
              className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-3 flex gap-3.5 shadow-2xs"
            >
              {/* Póster */}
              <div className="w-[88px] shrink-0">
                {movie.poster ? (
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    loading="lazy"
                    className="w-[88px] h-[132px] object-cover rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-[#E5E2D9] dark:border-[#2A2D35]"
                  />
                ) : (
                  <div className="w-[88px] h-[132px] rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <Film className="w-7 h-7" />
                  </div>
                )}
              </div>

              {/* Detalle y horarios */}
              <div className="flex-1 min-w-0 space-y-2.5">
                <div>
                  <h3 className="font-extrabold text-[14px] text-zinc-900 dark:text-white leading-snug">
                    {movie.title}
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                    {movie.genre && <span>{movie.genre}</span>}
                    {movie.genre && movie.duration && <span>•</span>}
                    {movie.duration && (
                      <span className="inline-flex items-center gap-0.5 text-zinc-800 dark:text-zinc-200 font-bold">
                        <Clock className="w-3 h-3 text-[#EB4A36]" />
                        {movie.duration}
                      </span>
                    )}
                    {movie.rating && (
                      <>
                        <span>•</span>
                        <span>{movie.rating}</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Grupos de formato + idioma + horarios */}
                <div className="space-y-2.5">
                  {movie.groups.map((group) => (
                    <div key={group.label} className="space-y-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide border ${getLangBadgeStyle(
                          group.language
                        )}`}
                      >
                        {group.label}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {group.times.map((time) => {
                          const isPast = isViewingToday && time < limaNow.timeStr;
                          return (
                            <span
                              key={time}
                              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border ${
                                isPast
                                  ? 'bg-[#F7F5F0] dark:bg-[#111215] border-[#E5E2D9] dark:border-[#23262E] text-zinc-400 dark:text-zinc-600 line-through'
                                  : 'bg-[#F7F5F0] dark:bg-[#111215] border-[#D5D1C7] dark:border-[#323640] text-zinc-900 dark:text-zinc-100'
                              }`}
                            >
                              {time}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Enlace directo a la sede oficial */}
      <a
        href={activeTheater.url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-3 rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] text-xs font-bold text-[#EB4A36] flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-2xs"
      >
        <ExternalLink className="w-4 h-4" />
        Abrir {activeTheater.name} oficial (comprar entradas)
      </a>
    </div>
  );
}
