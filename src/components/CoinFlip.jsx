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
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col items-center gap-6">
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
            <div className="absolute inset-0 rounded-full backface-hidden bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 border-4 border-amber-200 shadow-[0_0_35px_rgba(251,191,36,0.3)] flex flex-col items-center justify-center text-amber-950">
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-amber-800/40 flex flex-col items-center justify-center">
                <span className="text-3xl font-black tracking-wider">CARA</span>
                <span className="text-xs font-bold opacity-75 mt-1">★</span>
              </div>
            </div>

            {/* Cruz */}
            <div className="absolute inset-0 rounded-full backface-hidden rotate-y-180 bg-gradient-to-br from-slate-200 via-slate-300 to-slate-500 border-4 border-slate-100 shadow-[0_0_35px_rgba(148,163,184,0.25)] flex flex-col items-center justify-center text-slate-900">
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-slate-700/40 flex flex-col items-center justify-center">
                <span className="text-3xl font-black tracking-wider">CRUZ</span>
                <span className="text-xs font-bold opacity-75 mt-1">✕</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <span className="text-[11px] uppercase tracking-widest text-slate-400 block">
            Resultado
          </span>
          <span
            key={`${result}-${total}`}
            className="text-3xl font-black text-amber-300 uppercase inline-block animate-pop-in"
          >
            {flipping ? 'En el aire...' : result ?? '—'}
          </span>
        </div>

        <button
          type="button"
          onClick={flipCoin}
          disabled={flipping}
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-extrabold text-base shadow-lg shadow-amber-500/20 transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
        >
          <Coins className="w-5 h-5" />
          {flipping ? 'Lanzando...' : 'Lanzar Moneda'}
        </button>
      </div>

      {/* Estadísticas */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-200">
            Estadísticas ({total})
          </h3>
          {total > 0 && (
            <button
              type="button"
              onClick={() => {
                setStats({ cara: 0, cruz: 0 });
                setResult(null);
              }}
              className="text-xs text-slate-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          )}
        </div>

        {/* Barra de proporción */}
        <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
          <div
            className="bg-amber-400 transition-all duration-300"
            style={{ width: `${total > 0 ? caraPct : 50}%` }}
          />
          <div
            className="bg-slate-400 transition-all duration-300"
            style={{ width: `${total > 0 ? cruzPct : 50}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <span className="text-xs text-amber-300 font-bold block">CARA</span>
            <span className="text-2xl font-black text-white">{stats.cara}</span>
            <span className="text-xs text-slate-400 block">
              {total > 0 ? `${caraPct}%` : '0%'}
            </span>
          </div>
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
            <span className="text-xs text-slate-300 font-bold block">CRUZ</span>
            <span className="text-2xl font-black text-white">{stats.cruz}</span>
            <span className="text-xs text-slate-400 block">
              {total > 0 ? `${cruzPct}%` : '0%'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
