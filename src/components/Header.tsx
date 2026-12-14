import { HelpCircle, Volume2, VolumeX } from 'lucide-react';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onNewGame: () => void;
}

export function Header({
  soundEnabled,
  onToggleSound,
  onOpenRules,
  onNewGame,
}: HeaderProps) {
  return (
    <header className="w-full border-b border-slate-800/70 bg-[#070913]/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/20 to-purple-500/25 border border-sky-400/30">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5L11 11M11 5L5 11"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle
                cx="16.5"
                cy="16.5"
                r="3.2"
                stroke="#C084FC"
                strokeWidth="2.4"
              />
            </svg>
          </span>
          <span className="neon-text-gradient">Tic Tac Toe AI</span>
        </a>

        <nav className="flex items-center gap-2 sm:gap-5">
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 rounded-lg hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>How to Play</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 rounded-lg hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-purple-400" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Sound On' : 'Muted'}
            </span>
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onNewGame}
            className="neon-gradient-btn px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 cursor-pointer"
          >
            New Match
          </button>
        </div>
      </div>
    </header>
  );
}
