import { GameState, Piece, PlayerColor, GameStatus, Position } from './types';

/**
 * Constants for board setup
 */
const BOARD_SIZE = 8;
const INITIAL_PIECES_ROWS = 3;

/**
 * GameState class manages the complete state of a checkers game
 */
export class GameStateManager {
  private state: GameState;

  constructor(initialState?: GameState) {
    this.state = initialState || this.createInitialState();
  }

  /**
   * Creates the initial game state with pieces in starting positions
   */
  private createInitialState(): GameState {
    const board = this.initializeBoard();
    const pieces = this.createInitialPieces();
    
    // Place pieces on the board
    pieces.forEach(piece => {
      board[piece.position.row][piece.position.col] = piece;
    });

    const piecesMap = new Map<string, Piece>();
    pieces.forEach(piece => {
      piecesMap.set(piece.id, piece);
    });

    return {
      board,
      pieces: piecesMap,
      currentPlayer: PlayerColor.BLACK, // Black moves first in checkers
      moveHistory: [],
      status: GameStatus.IN_PROGRESS,
      moveCount: 0,
      lastCaptureMove: 0
    };
  }

  /**
   * Initializes an empty 8x8 board
   */
  private initializeBoard(): (Piece | null)[][] {
    return Array(BOARD_SIZE).fill(null).map(() => 
      Array(BOARD_SIZE).fill(null)
    );
  }

  /**
   * Creates initial pieces for both players
   * RED pieces on top (rows 0-2), BLACK pieces on bottom (rows 5-7)
   */
  private createInitialPieces(): Piece[] {
    const pieces: Piece[] = [];
    let pieceId = 0;

    // Create RED pieces (top of board, rows 0-2)
    for (let row = 0; row < INITIAL_PIECES_ROWS; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        // Only place pieces on dark squares (where row + col is odd)
        if ((row + col) % 2 === 1) {
          pieces.push({
            id: `r${pieceId++}`,
            player: PlayerColor.RED,
            position: { row, col },
            isKing: false
          });
        }
      }
    }

    // Create BLACK pieces (bottom of board, rows 5-7)
    pieceId = 0;
    for (let row = BOARD_SIZE - INITIAL_PIECES_ROWS; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        // Only place pieces on dark squares (where row + col is odd)
        if ((row + col) % 2 === 1) {
          pieces.push({
            id: `b${pieceId++}`,
            player: PlayerColor.BLACK,
            position: { row, col },
            isKing: false
          });
        }
      }
    }

    return pieces;
  }

  /**
   * Gets the current game state
   */
  getState(): GameState {
    return this.state;
  }

  /**
   * Gets a piece at the specified position
   */
  getPieceAt(position: Position): Piece | null {
    if (!this.isValidPosition(position)) {
      return null;
    }
    return this.state.board[position.row][position.col];
  }

  /**
   * Sets a piece at the specified position
   */
  setPieceAt(position: Position, piece: Piece | null): void {
    if (!this.isValidPosition(position)) {
      throw new Error(`Invalid position: row ${position.row}, col ${position.col}`);
    }
    this.state.board[position.row][position.col] = piece;
    
    if (piece) {
      piece.position = position;
      this.state.pieces.set(piece.id, piece);
    }
  }

  /**
   * Removes a piece from the board
   */
  removePiece(piece: Piece): void {
    const position = piece.position;
    if (this.isValidPosition(position)) {
      this.state.board[position.row][position.col] = null;
    }
    this.state.pieces.delete(piece.id);
  }

  /**
   * Gets a piece by its ID
   */
  getPieceById(id: string): Piece | undefined {
    return this.state.pieces.get(id);
  }

  /**
   * Gets all pieces for a specific player
   */
  getPiecesForPlayer(player: PlayerColor): Piece[] {
    return Array.from(this.state.pieces.values()).filter(
      piece => piece.player === player
    );
  }

  /**
   * Validates if a position is within board bounds
   */
  private isValidPosition(position: Position): boolean {
    return position.row >= 0 && position.row < BOARD_SIZE &&
           position.col >= 0 && position.col < BOARD_SIZE;
  }

  /**
   * Updates the game state
   */
  setState(newState: GameState): void {
    this.state = newState;
  }

  /**
   * Resets the game to initial state
   */
  reset(): void {
    this.state = this.createInitialState();
  }
}
