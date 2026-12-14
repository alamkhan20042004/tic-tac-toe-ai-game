import { BoardState, Difficulty, Player, WinResult } from '../types/game';

export const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): BoardState {
  return Array<null>(9).fill(null);
}

export function checkWinner(board: BoardState): WinResult | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) {
      return { winner: mark, line };
    }
  }
  return null;
}

export function getAvailableMoves(board: BoardState): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      moves.push(i);
    }
  }
  return moves;
}

export function isBoardFull(board: BoardState): boolean {
  return board.every((cell) => cell !== null);
}

function findImmediateWinningMove(board: BoardState, mark: Player): number | null {
  const available = getAvailableMoves(board);
  for (const idx of available) {
    const copy = [...board];
    copy[idx] = mark;
    if (checkWinner(copy)?.winner === mark) {
      return idx;
    }
  }
  return null;
}

function minimax(
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiMark: Player,
  humanMark: Player,
  alpha: number,
  beta: number
): number {
  const result = checkWinner(board);
  if (result) {
    return result.winner === aiMark ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  const available = getAvailableMoves(board);

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (const idx of available) {
      board[idx] = aiMark;
      const score = minimax(board, depth + 1, false, aiMark, humanMark, alpha, beta);
      board[idx] = null;
      if (score > bestScore) bestScore = score;
      if (bestScore > alpha) alpha = bestScore;
      if (beta <= alpha) break;
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (const idx of available) {
      board[idx] = humanMark;
      const score = minimax(board, depth + 1, true, aiMark, humanMark, alpha, beta);
      board[idx] = null;
      if (score < bestScore) bestScore = score;
      if (bestScore < beta) beta = bestScore;
      if (beta <= alpha) break;
    }
    return bestScore;
  }
}

export function getBestMoveMinimax(
  board: BoardState,
  aiMark: Player,
  humanMark: Player
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  // Optimization when board is completely empty: pick center or corners for variety
  if (available.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  const workingBoard = [...board];
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const idx of available) {
    workingBoard[idx] = aiMark;
    const score = minimax(
      workingBoard,
      0,
      false,
      aiMark,
      humanMark,
      -Infinity,
      Infinity
    );
    workingBoard[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function getAIMove(
  board: BoardState,
  aiMark: Player,
  humanMark: Player,
  difficulty: Difficulty
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  if (difficulty === 'easy') {
    return available[Math.floor(Math.random() * available.length)];
  }

  if (difficulty === 'medium') {
    const winningMove = findImmediateWinningMove(board, aiMark);
    if (winningMove !== null && Math.random() < 0.85) {
      return winningMove;
    }

    const blockMove = findImmediateWinningMove(board, humanMark);
    if (blockMove !== null && Math.random() < 0.7) {
      return blockMove;
    }

    if (Math.random() < 0.45) {
      return getBestMoveMinimax(board, aiMark, humanMark);
    }

    return available[Math.floor(Math.random() * available.length)];
  }

  // Hard difficulty: unbeatable Minimax
  return getBestMoveMinimax(board, aiMark, humanMark);
}
