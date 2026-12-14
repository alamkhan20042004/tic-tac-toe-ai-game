import { GameMode, GameStatus, Player, ScoreStats } from '../types/game';

interface ScoreBoardProps {
  mode: GameMode;
  scores: ScoreStats;
  currentTurn: Player;
  status: GameStatus;
  winner: Player | null;
}

export function ScoreBoard({
  mode,
  scores,
  currentTurn,
  status,
  winner,
}: ScoreBoardProps) {
  const isPlaying = status === 'playing';
  const xActive = (isPlaying && currentTurn === 'X') || winner === 'X';
  const oActive = (isPlaying && currentTurn === 'O') || winner === 'O';
  const drawActive = status === 'draw';

  const leftLabel = mode === 'ai' ? 'Your Wins (X)' : 'Player X Wins';
  const rightLabel = mode === 'ai' ? 'AI Wins (O)' : 'Player O Wins';

  return (
    <section aria-label="Scoreboard" className="grid grid-cols-3 gap-3">
      {/* Player X / Human Wins */}
      <div
        className={`glass-panel rounded-xl px-3.5 py-3 sm:px-4 sm:py-3.5 transition-all duration-200 ${
          xActive
            ? 'border-sky-400/50 shadow-[0_0_24px_-8px_rgba(56,189,248,0.45)]'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-medium text-slate-400 truncate">
            {leftLabel}
          </span>
          <span className="text-xs font-bold text-sky-400" aria-hidden="true">
            X
          </span>
        </div>
        <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
          {scores.wins}
        </p>
      </div>

      {/* Draws */}
      <div
        className={`glass-panel rounded-xl px-3.5 py-3 sm:px-4 sm:py-3.5 transition-all duration-200 ${
          drawActive
            ? 'border-indigo-400/50 shadow-[0_0_24px_-8px_rgba(129,140,248,0.4)]'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-medium text-slate-400 truncate">
            Draws
          </span>
          <span className="text-xs font-semibold text-slate-400" aria-hidden="true">
            =
          </span>
        </div>
        <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-slate-100 tabular-nums">
          {scores.draws}
        </p>
      </div>

      {/* Player O / AI Losses */}
      <div
        className={`glass-panel rounded-xl px-3.5 py-3 sm:px-4 sm:py-3.5 transition-all duration-200 ${
          oActive
            ? 'border-purple-400/50 shadow-[0_0_24px_-8px_rgba(168,85,247,0.45)]'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-medium text-slate-400 truncate">
            {rightLabel}
          </span>
          <span className="text-xs font-bold text-purple-400" aria-hidden="true">
            O
          </span>
        </div>
        <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
          {scores.losses}
        </p>
      </div>
    </section>
  );
}
