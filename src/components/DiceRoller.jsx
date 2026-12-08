import { useEffect, useRef, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { playDiceRollSound, playWinSound, vibrate } from '../utils/sound';

const PIP_POSITIONS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieCard({ value, rolling }) {
  const pips = PIP_POSITIONS[value] || PIP_POSITIONS[1];
  return (
    <div
      className={`w-20 h-20 rounded-2xl bg-gradient-to-br from-white to-slate-200 shadow-[0_10px_22px_rgba(0,0,0,0.5)] border-2 border-white p-2.5 grid grid-cols-3 grid-rows-3 gap-1 place-items-center ${
        rolling ? 'animate-dice-shake' : 'transition-transform duration-200'
      }`}
    >
      {Array.from({ length: 9 }, (_, idx) => (
        <span
          key={idx}
          className={`w-3 h-3 rounded-full ${
            pips.includes(idx) ? 'bg-slate-900 shadow-inner' : 'bg-transparent'
          }`}
        />
      ))}
    </div>
  );
}

export default function DiceRoller({ soundEnabled }) {
  const [diceCount, setDiceCount] = useState(2);
  const [values, setValues] = useState([3, 5]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState([]);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCountChange = (nextCount) => {
    setDiceCount(nextCount);
    setValues(Array.from({ length: nextCount }, () => Math.floor(Math.random() * 6) + 1));
  };

  const rollDice = () => {
    if (rolling) return;
    setRolling(true);
    vibrate(20);
    playDiceRollSound(soundEnabled);

    intervalRef.current = setInterval(() => {
      setValues(Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1));
    }, 75);

    timeoutRef.current = setTimeout(() => {
      clearInterval(intervalRef.current);
      const finalValues = Array.from(
        { length: diceCount },
        () => Math.floor(Math.random() * 6) + 1
      );
      setValues(finalValues);
      setRolling(false);
      vibrate([20, 30, 20]);
      playWinSound(soundEnabled);

      const sum = finalValues.reduce((acc, v) => acc + v, 0);
      setHistory((prev) => [{ values: finalValues, sum }, ...prev.slice(0, 9)]);
    }, 520);
  };

  const total = values.reduce((acc, v) => acc + v, 0);

  return (
    <div className="space-y-4">
      {/* Área principal de dados */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col items-center gap-6">
        <div className="flex flex-wrap items-center justify-center gap-3.5 min-h-[6.5rem]">
          {values.map((val, idx) => (
            <DieCard key={idx} value={val} rolling={rolling} />
          ))}
        </div>

        <div className="text-center">
          <span className="text-[11px] uppercase tracking-widest text-slate-400 block">
            Suma total
          </span>
          <span className="text-4xl font-black text-amber-300">
            {rolling ? '...' : total}
          </span>
        </div>

        <button
          type="button"
          onClick={rollDice}
          disabled={rolling}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-extrabold text-base shadow-lg shadow-indigo-500/25 transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
        >
          <Dices className="w-5 h-5" />
          {rolling ? 'Lanzando...' : 'Lanzar Dados'}
        </button>
      </div>

      {/* Cantidad de dados */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
        <span className="text-xs text-slate-400 block mb-2.5">Cantidad de dados</span>
        <div className="grid grid-cols-6 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleCountChange(n)}
              disabled={rolling}
              className={`py-2.5 rounded-xl font-bold text-sm transition active:scale-95 cursor-pointer ${
                diceCount === n
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Historial */}
      {history.length > 0 && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-bold text-sm text-slate-200">Últimas tiradas</h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs text-slate-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar
            </button>
          </div>
          <div className="space-y-1.5">
            {history.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs bg-slate-950/70 px-3 py-2 rounded-xl border border-slate-800/70"
              >
                <span className="text-slate-400">
                  {item.values.length} {item.values.length === 1 ? 'dado' : 'dados'}:{' '}
                  <strong className="text-slate-200">[{item.values.join(', ')}]</strong>
                </span>
                <span className="font-bold text-amber-300">Total: {item.sum}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
