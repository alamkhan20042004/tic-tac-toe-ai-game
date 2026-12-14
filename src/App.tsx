import { Play, Sparkles, Trophy } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { Footer } from './components/Footer';
import { GameBoard } from './components/GameBoard';
import { GameControls } from './components/GameControls';
import { Header } from './components/Header';
import { HowToPlayModal } from './components/HowToPlayModal';
import { ScoreBoard } from './components/ScoreBoard';
import {
  BoardState,
  Difficulty,
  GameMode,
  GameStatus,
  Player,
  SavedScores,
  WinResult,
} from './types/game';
import {
  checkWinner,
  createEmptyBoard,
  getAIMove,
  isBoardFull,
} from './utils/gameLogic';
import {
  playClickSound,
  playDrawSound,
  playLoseSound,
  playMoveSound,
  playWinSound,
} from './utils/sound';

const SCORES_STORAGE_KEY = 'ttt_ultimate_challenge_scores_v1';
const SOUND_STORAGE_KEY = 'ttt_ultimate_challenge_sound_v1';

const DEFAULT_SCORES: SavedScores = {
  ai: { wins: 0, losses: 0, draws: 0 },
  local: { wins: 0, losses: 0, draws: 0 },
};

function loadSavedScores(): SavedScores {
  try {
    const raw = localStorage.getItem(SCORES_STORAGE_KEY);
    if (!raw) return DEFAULT_SCORES;
    const parsed = JSON.parse(raw) as Partial<SavedScores>;
    return {
      ai: {
        wins: Number(parsed.ai?.wins) || 0,
        losses: Number(parsed.ai?.losses) || 0,
        draws: Number(parsed.ai?.draws) || 0,
      },
      local: {
        wins: Number(parsed.local?.wins) || 0,
        losses: Number(parsed.local?.losses) || 0,
        draws: Number(parsed.local?.draws) || 0,
      },
    };
  } catch {
    return DEFAULT_SCORES;
  }
}

function loadSoundPreference(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [mode, setMode] = useState<GameMode>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [startingPlayer, setStartingPlayer] = useState<Player>('X');

  const [board, setBoard] = useState<BoardState>(createEmptyBoard);
  const [currentTurn, setCurrentTurn] = useState<Player>('X');
  const [status, setStatus] = useState<GameStatus>('playing');
  const [winResult, setWinResult] = useState<WinResult | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const [scores, setScores] = useState<SavedScores>(loadSavedScores);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSoundPreference);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // Persist scores in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(scores));
    } catch {
      // Ignore storage quota issues
    }
  }, [scores]);

  // Persist sound preference
  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage quota issues
    }
  }, [soundEnabled]);

  const startNewRound = useCallback(
    (nextStarter: Player = startingPlayer) => {
      setBoard(createEmptyBoard());
      setCurrentTurn(nextStarter);
      setStatus('playing');
      setWinResult(null);
      setIsAiThinking(false);
      setShowCelebration(false);
    },
    [startingPlayer]
  );

  const applyMove = useCallback(
    (index: number, player: Player, currentBoard: BoardState) => {
      if (currentBoard[index] !== null) return;

      const updatedBoard = [...currentBoard];
      updatedBoard[index] = player;
      setBoard(updatedBoard);
      playMoveSound(player, soundEnabled);

      const detectedWin = checkWinner(updatedBoard);
      if (detectedWin) {
        setWinResult(detectedWin);
        setStatus('won');

        setScores((prev) => {
          const bucket = prev[mode];
          const nextBucket =
            detectedWin.winner === 'X'
              ? { ...bucket, wins: bucket.wins + 1 }
              : { ...bucket, losses: bucket.losses + 1 };
          return { ...prev, [mode]: nextBucket };
        });

        const shouldCelebrate = mode === 'local' || detectedWin.winner === 'X';
        if (shouldCelebrate) {
          setShowCelebration(true);
          playWinSound(soundEnabled);
        } else {
          playLoseSound(soundEnabled);
        }
        return;
      }

      if (isBoardFull(updatedBoard)) {
        setStatus('draw');
        setScores((prev) => ({
          ...prev,
          [mode]: { ...prev[mode], draws: prev[mode].draws + 1 },
        }));
        playDrawSound(soundEnabled);
        return;
      }

      setCurrentTurn(player === 'X' ? 'O' : 'X');
    },
    [mode, soundEnabled]
  );

  const handleCellClick = useCallback(
    (index: number) => {
      if (status !== 'playing' || isAiThinking || board[index] !== null) {
        return;
      }
      if (mode === 'ai' && currentTurn === 'O') {
        return;
      }
      applyMove(index, currentTurn, board);
    },
    [applyMove, board, currentTurn, isAiThinking, mode, status]
  );

  // Computer AI turn orchestration
  useEffect(() => {
    if (mode !== 'ai' || status !== 'playing' || currentTurn !== 'O') {
      return;
    }

    setIsAiThinking(true);
    const delayMs = 420;
    const timer = window.setTimeout(() => {
      const aiMoveIndex = getAIMove(board, 'O', 'X', difficulty);
      setIsAiThinking(false);
      if (aiMoveIndex !== -1) {
        applyMove(aiMoveIndex, 'O', board);
      }
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [applyMove, board, currentTurn, difficulty, mode, status]);

  // Keyboard shortcuts: 1-9 to place mark, R to restart round
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showRules) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        handleCellClick(idx);
      } else if (e.key === 'r' || e.key === 'R') {
        playClickSound(soundEnabled);
        startNewRound();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCellClick, showRules, soundEnabled, startNewRound]);

  const handleModeChange = (nextMode: GameMode) => {
    if (nextMode === mode) return;
    playClickSound(soundEnabled);
    setMode(nextMode);
    setBoard(createEmptyBoard());
    setCurrentTurn(startingPlayer);
    setStatus('playing');
    setWinResult(null);
    setIsAiThinking(false);
    setShowCelebration(false);
  };

  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    if (nextDifficulty === difficulty) return;
    playClickSound(soundEnabled);
    setDifficulty(nextDifficulty);
    startNewRound();
  };

  const handleStartingPlayerChange = (nextStarter: Player) => {
    if (nextStarter === startingPlayer) return;
    playClickSound(soundEnabled);
    setStartingPlayer(nextStarter);
    startNewRound(nextStarter);
  };

  const handleRestartGame = () => {
    playClickSound(soundEnabled);
    startNewRound();
  };

  const handleResetScore = () => {
    playClickSound(soundEnabled);
    setScores((prev) => ({
      ...prev,
      [mode]: { wins: 0, losses: 0, draws: 0 },
    }));
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playClickSound(true);
    }
  };

  const activeScores = scores[mode];
  const hasAnyScore =
    activeScores.wins > 0 || activeScores.losses > 0 || activeScores.draws > 0;

  const getStatusDisplay = () => {
    if (status === 'won' && winResult) {
      if (mode === 'ai') {
        if (winResult.winner === 'X') {
          return {
            title: 'Victory! You Won the Match',
            subtitle: 'Great strategy—you outsmarted the computer.',
            tone: 'win-x' as const,
          };
        }
        return {
          title: 'Computer Wins This Round',
          subtitle: 'Adjust your opening or challenge again.',
          tone: 'win-o' as const,
        };
      }
      return {
        title: `Player ${winResult.winner} Wins!`,
        subtitle: `Player ${winResult.winner} completed a winning line.`,
        tone: winResult.winner === 'X' ? ('win-x' as const) : ('win-o' as const),
      };
    }

    if (status === 'draw') {
      return {
        title: "It's a Draw",
        subtitle:
          mode === 'ai' && difficulty === 'hard'
            ? 'Holding the Minimax AI to a draw is top-tier play.'
            : 'Evenly matched—no open squares left.',
        tone: 'draw' as const,
      };
    }

    if (mode === 'ai') {
      if (isAiThinking || currentTurn === 'O') {
        return {
          title: 'Computer is Thinking…',
          subtitle: `Evaluating ${
            difficulty === 'hard' ? 'Minimax' : difficulty
          } moves for O`,
          tone: 'turn-o' as const,
        };
      }
      return {
        title: 'Your Turn (X)',
        subtitle: 'Select any open square on the grid',
        tone: 'turn-x' as const,
      };
    }

    return {
      title: `Player ${currentTurn}'s Turn`,
      subtitle: 'Pass and play on this device',
      tone: currentTurn === 'X' ? ('turn-x' as const) : ('turn-o' as const),
    };
  };

  const statusInfo = getStatusDisplay();

  const bannerToneStyles = {
    'turn-x': 'border-sky-500/30 bg-sky-500/[0.06]',
    'turn-o': 'border-purple-500/30 bg-purple-500/[0.06]',
    'win-x':
      'border-sky-400/60 bg-gradient-to-r from-sky-500/15 to-indigo-500/15 shadow-[0_0_28px_-10px_rgba(56,189,248,0.5)]',
    'win-o':
      'border-purple-400/60 bg-gradient-to-r from-purple-500/15 to-fuchsia-500/15 shadow-[0_0_28px_-10px_rgba(168,85,247,0.5)]',
    draw: 'border-indigo-400/45 bg-indigo-500/10',
  }[statusInfo.tone];

  return (
    <div id="top" className="min-h-screen flex flex-col relative overflow-x-hidden bg-[#070913]">
      {/* Subtle Ambient Neon Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 w-[34rem] h-[34rem] rounded-full bg-sky-500/10 blur-[130px]" />
        <div className="absolute top-1/3 right-1/5 w-[30rem] h-[30rem] rounded-full bg-purple-600/12 blur-[140px]" />
      </div>

      <CelebrationOverlay
        active={showCelebration}
        winner={winResult?.winner ?? null}
      />

      <Header
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenRules={() => {
          playClickSound(soundEnabled);
          setShowRules(true);
        }}
        onNewGame={handleRestartGame}
      />

      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-10 flex flex-col gap-6 sm:gap-8">
        {/* Hero Title */}
        <section className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white [text-wrap:balance]">
            Tic Tac Toe AI –{' '}
            <span className="neon-text-gradient">Ultimate Challenge</span>
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-400">
            Face an unbeatable Minimax engine across three difficulty tiers or
            challenge a friend head-to-head.
          </p>
        </section>

        {/* Main 2-Column Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
          {/* Left Column: Status Banner + Game Board */}
          <div className="flex flex-col gap-4">
            {/* Turn / Result Banner */}
            <div
              role="status"
              aria-live="polite"
              className={`glass-panel rounded-2xl px-4 py-3.5 sm:px-5 flex items-center justify-between gap-3 transition-all duration-200 ${bannerToneStyles} ${
                status !== 'playing' ? 'animate-banner-enter' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display font-bold text-base ${
                    statusInfo.tone === 'win-x' || statusInfo.tone === 'turn-x'
                      ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                      : statusInfo.tone === 'win-o' ||
                        statusInfo.tone === 'turn-o'
                      ? 'bg-purple-500/15 border-purple-400/40 text-purple-300'
                      : 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200'
                  }`}
                >
                  {status === 'won' ? (
                    winResult?.winner === 'X' && mode === 'ai' ? (
                      <Trophy className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                    )
                  ) : status === 'draw' ? (
                    '='
                  ) : (
                    currentTurn
                  )}
                </span>

                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                    {statusInfo.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {statusInfo.subtitle}
                  </p>
                </div>
              </div>

              {status !== 'playing' && (
                <button
                  type="button"
                  onClick={handleRestartGame}
                  className="neon-gradient-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Play Again</span>
                </button>
              )}
            </div>

            {/* 3x3 Interactive Grid */}
            <GameBoard
              board={board}
              winningLine={winResult?.line ?? null}
              winner={winResult?.winner ?? null}
              status={status}
              currentTurn={currentTurn}
              isAiThinking={isAiThinking}
              onCellClick={handleCellClick}
            />
          </div>

          {/* Right Column: Scoreboard + Mode/Difficulty Controls */}
          <div className="flex flex-col gap-5">
            <ScoreBoard
              mode={mode}
              scores={activeScores}
              currentTurn={currentTurn}
              status={status}
              winner={winResult?.winner ?? null}
            />

            <GameControls
              mode={mode}
              difficulty={difficulty}
              startingPlayer={startingPlayer}
              onModeChange={handleModeChange}
              onDifficultyChange={handleDifficultyChange}
              onStartingPlayerChange={handleStartingPlayerChange}
              onRestartGame={handleRestartGame}
              onResetScore={handleResetScore}
              hasAnyScore={hasAnyScore}
            />
          </div>
        </div>
      </main>

      <Footer />

      <HowToPlayModal open={showRules} onClose={() => setShowRules(false)} />
    </div>
  );
}
