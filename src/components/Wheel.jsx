import { useEffect, useRef, useState } from 'react';
import { playTickSound, playWinSound, vibrate } from '../utils/sound';

const PALETTE = [
  '#6366f1', // indigo
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#f43f5e', // rose
  '#10b981', // emerald
];

export default function Wheel({
  items,
  onResult,
  soundEnabled = true,
  emptyMessage = 'No hay elementos disponibles',
  spinLabel = 'GIRAR',
}) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const count = items.length;
  const sliceAngle = count > 0 ? 360 / count : 360;

  const formatLabel = (val) => {
    const str = String(val);
    return str.length > 13 ? `${str.slice(0, 12)}…` : str;
  };

  const fontSize =
    count <= 8 ? 19 : count <= 14 ? 15 : count <= 22 ? 13 : count <= 35 ? 11 : count <= 60 ? 9 : 7;

  const scheduleTicks = (durationMs) => {
    // Ticks desacelerando durante el giro para simular clics reales de la ruleta
    const tickTimes = [
      80, 160, 250, 350, 460, 580, 710, 860, 1020, 1200, 1400, 1620, 1860, 2130, 2430, 2770, 3150,
    ];
    tickTimes.forEach((ms, i) => {
      if (ms < durationMs - 200) {
        const id = setTimeout(() => {
          playTickSound(soundEnabled, 600 - i * 12);
        }, ms);
        timersRef.current.push(id);
      }
    });
  };

  const handleSpin = () => {
    if (isSpinning || count === 0) return;

    clearAllTimers();
    setIsSpinning(true);
    vibrate(15);
    playTickSound(soundEnabled);
    scheduleTicks(3600);

    const winnerIdx = Math.floor(Math.random() * count);
    const centerOffset = winnerIdx * sliceAngle + sliceAngle / 2;
    const jitter = count > 1 ? (Math.random() - 0.5) * sliceAngle * 0.6 : 0;
    const targetMod = (360 - ((centerOffset + jitter) % 360) + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const extraSpins = (5 + Math.floor(Math.random() * 3)) * 360;
    const nextRotation = rotation + extraSpins + delta;

    setRotation(nextRotation);

    const endId = setTimeout(() => {
      setIsSpinning(false);
      vibrate([25, 40, 25]);
      playWinSound(soundEnabled);
      onResult?.(items[winnerIdx], winnerIdx);
    }, 3600);

    timersRef.current.push(endId);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="relative flex items-center justify-center w-full max-w-[330px] aspect-square">
        {/* Puntero superior */}
        <div
          className="absolute -top-2.5 z-20 drop-shadow-[0_4px_8px_rgba(0,0,0,0.75)]"
          aria-hidden="true"
        >
          <svg width="32" height="36" viewBox="0 0 34 38">
            <path
              d="M17 36 L3 6 Q0 0 7 0 L27 0 Q34 0 31 6 Z"
              fill="#facc15"
              stroke="#020617"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Disco de la ruleta */}
        <div
          className="w-full h-full rounded-full shadow-[0_0_40px_rgba(99,102,241,0.28)] border-[5px] border-slate-700 bg-slate-900 overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? 'transform 3.6s cubic-bezier(0.12, 0.85, 0.18, 1)'
              : 'none',
          }}
        >
          {count === 0 ? (
            <div className="w-full h-full flex items-center justify-center p-8 text-center text-slate-400 text-sm">
              {emptyMessage}
            </div>
          ) : (
            <svg viewBox="0 0 400 400" className="w-full h-full block">
              {count === 1 ? (
                <g>
                  <circle cx="200" cy="200" r="198" fill={PALETTE[0]} />
                  <text
                    x="200"
                    y="112"
                    fill="#ffffff"
                    fontSize="38"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {items[0]}
                  </text>
                </g>
              ) : (
                items.map((item, idx) => {
                  const startDeg = idx * sliceAngle - 90;
                  const endDeg = (idx + 1) * sliceAngle - 90;
                  const startRad = (startDeg * Math.PI) / 180;
                  const endRad = (endDeg * Math.PI) / 180;

                  const r = 199;
                  const x1 = 200 + r * Math.cos(startRad);
                  const y1 = 200 + r * Math.sin(startRad);
                  const x2 = 200 + r * Math.cos(endRad);
                  const y2 = 200 + r * Math.sin(endRad);
                  const largeArc = sliceAngle > 180 ? 1 : 0;

                  const midDeg = idx * sliceAngle + sliceAngle / 2 - 90;
                  const color = PALETTE[idx % PALETTE.length];

                  return (
                    <g key={`${item}-${idx}`}>
                      <path
                        d={`M 200 200 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={color}
                        stroke="#020617"
                        strokeWidth={count > 50 ? '0.8' : '1.5'}
                      />
                      <text
                        x={count > 35 ? 382 : 374}
                        y="200"
                        fill="#ffffff"
                        fontSize={fontSize}
                        fontWeight="800"
                        textAnchor="end"
                        dominantBaseline="central"
                        transform={`rotate(${midDeg} 200 200)`}
                        style={{
                          textShadow: '0 1px 3px rgba(0,0,0,0.75)',
                        }}
                      >
                        {formatLabel(item)}
                      </text>
                    </g>
                  );
                })
              )}
            </svg>
          )}
        </div>

        {/* Botón central táctil */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || count === 0}
          className="absolute z-10 w-[74px] h-[74px] rounded-full bg-gradient-to-b from-slate-900 to-slate-950 border-4 border-amber-400 text-amber-300 font-black text-xs tracking-wider shadow-[0_0_20px_rgba(0,0,0,0.7)] active:scale-90 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
        >
          {isSpinning ? '...' : spinLabel}
        </button>
      </div>

      <button
        type="button"
        onClick={handleSpin}
        disabled={isSpinning || count === 0}
        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 active:scale-[0.98] text-white font-extrabold text-base shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSpinning ? 'Girando...' : 'Girar Ruleta'}
      </button>
    </div>
  );
}
