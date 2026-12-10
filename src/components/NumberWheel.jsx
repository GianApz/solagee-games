import { useMemo, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import Wheel from './Wheel';

const RANGE_PRESETS = [
  { label: '1–10', min: 1, max: 10 },
  { label: '1–20', min: 1, max: 20 },
  { label: '1–50', min: 1, max: 50 },
  { label: '1–100', min: 1, max: 100 },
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
      {/* Resultado */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] px-4 py-3 flex items-center justify-between shadow-2xs">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Número seleccionado
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            Quedan {availableNumbers.length} de {allNumbers.length}
          </p>
        </div>
        <div
          key={lastResult ?? 'empty'}
          className="font-mono text-4xl font-bold tabular-nums text-[#EB4A36] animate-pop-in min-w-[3rem] text-right"
        >
          {lastResult !== null ? lastResult : '—'}
        </div>
      </div>

      {/* Ruleta */}
      <Wheel
        items={availableNumbers}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        emptyMessage="Ya salieron todos los números. Pulsa Reiniciar."
      />

      {/* Configuración */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-4 space-y-3.5 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Rango rápido</h3>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs text-[#EB4A36] font-bold cursor-pointer"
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
                className={`py-2 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer border ${
                  selected
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white'
                    : 'bg-[#F7F5F0] dark:bg-[#111215] text-zinc-700 dark:text-zinc-300 border-[#E5E2D9] dark:border-[#2A2D35]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Desde
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={min}
              onChange={(e) => {
                setMin(parseInt(e.target.value || '0', 10));
                setUsedNumbers([]);
              }}
              className="mt-1 w-full rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#DFDCD2] dark:border-[#2A2D35] px-3 py-2 text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#EB4A36]"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              Hasta
            </span>
            <input
              type="number"
              inputMode="numeric"
              value={max}
              onChange={(e) => {
                setMax(parseInt(e.target.value || '0', 10));
                setUsedNumbers([]);
              }}
              className="mt-1 w-full rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#DFDCD2] dark:border-[#2A2D35] px-3 py-2 text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#EB4A36]"
            />
          </label>
        </div>

        {rangeTooLarge && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            Máximo 100 sectores visibles ({start} al {start + 99}).
          </p>
        )}

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No repetir hasta reiniciar
          </span>
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => {
              setNoRepeat(e.target.checked);
              setUsedNumbers([]);
            }}
            className="w-5 h-5 accent-[#EB4A36] cursor-pointer"
          />
        </label>
      </div>

      {/* Historial */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-4 shadow-2xs">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-sm">
            Historial ({usedNumbers.length})
          </h3>
          {usedNumbers.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-zinc-500 hover:text-rose-500 inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
        </div>
        {usedNumbers.length === 0 ? (
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Aún no ha salido ningún número.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {usedNumbers.map((num, idx) => (
              <span
                key={`${num}-${idx}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                  idx === 0
                    ? 'bg-[#EB4A36]/12 text-[#EB4A36] border border-[#EB4A36]/30'
                    : 'bg-[#F7F5F0] dark:bg-[#111215] text-zinc-700 dark:text-zinc-300 border border-[#E5E2D9] dark:border-[#2A2D35]'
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
