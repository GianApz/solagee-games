import { useEffect, useMemo, useRef, useState } from 'react';
import { playTickSound, playWinSound, vibrate } from '../utils/sound';

const PALETTE = [
  '#EB4A36', // bermellón
  '#2563EB', // cobalto
  '#10B981', // esmeralda
  '#F59E0B', // ámbar
  '#0D9488', // turquesa
  '#4F46E5', // índigo
  '#DB2777', // frambuesa
  '#EA580C', // naranja
];

export default function Wheel({
  items,
  onResult,
  soundEnabled = true,
  emptyMessage = 'No hay elementos disponibles',
  spinLabel = 'GIRAR',
  accentColor = 'red',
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

  const fontSize =
    count <= 8 ? 19 : count <= 14 ? 15 : count <= 22 ? 13 : count <= 35 ? 11 : count <= 60 ? 9 : 7;

  const formatLabel = (val) => {
    const str = String(val);
    return str.length > 13 ? `${str.slice(0, 12)}…` : str;
  };

  const slices = useMemo(() => {
    if (count <= 1) return [];
    const r = 199;
    return items.map((item, idx) => {
      const startDeg = idx * sliceAngle - 90;
      const endDeg = (idx + 1) * sliceAngle - 90;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;

      const x1 = 200 + r * Math.cos(startRad);
      const y1 = 200 + r * Math.sin(startRad);
      const x2 = 200 + r * Math.cos(endRad);
      const y2 = 200 + r * Math.sin(endRad);
      const largeArc = sliceAngle > 180 ? 1 : 0;
      const midDeg = idx * sliceAngle + sliceAngle / 2 - 90;

      // Evita que dos sectores contiguos repitan color cuando count % PALETTE.length === 1
      let color = PALETTE[idx % PALETTE.length];
      if (idx === count - 1 && count > 1 && idx % PALETTE.length === 0) {
        color = PALETTE[2];
      }

      return {
        key: `${item}-${idx}`,
        label: formatLabel(item),
        d: `M 200 200 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
        midDeg,
        color,
      };
    });
  }, [items, count, sliceAngle]);

  const scheduleTicks = (durationMs) => {
    const tickTimes = [
      80, 160, 250, 350, 460, 580, 710, 860, 1020, 1200, 1400, 1620, 1860, 2130, 2430, 2770, 3150,
    ];
    tickTimes.forEach((ms, i) => {
      if (ms < durationMs - 200) {
        const id = setTimeout(() => {
          playTickSound(soundEnabled, 660 - i * 14);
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

  const btnClasses =
    accentColor === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-500 border-b-4 border-emerald-800 text-white'
      : accentColor === 'blue'
      ? 'bg-blue-600 hover:bg-blue-500 border-b-4 border-blue-800 text-white'
      : 'bg-[#EB4A36] hover:bg-[#dc402d] border-b-4 border-[#B83222] text-white';

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="relative flex items-center justify-center w-full max-w-[324px] aspect-square">
        {/* Puntero superior */}
        <div
          className="absolute -top-2.5 z-20 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
          aria-hidden="true"
        >
          <svg width="30" height="34" viewBox="0 0 34 38">
            <path
              d="M17 36 L3 6 Q0 0 7 0 L27 0 Q34 0 31 6 Z"
              fill="#FBBF24"
              stroke="#18181B"
              strokeWidth="3"
            />
          </svg>
        </div>

        {/* Disco de la ruleta */}
        <div
          className="w-full h-full rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.16)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55)] border-[6px] border-zinc-900 dark:border-zinc-700 bg-white dark:bg-[#1A1C21] overflow-hidden"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? 'transform 3.6s cubic-bezier(0.12, 0.85, 0.18, 1)'
              : 'none',
          }}
        >
          {count === 0 ? (
            <div className="w-full h-full flex items-center justify-center p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm font-medium">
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
                    fontSize="36"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {formatLabel(items[0])}
                  </text>
                </g>
              ) : (
                slices.map((slice) => (
                  <g key={slice.key}>
                    <path
                      d={slice.d}
                      fill={slice.color}
                      stroke="#18181B"
                      strokeWidth={count > 50 ? '0.7' : '1.4'}
                    />
                    <text
                      x={count > 35 ? 382 : 374}
                      y="200"
                      fill="#ffffff"
                      fontSize={fontSize}
                      fontWeight="800"
                      textAnchor="end"
                      dominantBaseline="central"
                      transform={`rotate(${slice.midDeg} 200 200)`}
                      style={{
                        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                      }}
                    >
                      {slice.label}
                    </text>
                  </g>
                ))
              )}
            </svg>
          )}
        </div>

        {/* Botón central táctil */}
        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || count === 0}
          className="absolute z-10 w-[72px] h-[72px] rounded-full bg-zinc-900 dark:bg-zinc-950 border-[4px] border-white dark:border-zinc-200 text-white font-extrabold text-xs tracking-wider shadow-[0_6px_16px_rgba(0,0,0,0.35)] active:scale-90 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
        >
          {isSpinning ? '...' : spinLabel}
        </button>
      </div>

      <button
        type="button"
        onClick={handleSpin}
        disabled={isSpinning || count === 0}
        className={`w-full py-3.5 rounded-2xl font-extrabold text-[15px] shadow-sm transition active:border-b-0 active:translate-y-[3px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${btnClasses}`}
      >
        {isSpinning ? 'Girando...' : 'Girar Ruleta'}
      </button>
    </div>
  );
}
