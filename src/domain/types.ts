/**
 * Core type definitions for the Checkers game
 */

/**
 * Represents a position on the game board
 */
export interface Position {
  row: number;
  col: number;
}

/**
 * Player colors in the game
 */
export enum PlayerColor {
  RED = 'RED',
  BLACK = 'BLACK'
}

/**
 * Represents a game piece on the board
 */
export interface Piece {
  id: string;
  player: PlayerColor;
  position: Position;
  isKing: boolean;
}

/**
 * Current status of the game
 */
export enum GameStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  RED_WINS = 'RED_WINS',
  BLACK_WINS = 'BLACK_WINS',
  DRAW = 'DRAW'
}

/**
 * Represents a move made in the game
 */
export interface Move {
  piece: Piece;
  from: Position;
  to: Position;
  capturedPieces: Piece[];
  timestamp: number;
  isKingPromotion: boolean;
}

/**
 * Complete game state
 */
export interface GameState {
  board: (Piece | null)[][];
  pieces: Map<string, Piece>;
  currentPlayer: PlayerColor;
  moveHistory: Move[];
  status: GameStatus;
  moveCount: number;
  lastCaptureMove: number;
}

/**
 * Game mode options
 */
export enum GameMode {
  HUMAN_VS_HUMAN = 'HUMAN_VS_HUMAN',
  HUMAN_VS_AI = 'HUMAN_VS_AI'
}

/**
 * AI difficulty levels
 */
export enum AIDifficulty {
  EASY = 'EASY',     // depth: 2
  MEDIUM = 'MEDIUM', // depth: 4
  HARD = 'HARD'      // depth: 6
}

/**
 * Configuration for starting a new game
 */
export interface GameConfig {
  mode: GameMode;
  aiDifficulty?: AIDifficulty;
  allowUndo: boolean;
  playerColor?: PlayerColor; // For AI games
}

/**
 * Result of a move attempt
 */
export interface MoveResult {
  success: boolean;
  error?: string;
  newState: GameState;
}

/**
 * Game error types
 */
export enum GameErrorType {
  INVALID_MOVE = 'INVALID_MOVE',
  OUT_OF_TURN = 'OUT_OF_TURN',
  NO_PIECE_SELECTED = 'NO_PIECE_SELECTED',
  GAME_ALREADY_ENDED = 'GAME_ALREADY_ENDED',
  SAVE_FAILED = 'SAVE_FAILED',
  LOAD_FAILED = 'LOAD_FAILED',
  CORRUPTED_DATA = 'CORRUPTED_DATA',
  AI_CALCULATION_ERROR = 'AI_CALCULATION_ERROR'
}

/**
 * Custom error class for game-related errors
 */
export class GameError extends Error {
  constructor(
    public type: GameErrorType,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'GameError';
  }
}

/**
 * User feedback message
 */
export interface UserFeedback {
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
  duration?: number; // Auto-dismiss after milliseconds
}
