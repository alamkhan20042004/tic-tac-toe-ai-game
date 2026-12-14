export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardState = CellValue[];

export type GameMode = 'ai' | 'local';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameStatus = 'playing' | 'won' | 'draw';

export interface WinResult {
  winner: Player;
  line: [number, number, number];
}

export interface ScoreStats {
  wins: number;
  losses: number;
  draws: number;
}

export interface SavedScores {
  ai: ScoreStats;
  local: ScoreStats;
}
