import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Coins,
  Dices,
  Film,
  Hash,
  Moon,
  SlidersHorizontal,
  Sun,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';

const NumberWheel = lazy(() => import('./components/NumberWheel'));
const LetterWheel = lazy(() => import('./components/LetterWheel'));
const CustomWheel = lazy(() => import('./components/CustomWheel'));
const DiceRoller = lazy(() => import('./components/DiceRoller'));
const CoinFlip = lazy(() => import('./components/CoinFlip'));
const CinemaTab = lazy(() => import('./components/CinemaTab'));

const TABS = [
  { id: 'numbers', label: 'Números', icon: Hash },
  { id: 'letters', label: 'Letras', icon: Type },
  { id: 'custom', label: 'Custom', icon: SlidersHorizontal },
  { id: 'dice', label: 'Dados', icon: Dices },
  { id: 'coin', label: 'Moneda', icon: Coins },
  { id: 'cinema', label: 'Cine', icon: Film },
];

function TabLoader() {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#1A1C21] border border-[#E6E3DA] dark:border-[#2A2D35] p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
      Cargando...
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = localStorage.getItem('solagee_tab');
      if (saved && TABS.some((t) => t.id === saved)) return saved;
    } catch {}
    return 'numbers';
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('solagee_sound');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#111215' : '#F7F5F0');
    }
    try {
      localStorage.setItem('solagee_theme', theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('solagee_sound', String(soundEnabled));
    } catch {}
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('solagee_tab', activeTab);
    } catch {}
  }, [activeTab]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-dvh bg-[#E8E5DC] dark:bg-[#08090B] flex justify-center transition-colors duration-200">
      {/* Contenedor estilo app móvil */}
      <div className="w-full max-w-[440px] min-h-dvh flex flex-col bg-[#F7F5F0] dark:bg-[#111215] text-zinc-900 dark:text-zinc-100 sm:border-x sm:border-[#DFDCD2] dark:sm:border-[#23262E] relative shadow-[0_12px_40px_rgba(0,0,0,0.08)] dark:shadow-2xl transition-colors duration-200">
        {/* Header limpio */}
        <header className="sticky top-0 z-30 border-b border-[#E5E2D9] dark:border-[#23262E] bg-[#F7F5F0]/90 dark:bg-[#111215]/90 backdrop-blur-md px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg
              width="34"
              height="34"
              viewBox="0 0 64 64"
              className="shrink-0 shadow-sm rounded-xl"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="16" fill="#EB4A36" />
              <circle cx="32" cy="32" r="18" fill="none" stroke="#FFFFFF" strokeWidth="5.5" />
              <path d="M32 14 L32 24" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" />
              <circle cx="32" cy="32" r="5.5" fill="#FFFFFF" />
            </svg>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-[17px] leading-none tracking-tight text-zinc-900 dark:text-white">
                  Solagee
                </h1>
                <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 leading-none">
                  Games
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Ruletas • Dados • Moneda • Cine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] flex items-center justify-center text-zinc-700 dark:text-zinc-200 active:scale-95 transition cursor-pointer shadow-2xs"
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#1A1C21] border border-[#E5E2D9] dark:border-[#2A2D35] flex items-center justify-center text-zinc-700 dark:text-zinc-200 active:scale-95 transition cursor-pointer shadow-2xs"
              aria-label={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              title={soundEnabled ? 'Sonido activado' : 'Sonido desactivado'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#EB4A36]" />
              ) : (
                <VolumeX className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
              )}
            </button>
          </div>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          <Suspense fallback={<TabLoader />}>
            {activeTab === 'numbers' && <NumberWheel soundEnabled={soundEnabled} />}
            {activeTab === 'letters' && <LetterWheel soundEnabled={soundEnabled} />}
            {activeTab === 'custom' && <CustomWheel soundEnabled={soundEnabled} />}
            {activeTab === 'dice' && <DiceRoller soundEnabled={soundEnabled} />}
            {activeTab === 'coin' && <CoinFlip soundEnabled={soundEnabled} />}
            {activeTab === 'cinema' && <CinemaTab />}
          </Suspense>
        </main>

        {/* Barra de navegación inferior fija */}
        <nav
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 border-t border-[#E5E2D9] dark:border-[#23262E] bg-[#FFFFFF]/92 dark:bg-[#16181D]/92 backdrop-blur-lg px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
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
                  className={`relative flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-xl transition active:scale-95 cursor-pointer ${
                    active
                      ? 'text-[#EB4A36] bg-[#EB4A36]/10 dark:bg-[#EB4A36]/15'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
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
