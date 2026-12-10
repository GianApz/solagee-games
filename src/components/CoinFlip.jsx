import { useEffect, useRef, useState } from 'react';
import { Coins, RotateCcw } from 'lucide-react';
import { playCoinFlipSound, playWinSound, vibrate } from '../utils/sound';

export default function CoinFlip({ soundEnabled }) {
  const [rotationY, setRotationY] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState(null); // 'cara' | 'cruz'
  const [stats, setStats] = useState({ cara: 0, cruz: 0 });
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const flipCoin = () => {
    if (flipping) return;
    setFlipping(true);
    vibrate(18);
    playCoinFlipSound(soundEnabled);

    const outcome = Math.random() < 0.5 ? 'cara' : 'cruz';
    const baseTurns = 1800;
    const currentBase = Math.floor(rotationY / 360) * 360;
    const nextRotation = currentBase + baseTurns + (outcome === 'cruz' ? 180 : 0);

    setRotationY(nextRotation);

    timeoutRef.current = setTimeout(() => {
      setFlipping(false);
      setResult(outcome);
      setStats((prev) => ({
        ...prev,
        [outcome]: prev[outcome] + 1,
      }));
      vibrate([25, 30, 25]);
      playWinSound(soundEnabled);
    }, 1050);
  };

  const total = stats.cara + stats.cruz;
  const caraPct = total > 0 ? Math.round((stats.cara / total) * 100) : 50;
  const cruzPct = total > 0 ? 100 - caraPct : 50;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-6 flex flex-col items-center gap-6 shadow-2xs">
        {/* Moneda 3D */}
        <div className="perspective-1000 w-44 h-44 flex items-center justify-center">
          <div
            onClick={flipCoin}
            className="relative w-40 h-40 preserve-3d cursor-pointer"
            style={{
              transform: `rotateY(${rotationY}deg) scale(${flipping ? 1.12 : 1})`,
              transition: 'transform 1.05s cubic-bezier(0.2, 0.85, 0.25, 1)',
            }}
          >
            {/* Cara */}
            <div className="absolute inset-0 rounded-full backface-hidden bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border-4 border-amber-200 shadow-[0_10px_28px_rgba(245,158,11,0.3)] flex flex-col items-center justify-center text-amber-950">
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-amber-900/35 flex flex-col items-center justify-center">
                <span className="text-3xl font-black tracking-wider">CARA</span>
                <span className="text-xs font-bold opacity-75 mt-1">★</span>
              </div>
            </div>

            {/* Cruz */}
            <div className="absolute inset-0 rounded-full backface-hidden rotate-y-180 bg-gradient-to-br from-zinc-100 via-zinc-200 to-zinc-400 border-4 border-white shadow-[0_10px_28px_rgba(113,113,122,0.28)] flex flex-col items-center justify-center text-zinc-900">
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-zinc-700/35 flex flex-col items-center justify-center">
                <span className="text-3xl font-black tracking-wider">CRUZ</span>
                <span className="text-xs font-bold opacity-75 mt-1">✕</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 block">
            Resultado
          </span>
          <span
            key={`${result}-${total}`}
            className="text-3xl font-black text-amber-600 dark:text-amber-400 uppercase inline-block animate-pop-in"
          >
            {flipping ? 'En el aire...' : result ?? '—'}
          </span>
        </div>

        <button
          type="button"
          onClick={flipCoin}
          disabled={flipping}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 border-b-4 border-amber-700 active:border-b-0 active:translate-y-[3px] text-zinc-950 font-extrabold text-[15px] shadow-sm transition disabled:opacity-50 cursor-pointer"
        >
          <Coins className="w-5 h-5" />
          {flipping ? 'Lanzando...' : 'Lanzar Moneda'}
        </button>
      </div>

      {/* Estadísticas */}
      <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">
            Estadísticas ({total})
          </h3>
          {total > 0 && (
            <button
              type="button"
              onClick={() => {
                setStats({ cara: 0, cruz: 0 });
                setResult(null);
              }}
              className="text-xs text-zinc-500 hover:text-rose-500 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          )}
        </div>

        {/* Barra de proporción */}
        <div className="h-2.5 w-full rounded-full bg-[#EAE7DF] dark:bg-[#111215] overflow-hidden flex">
          <div
            className="bg-amber-500 transition-all duration-300"
            style={{ width: `${total > 0 ? caraPct : 50}%` }}
          />
          <div
            className="bg-zinc-400 dark:bg-zinc-600 transition-all duration-300"
            style={{ width: `${total > 0 ? cruzPct : 50}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#E5E2D9] dark:border-[#23262E] p-3">
            <span className="text-xs text-amber-600 dark:text-amber-400 font-bold block">CARA</span>
            <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-white">
              {stats.cara}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block">
              {total > 0 ? `${caraPct}%` : '0%'}
            </span>
          </div>
          <div className="rounded-xl bg-[#F7F5F0] dark:bg-[#111215] border border-[#E5E2D9] dark:border-[#23262E] p-3">
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-bold block">CRUZ</span>
            <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-white">
              {stats.cruz}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 block">
              {total > 0 ? `${cruzPct}%` : '0%'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
