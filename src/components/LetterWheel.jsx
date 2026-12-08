import { useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import Wheel from './Wheel';
import { vibrate } from '../utils/sound';

const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
const HARD_LETTERS = new Set(['K', 'Ñ', 'Q', 'W', 'X', 'Y', 'Z']);

export default function LetterWheel({ soundEnabled }) {
  const [disabledLetters, setDisabledLetters] = useState(['K', 'Ñ', 'W', 'X', 'Y', 'Z']);
  const [usedLetters, setUsedLetters] = useState([]);
  const [noRepeat, setNoRepeat] = useState(true);
  const [lastLetter, setLastLetter] = useState(null);

  const activeLetters = useMemo(() => {
    const disabledSet = new Set(disabledLetters);
    const usedSet = new Set(noRepeat ? usedLetters : []);
    return ALPHABET.filter((l) => !disabledSet.has(l) && !usedSet.has(l));
  }, [disabledLetters, usedLetters, noRepeat]);

  const toggleLetter = (letter) => {
    vibrate(8);
    setDisabledLetters((prev) =>
      prev.includes(letter) ? prev.filter((l) => l !== letter) : [...prev, letter]
    );
  };

  const applyPreset = (mode) => {
    if (mode === 'all') {
      setDisabledLetters([]);
    } else if (mode === 'classic') {
      setDisabledLetters([...HARD_LETTERS]);
    }
  };

  const handleResult = (letter) => {
    setLastLetter(letter);
    if (noRepeat) {
      setUsedLetters((prev) => [letter, ...prev]);
    } else {
      setUsedLetters((prev) => [letter, ...prev.slice(0, 26)]);
    }
  };

  const handleResetRound = () => {
    setUsedLetters([]);
    setLastLetter(null);
  };

  return (
    <div className="space-y-4">
      {/* Letra ganadora */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400">
            Letra Tutti Frutti
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Quedan {activeLetters.length} letras disponibles
          </p>
        </div>
        <div
          key={lastLetter ?? 'none'}
          className="text-5xl font-black text-emerald-400 leading-none animate-pop-in min-w-[3rem] text-right"
        >
          {lastLetter ?? '—'}
        </div>
      </div>

      {/* Ruleta */}
      <Wheel
        items={activeLetters}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        emptyMessage="No quedan letras disponibles. Reinicia la partida."
      />

      {/* Selector de letras táctil */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-200 text-sm">
            Letras ({activeLetters.length})
          </h3>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('classic')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 active:scale-95 text-xs text-slate-200 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              Sin difíciles
            </button>
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 active:scale-95 text-xs text-slate-200 cursor-pointer"
            >
              Todas
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {ALPHABET.map((letter) => {
            const isDisabled = disabledLetters.includes(letter);
            const isUsed = noRepeat && usedLetters.includes(letter);
            return (
              <button
                key={letter}
                type="button"
                onClick={() => toggleLetter(letter)}
                className={`min-h-[38px] rounded-xl text-xs font-bold transition active:scale-90 cursor-pointer ${
                  isUsed
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 line-through'
                    : isDisabled
                    ? 'bg-slate-950 text-slate-600 border border-slate-800'
                    : 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-sm text-slate-300">No repetir letras en la partida</span>
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => {
              setNoRepeat(e.target.checked);
              setUsedLetters([]);
            }}
            className="w-5 h-5 accent-emerald-500 cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
          <span>Ya salieron: {usedLetters.length}</span>
          <button
            type="button"
            onClick={handleResetRound}
            className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar partida
          </button>
        </div>
      </div>
    </div>
  );
}
