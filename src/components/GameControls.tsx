import { Cpu, RotateCcw, Trash2, Users } from 'lucide-react';
import { Difficulty, GameMode, Player } from '../types/game';

interface GameControlsProps {
  mode: GameMode;
  difficulty: Difficulty;
  startingPlayer: Player;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onStartingPlayerChange: (starter: Player) => void;
  onRestartGame: () => void;
  onResetScore: () => void;
  hasAnyScore: boolean;
}

const DIFFICULTY_INFO: Record<Difficulty, string> = {
  easy: 'Relaxed play with random moves',
  medium: 'Balanced tactics and defense',
  hard: 'Unbeatable Minimax algorithm',
};

export function GameControls({
  mode,
  difficulty,
  startingPlayer,
  onModeChange,
  onDifficultyChange,
  onStartingPlayerChange,
  onRestartGame,
  onResetScore,
  hasAnyScore,
}: GameControlsProps) {
  return (
    <aside className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      {/* Game Mode */}
      <div>
        <h2 className="text-sm font-semibold text-slate-200 mb-2.5">
          Game Mode
        </h2>
        <div
          role="group"
          aria-label="Game Mode"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/75 border border-slate-800/80"
        >
          <button
            type="button"
            onClick={() => onModeChange('ai')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              mode === 'ai'
                ? 'bg-gradient-to-r from-sky-500/25 to-purple-500/25 text-white border border-sky-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Cpu className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
            <span>vs Computer</span>
          </button>

          <button
            type="button"
            onClick={() => onModeChange('local')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
              mode === 'local'
                ? 'bg-gradient-to-r from-sky-500/25 to-purple-500/25 text-white border border-purple-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Users className="w-4 h-4 text-purple-400 shrink-0" aria-hidden="true" />
            <span>Two Players</span>
          </button>
        </div>
      </div>

      {/* Difficulty Selector (AI Mode Only) */}
      {mode === 'ai' && (
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <h2 className="text-sm font-semibold text-slate-200">
              AI Difficulty
            </h2>
            <span className="text-xs text-slate-400 truncate">
              {DIFFICULTY_INFO[difficulty]}
            </span>
          </div>
          <div
            role="group"
            aria-label="AI Difficulty"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950/75 border border-slate-800/80"
          >
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => {
              const active = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onDifficultyChange(level)}
                  className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? level === 'hard'
                        ? 'bg-gradient-to-r from-sky-500/30 to-purple-600/35 text-white border border-purple-400/45 shadow-sm'
                        : 'bg-slate-800 text-white border border-sky-400/35 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* First Move Selector */}
      <div>
        <h2 className="text-sm font-semibold text-slate-200 mb-2.5">
          Opening Turn
        </h2>
        <div
          role="group"
          aria-label="Opening Turn"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/75 border border-slate-800/80"
        >
          <button
            type="button"
            onClick={() => onStartingPlayerChange('X')}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              startingPlayer === 'X'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {mode === 'ai' ? 'You Start (X)' : 'Player X First'}
          </button>

          <button
            type="button"
            onClick={() => onStartingPlayerChange('O')}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
              startingPlayer === 'O'
                ? 'bg-purple-500/20 text-purple-200 border border-purple-400/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            {mode === 'ai' ? 'AI Starts (O)' : 'Player O First'}
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onRestartGame}
          className="neon-gradient-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Restart Game</span>
        </button>

        <button
          type="button"
          onClick={onResetScore}
          disabled={!hasAnyScore}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-900/90 border border-slate-700/70 hover:bg-slate-800 hover:border-slate-600 disabled:opacity-45 disabled:pointer-events-none transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          <Trash2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          <span>Reset Score</span>
        </button>
      </div>
    </aside>
  );
}
