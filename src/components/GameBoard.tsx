import { BoardState, GameStatus, Player } from '../types/game';

interface GameBoardProps {
  board: BoardState;
  winningLine: [number, number, number] | null;
  winner: Player | null;
  status: GameStatus;
  currentTurn: Player;
  isAiThinking: boolean;
  onCellClick: (index: number) => void;
}

function getLineCoordinates(line: [number, number, number]) {
  // Grid cells in a 300x300 viewBox with gap-3 (approx 12px)
  const centers = [46, 150, 254];
  const [start, , end] = line;
  const startRow = Math.floor(start / 3);
  const startCol = start % 3;
  const endRow = Math.floor(end / 3);
  const endCol = end % 3;

  return {
    x1: centers[startCol],
    y1: centers[startRow],
    x2: centers[endCol],
    y2: centers[endRow],
  };
}

function MarkX({ preview = false }: { preview?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-[58%] h-[58%] ${
        preview
          ? 'opacity-20 transition-opacity duration-150'
          : 'animate-mark-pop drop-shadow-[0_0_12px_rgba(56,189,248,0.6)]'
      }`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="xNeonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>
      <line
        x1="22"
        y1="22"
        x2="78"
        y2="78"
        stroke="url(#xNeonGradient)"
        strokeWidth="12"
        strokeLinecap="round"
        className={preview ? '' : 'animate-stroke-draw'}
      />
      <line
        x1="78"
        y1="22"
        x2="22"
        y2="78"
        stroke="url(#xNeonGradient)"
        strokeWidth="12"
        strokeLinecap="round"
        className={preview ? '' : 'animate-stroke-draw'}
      />
    </svg>
  );
}

function MarkO({ preview = false }: { preview?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-[58%] h-[58%] ${
        preview
          ? 'opacity-20 transition-opacity duration-150'
          : 'animate-mark-pop drop-shadow-[0_0_12px_rgba(192,132,252,0.6)]'
      }`}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="oNeonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#E879F9" />
        </linearGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="28"
        stroke="url(#oNeonGradient)"
        strokeWidth="12"
        strokeLinecap="round"
        className={preview ? '' : 'animate-stroke-draw'}
      />
    </svg>
  );
}

export function GameBoard({
  board,
  winningLine,
  winner,
  status,
  currentTurn,
  isAiThinking,
  onCellClick,
}: GameBoardProps) {
  const canInteract = status === 'playing' && !isAiThinking;
  const lineCoords = winningLine ? getLineCoordinates(winningLine) : null;

  return (
    <div className="glass-panel rounded-3xl p-4 sm:p-6 relative">
      <div
        role="grid"
        aria-label="Tic Tac Toe Board"
        className="relative grid grid-cols-3 gap-3 w-full max-w-[380px] mx-auto aspect-square"
      >
        {board.map((cell, index) => {
          const row = Math.floor(index / 3) + 1;
          const col = (index % 3) + 1;
          const isWinningCell = winningLine?.includes(index) ?? false;
          const isEmpty = cell === null;
          const isDisabled = !isEmpty || !canInteract;

          const winHighlightClass = isWinningCell
            ? winner === 'X'
              ? '!border-sky-400/80 !bg-sky-500/15 shadow-[0_0_28px_-6px_rgba(56,189,248,0.6)]'
              : '!border-purple-400/80 !bg-purple-500/15 shadow-[0_0_28px_-6px_rgba(168,85,247,0.6)]'
            : '';

          const dimmedClass =
            winningLine && !isWinningCell ? 'opacity-50' : 'opacity-100';

          return (
            <button
              key={index}
              type="button"
              disabled={isDisabled}
              onClick={() => onCellClick(index)}
              aria-label={`Row ${row}, Column ${col}: ${
                cell ? `Marked ${cell}` : 'Empty'
              }`}
              className={`group glass-tile relative rounded-2xl flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                !isDisabled ? 'cursor-pointer active:scale-[0.96]' : 'cursor-default'
              } ${winHighlightClass} ${dimmedClass}`}
            >
              {cell === 'X' && <MarkX />}
              {cell === 'O' && <MarkO />}
              {isEmpty && !isDisabled && (
                <span className="hidden group-hover:flex items-center justify-center w-full h-full pointer-events-none">
                  {currentTurn === 'X' ? <MarkX preview /> : <MarkO preview />}
                </span>
              )}
            </button>
          );
        })}

        {/* Animated Winning Line Overlay */}
        {lineCoords && (
          <svg
            viewBox="0 0 300 300"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="winLineGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop
                  offset="0%"
                  stopColor={winner === 'X' ? '#38BDF8' : '#A855F7'}
                />
                <stop
                  offset="100%"
                  stopColor={winner === 'X' ? '#818CF8' : '#EC4899'}
                />
              </linearGradient>
            </defs>
            <line
              x1={lineCoords.x1}
              y1={lineCoords.y1}
              x2={lineCoords.x2}
              y2={lineCoords.y2}
              stroke="url(#winLineGradient)"
              strokeWidth="9"
              strokeLinecap="round"
              className="animate-win-line drop-shadow-[0_0_10px_rgba(129,140,248,0.85)]"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
