import { useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, Film, MapPin, RefreshCw } from 'lucide-react';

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

function getLangBadgeStyle(language) {
  if (language === 'DOBLADA' || language === 'ESPAÑOL') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  }
  if (language === 'SUBTITULADA') {
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
  }
  return 'bg-slate-800 text-slate-300 border-slate-700';
}

export default function CinemaTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedTheaterId, setSelectedTheaterId] = useState('cp-alcazar');
  const [selectedDate, setSelectedDate] = useState('');
  const [langFilter, setLangFilter] = useState('all'); // 'all' | 'es' | 'sub'

  const loadCartelera = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`./cartelera.json?t=${Date.now()}`);
      if (!res.ok) throw new Error('No se pudo cargar cartelera.json');
      const json = await res.json();
      setData(json);
      const firstTheater = json.theaters?.[0];
      if (firstTheater) {
        const currentExists = json.theaters.some((t) => t.id === selectedTheaterId);
        const targetTheater = currentExists
          ? json.theaters.find((t) => t.id === selectedTheaterId)
          : firstTheater;
        if (!currentExists) setSelectedTheaterId(firstTheater.id);
        const dates = Object.keys(targetTheater.dates || {});
        if (dates.length > 0) setSelectedDate(dates[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCartelera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const theaters = data?.theaters || [];
  const activeTheater = theaters.find((t) => t.id === selectedTheaterId) || theaters[0];
  const availableDates = useMemo(
    () => Object.keys(activeTheater?.dates || {}).sort(),
    [activeTheater]
  );

  useEffect(() => {
    if (availableDates.length > 0 && !availableDates.includes(selectedDate)) {
      setSelectedDate(availableDates[0]);
    }
  }, [availableDates, selectedDate]);

  const moviesForDay = useMemo(() => {
    const raw = activeTheater?.dates?.[selectedDate] || [];
    if (langFilter === 'all') return raw;

    return raw
      .map((movie) => {
        const filteredGroups = movie.groups.filter((g) => {
          if (langFilter === 'es') return g.language === 'DOBLADA' || g.language === 'ESPAÑOL';
          if (langFilter === 'sub') return g.language === 'SUBTITULADA';
          return true;
        });
        return { ...movie, groups: filteredGroups };
      })
      .filter((m) => m.groups.length > 0);
  }, [activeTheater, selectedDate, langFilter]);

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

  if (loading) {
    return (
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center space-y-3">
        <RefreshCw className="w-7 h-7 text-indigo-400 animate-spin mx-auto" />
        <p className="text-sm text-slate-300">Cargando cartelera de cines...</p>
      </div>
    );
  }

  if (error || !activeTheater) {
    return (
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 text-center space-y-3">
        <p className="text-sm text-rose-400">{error || 'Sin datos de cartelera'}</p>
        <button
          type="button"
          onClick={loadCartelera}
          className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-xs font-bold cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Selector de sede */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-rose-400" />
            Elige tu cine
          </span>
          {updatedLabel && (
            <span className="text-[10px] text-slate-500">Act: {updatedLabel}</span>
          )}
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
                      ? 'bg-rose-500/20 border-rose-500 text-white shadow-md shadow-rose-500/15'
                      : 'bg-sky-500/20 border-sky-400 text-white shadow-md shadow-sky-500/15'
                    : 'bg-slate-900/90 border-slate-800 text-slate-300'
                }`}
              >
                <span
                  className={`block text-[9px] font-extrabold uppercase tracking-wider ${
                    isCinemark ? 'text-rose-400' : 'text-sky-400'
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
      <div className="flex gap-2 overflow-x-auto pb-1">
        {availableDates.map((dateStr) => {
          const { weekday, day, month } = formatDayCard(dateStr);
          const active = dateStr === selectedDate;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDate(dateStr)}
              className={`shrink-0 w-[72px] py-2 px-1 rounded-xl border text-center transition active:scale-95 cursor-pointer ${
                active
                  ? 'bg-rose-500/12 border-rose-500 text-rose-400 shadow-sm'
                  : 'bg-slate-900/90 border-slate-800 text-slate-300'
              }`}
            >
              <span className="block text-[10px] font-semibold truncate">{weekday}</span>
              <span className={`block text-xl font-black leading-tight ${active ? 'text-rose-400' : 'text-white'}`}>
                {day}
              </span>
              <span className="block text-[10px] opacity-80">{month}</span>
            </button>
          );
        })}
      </div>

      {/* Filtro rápido de idioma */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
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
                ? 'bg-indigo-500 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista de películas */}
      {moviesForDay.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 text-center space-y-2">
          <Film className="w-7 h-7 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-400">
            No hay funciones con ese filtro para este día.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {moviesForDay.map((movie, idx) => (
            <article
              key={`${movie.title}-${idx}`}
              className="rounded-2xl bg-slate-900/85 border border-slate-800/90 p-3 flex gap-3.5"
            >
              {/* Póster */}
              <div className="w-24 shrink-0">
                {movie.poster ? (
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    loading="lazy"
                    className="w-24 h-36 object-cover rounded-xl bg-slate-800 border border-slate-800"
                  />
                ) : (
                  <div className="w-24 h-36 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500">
                    <Film className="w-7 h-7" />
                  </div>
                )}
              </div>

              {/* Detalle y horarios */}
              <div className="flex-1 min-w-0 space-y-2.5">
                <div>
                  <h3 className="font-extrabold text-sm text-white leading-snug">
                    {movie.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                    {movie.genre && <span>{movie.genre}</span>}
                    {movie.genre && movie.duration && <span>•</span>}
                    {movie.duration && (
                      <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
                        <Clock className="w-3 h-3" />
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
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide border ${getLangBadgeStyle(
                            group.language
                          )}`}
                        >
                          {group.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {group.times.map((time) => (
                          <span
                            key={time}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-slate-100"
                          >
                            {time}
                          </span>
                        ))}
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
        className="w-full py-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-bold text-indigo-300 flex items-center justify-center gap-2 active:scale-[0.98] transition"
      >
        <ExternalLink className="w-4 h-4" />
        Abrir {activeTheater.name} oficial (comprar entradas)
      </a>
    </div>
  );
}
