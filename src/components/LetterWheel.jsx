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
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] px-4 py-3 flex items-center justify-between shadow-2xs">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Letra Tutti Frutti
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            Quedan {activeLetters.length} letras disponibles
          </p>
        </div>
        <div
          key={lastLetter ?? 'none'}
          className="font-mono text-5xl font-bold text-emerald-600 dark:text-emerald-400 leading-none animate-pop-in min-w-[3rem] text-right"
        >
          {lastLetter ?? '—'}
        </div>
      </div>

      {/* Ruleta */}
      <Wheel
        items={activeLetters}
        onResult={handleResult}
        soundEnabled={soundEnabled}
        accentColor="emerald"
        emptyMessage="No quedan letras disponibles. Reinicia la partida."
      />

      {/* Selector de letras */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-sm">
            Letras ({activeLetters.length})
          </h3>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('classic')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#E5E2D9] dark:border-[#2A2D35] active:scale-95 text-xs font-bold text-zinc-700 dark:text-zinc-200 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              Sin difíciles
            </button>
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className="px-2.5 py-1.5 rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#E5E2D9] dark:border-[#2A2D35] active:scale-95 text-xs font-bold text-zinc-700 dark:text-zinc-200 cursor-pointer"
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
                className={`min-h-[38px] rounded-xl text-xs font-bold transition active:scale-90 cursor-pointer border ${
                  isUsed
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 line-through'
                    : isDisabled
                    ? 'bg-[#F7F5F0] dark:bg-[#111215] text-zinc-400 dark:text-zinc-600 border-[#E5E2D9] dark:border-[#23262E]'
                    : 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No repetir letras en la partida
          </span>
          <input
            type="checkbox"
            checked={noRepeat}
            onChange={(e) => {
              setNoRepeat(e.target.checked);
              setUsedLetters([]);
            }}
            className="w-5 h-5 accent-emerald-600 cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-[#E5E2D9] dark:border-[#23262E]">
          <span>Ya salieron: {usedLetters.length}</span>
          <button
            type="button"
            onClick={handleResetRound}
            className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar partida
          </button>
        </div>
      </div>
    </div>
  );
}
