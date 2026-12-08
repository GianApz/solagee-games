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

    // Permite agregar uno o varios separados por coma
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
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Opción elegida
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {availableItems.length} opciones activas
          </p>
        </div>
        <div
          key={lastResult ?? 'empty'}
          className="text-2xl font-black text-pink-400 animate-pop-in truncate max-w-[60%] text-right"
        >
          {lastResult ?? '—'}
        </div>
      </div>

      {/* Ruleta */}
      <Wheel
        items={availableItems}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        emptyMessage={
          items.length === 0
            ? 'Agrega opciones abajo para girar tu ruleta.'
            : 'Ya salieron todas las opciones. Pulsa Reiniciar.'
        }
      />

      {/* Agregar opciones */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-200">Tus opciones</h3>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setItems(DEFAULT_ITEMS);
                setUsedItems([]);
                setLastResult(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-amber-300 font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ejemplo
            </button>
            {items.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 text-xs text-rose-400 font-semibold cursor-pointer"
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
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
          />
          <button
            type="submit"
            className="px-4 rounded-xl bg-pink-500 active:scale-95 text-white font-bold flex items-center justify-center cursor-pointer"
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
                      ? 'bg-slate-950 text-slate-500 border-slate-800 line-through'
                      : 'bg-slate-800 text-slate-100 border-slate-700'
                  }`}
                >
                  <span className="max-w-[150px] truncate">{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    className="p-0.5 rounded-md hover:bg-slate-700 text-slate-400 hover:text-rose-400 cursor-pointer"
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
          <span className="text-sm text-slate-300">No repetir hasta reiniciar</span>
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => {
              setNoRepeat(e.target.checked);
              setUsedItems([]);
            }}
            className="w-5 h-5 accent-pink-500 cursor-pointer"
          />
        </label>

        {noRepeat && usedItems.length > 0 && (
          <div className="flex justify-end pt-1 border-t border-slate-800">
            <button
              type="button"
              onClick={handleResetSpin}
              className="inline-flex items-center gap-1.5 text-xs text-pink-400 font-semibold cursor-pointer"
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
