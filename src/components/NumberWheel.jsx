import { useMemo, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import Wheel from './Wheel';

const RANGE_PRESETS = [
  { label: '1-10', min: 1, max: 10 },
  { label: '1-20', min: 1, max: 20 },
  { label: '1-50', min: 1, max: 50 },
  { label: '1-100', min: 1, max: 100 },
];

export default function NumberWheel({ soundEnabled }) {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(20);
  const [noRepeat, setNoRepeat] = useState(true);
  const [usedNumbers, setUsedNumbers] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  const safeMin = Number.isFinite(min) ? min : 1;
  const safeMax = Number.isFinite(max) ? max : 20;
  const start = Math.min(safeMin, safeMax);
  const end = Math.max(safeMin, safeMax);

  const allNumbers = useMemo(() => {
    const total = end - start + 1;
    const capped = Math.min(total, 100);
    return Array.from({ length: capped }, (_, i) => start + i);
  }, [start, end]);

  const availableNumbers = useMemo(() => {
    if (!noRepeat) return allNumbers;
    const usedSet = new Set(usedNumbers);
    return allNumbers.filter((n) => !usedSet.has(n));
  }, [allNumbers, noRepeat, usedNumbers]);

  const handleResult = (winner) => {
    setLastResult(winner);
    if (noRepeat) {
      setUsedNumbers((prev) => [winner, ...prev]);
    } else {
      setUsedNumbers((prev) => [winner, ...prev.slice(0, 19)]);
    }
  };

  const applyPreset = (pMin, pMax) => {
    setMin(pMin);
    setMax(pMax);
    setUsedNumbers([]);
    setLastResult(null);
  };

  const handleReset = () => {
    setUsedNumbers([]);
    setLastResult(null);
  };

  const rangeTooLarge = end - start + 1 > 100;

  return (
    <div className="space-y-4">
      {/* Resultado compacto arriba */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Número seleccionado
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Quedan {availableNumbers.length} de {allNumbers.length}
          </p>
        </div>
        <div
          key={lastResult ?? 'empty'}
          className="text-4xl font-black text-amber-300 animate-pop-in min-w-[3rem] text-right"
        >
          {lastResult !== null ? lastResult : '—'}
        </div>
      </div>

      {/* Ruleta protagonista */}
      <Wheel
        items={availableNumbers}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        emptyMessage="Ya salieron todos los números. Pulsa Reiniciar."
      />

      {/* Configuración móvil */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-200">Rango rápido</h3>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs text-indigo-400 active:text-indigo-300 font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {RANGE_PRESETS.map((preset) => {
            const selected = start === preset.min && end === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.min, preset.max)}
                className={`py-2 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer ${
                  selected
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/25'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] text-slate-400">Desde</span>
            <input
              type="number"
              inputMode="numeric"
              value={min}
              onChange={(e) => {
                setMin(parseInt(e.target.value || '0', 10));
                setUsedNumbers([]);
              }}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </label>
          <label className="block">
            <span className="text-[11px] text-slate-400">Hasta</span>
            <input
              type="number"
              inputMode="numeric"
              value={max}
              onChange={(e) => {
                setMax(parseInt(e.target.value || '0', 10));
                setUsedNumbers([]);
              }}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </label>
        </div>

        {rangeTooLarge && (
          <p className="text-xs text-amber-400">
            Máximo 100 sectores visibles ({start} al {start + 99}).
          </p>
        )}

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-sm text-slate-300">No repetir hasta reiniciar</span>
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => {
              setNoRepeat(e.target.checked);
              setUsedNumbers([]);
            }}
            className="w-5 h-5 accent-indigo-500 cursor-pointer"
          />
        </label>
      </div>

      {/* Historial */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="font-bold text-slate-200 text-sm">
            Historial ({usedNumbers.length})
          </h3>
          {usedNumbers.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-slate-400 active:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
        </div>
        {usedNumbers.length === 0 ? (
          <p className="text-xs text-slate-500">Aún no ha salido ningún número.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {usedNumbers.map((num, idx) => (
              <span
                key={`${num}-${idx}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  idx === 0
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {num}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
