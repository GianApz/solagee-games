import { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import Wheel from './Wheel';
import { vibrate } from '../utils/sound';

const STORAGE_KEY = 'solagee_custom_wheel_items';
const DEFAULT_ITEMS = ['Pizza', 'Hamburguesa', 'Tacos', 'Sushi', 'Pasta', 'Empanadas'];

export default function CustomWheel({ soundEnabled }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignorar errores de localStorage
    }
    return DEFAULT_ITEMS;
  });

  const [inputValue, setInputValue] = useState('');
  const [noRepeat, setNoRepeat] = useState(false);
  const [usedItems, setUsedItems] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar
    }
  }, [items]);

  const availableItems = useMemo(() => {
    if (!noRepeat) return items;
    const usedSet = new Set(usedItems);
    return items.filter((item) => !usedSet.has(item));
  }, [items, noRepeat, usedItems]);

  const handleAdd = (e) => {
    e.preventDefault();
    const raw = inputValue.trim();
    if (!raw) return;

    const newEntries = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (newEntries.length === 0) return;

    vibrate(10);
    setItems((prev) => {
      const existing = new Set(prev);
      const uniqueNew = newEntries.filter((entry) => !existing.has(entry));
      return [...prev, ...uniqueNew];
    });
    setInputValue('');
  };

  const handleRemove = (itemToRemove) => {
    vibrate(8);
    setItems((prev) => prev.filter((item) => item !== itemToRemove));
    setUsedItems((prev) => prev.filter((item) => item !== itemToRemove));
  };

  const handleResult = (winner) => {
    setLastResult(winner);
    if (noRepeat) {
      setUsedItems((prev) => [winner, ...prev]);
    } else {
      setUsedItems((prev) => [winner, ...prev.slice(0, 14)]);
    }
  };

  const handleResetSpin = () => {
    setUsedItems([]);
    setLastResult(null);
  };

  const handleClearAll = () => {
    setItems([]);
    setUsedItems([]);
    setLastResult(null);
  };

  return (
    <div className="space-y-4">
      {/* Resultado */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] px-4 py-3 flex items-center justify-between gap-3 shadow-2xs">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Opción elegida
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            {availableItems.length} opciones activas
          </p>
        </div>
        <div
          key={lastResult ?? 'empty'}
          className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 animate-pop-in truncate max-w-[60%] text-right"
        >
          {lastResult ?? '—'}
        </div>
      </div>

      {/* Ruleta */}
      <Wheel
        items={availableItems}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        accentColor="blue"
        emptyMessage={
          items.length === 0
            ? 'Agrega opciones abajo para girar tu ruleta.'
            : 'Ya salieron todas las opciones. Pulsa Reiniciar.'
        }
      />

      {/* Agregar opciones */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-4 space-y-3.5 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">Tus opciones</h3>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setItems(DEFAULT_ITEMS);
                setUsedItems([]);
                setLastResult(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ejemplo
            </button>
            {items.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Vaciar
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Escribe una opción (o varias con coma)..."
            className="flex-1 rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#DFDCD2] dark:border-[#2A2D35] px-3 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-4 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold flex items-center justify-center cursor-pointer"
            aria-label="Agregar opción"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {/* Lista de opciones */}
        {items.length > 0 && (
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-1">
            {items.map((item) => {
              const isUsed = noRepeat && usedItems.includes(item);
              return (
                <span
                  key={item}
                  className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl text-xs font-semibold border ${
                    isUsed
                      ? 'bg-[#F7F5F0] dark:bg-[#111215] text-zinc-400 dark:text-zinc-600 border-[#E5E2D9] dark:border-[#23262E] line-through'
                      : 'bg-[#F7F5F0] dark:bg-[#111215] text-zinc-800 dark:text-zinc-100 border-[#DFDCD2] dark:border-[#2A2D35]'
                  }`}
                >
                  <span className="max-w-[150px] truncate">{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    className="p-0.5 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-rose-500 cursor-pointer"
                    aria-label={`Eliminar ${item}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              );
            })}
          </div>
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
              setUsedItems([]);
            }}
            className="w-5 h-5 accent-blue-600 cursor-pointer"
          />
        </label>

        {noRepeat && usedItems.length > 0 && (
          <div className="flex justify-end pt-1 border-t border-[#E5E2D9] dark:border-[#23262E]">
            <button
              type="button"
              onClick={handleResetSpin}
              className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar disponibles
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
