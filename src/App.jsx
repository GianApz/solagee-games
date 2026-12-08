import { useState } from 'react';
import {
  Coins,
  Dices,
  Film,
  Hash,
  SlidersHorizontal,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import NumberWheel from './components/NumberWheel';
import LetterWheel from './components/LetterWheel';
import CustomWheel from './components/CustomWheel';
import DiceRoller from './components/DiceRoller';
import CoinFlip from './components/CoinFlip';
import CinemaTab from './components/CinemaTab';

const TABS = [
  { id: 'numbers', label: 'Números', icon: Hash },
  { id: 'letters', label: 'Letras', icon: Type },
  { id: 'custom', label: 'Custom', icon: SlidersHorizontal },
  { id: 'dice', label: 'Dados', icon: Dices },
  { id: 'coin', label: 'Moneda', icon: Coins },
  { id: 'cinema', label: 'Cine', icon: Film },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('numbers');
  const [soundEnabled, setSoundEnabled] = useState(true);

  return (
    <div className="min-h-dvh bg-black flex justify-center">
      {/* Contenedor estilo app móvil */}
      <div className="w-full max-w-[440px] min-h-dvh flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 text-slate-100 sm:border-x sm:border-slate-800/80 relative shadow-2xl">
        {/* Header compacto */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-500/30 font-black text-base text-white">
              S
            </div>
            <div>
              <h1 className="font-extrabold text-base leading-none tracking-tight">
                Solagee Games
              </h1>
              <p className="text-[11px] text-slate-400">Ruletas • Dados • Moneda • Cine</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300 active:scale-95 transition cursor-pointer"
            aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-indigo-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span>{soundEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          {activeTab === 'numbers' && <NumberWheel soundEnabled={soundEnabled} />}
          {activeTab === 'letters' && <LetterWheel soundEnabled={soundEnabled} />}
          {activeTab === 'custom' && <CustomWheel soundEnabled={soundEnabled} />}
          {activeTab === 'dice' && <DiceRoller soundEnabled={soundEnabled} />}
          {activeTab === 'coin' && <CoinFlip soundEnabled={soundEnabled} />}
          {activeTab === 'cinema' && <CinemaTab />}
        </main>

        {/* Barra de navegación inferior fija */}
        <nav
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 border-t border-slate-800/90 bg-slate-950/92 backdrop-blur-lg px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          aria-label="Navegación principal"
        >
          <div className="grid grid-cols-6 gap-0.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-xl transition active:scale-95 cursor-pointer ${
                    active
                      ? 'text-indigo-400 bg-indigo-500/12'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'stroke-[2.4]' : ''}`} />
                  <span className="text-[10px] font-bold leading-none">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
