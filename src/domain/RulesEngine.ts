import { GameState, Piece, Position, PlayerColor, GameStatus } from './types';

/**
 * RulesEngine class handles all game rule validation and enforcement
 */
export class RulesEngine {
  /**
   * Validates if a position is within board bounds
   */
  private isValidPosition(position: Position): boolean {
    return position.row >= 0 && position.row < 8 &&
           position.col >= 0 && position.col < 8;
  }

  /**
   * Checks if a position is on a dark square (playable square)
   */
  private isDarkSquare(position: Position): boolean {
    return (position.row + position.col) % 2 === 1;
  }

  /**
   * Gets the piece at a specific position
   */
  private getPieceAt(state: GameState, position: Position): Piece | null {
    if (!this.isValidPosition(position)) {
      return null;
    }
    return state.board[position.row][position.col];
  }

  /**
   * Checks if a move is diagonal
   */
  private isDiagonalMove(from: Position, to: Position): boolean {
    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);
    return rowDiff === colDiff && rowDiff > 0;
  }

  /**
   * Gets the direction of movement (1 for forward, -1 for backward)
   * For RED: forward is increasing row (down the board)
   * For BLACK: forward is decreasing row (up the board)
   */
  private getRowDirection(from: Position, to: Position): number {
    return to.row > from.row ? 1 : -1;
  }

  /**
   * Checks if a move is in the forward direction for a given player
   */
  private isForwardMove(piece: Piece, from: Position, to: Position): boolean {
    const rowDirection = this.getRowDirection(from, to);
    
    if (piece.player === PlayerColor.RED) {
      // RED moves down (increasing row)
      return rowDirection === 1;
    } else {
      // BLACK moves up (decreasing row)
      return rowDirection === -1;
    }
  }

  /**
   * Validates if a move follows basic movement rules
   * Requirements: 3.2, 4.1, 4.3
   */
  isValidMove(state: GameState, from: Position, to: Position): boolean {
    // Check if positions are valid
    if (!this.isValidPosition(from) || !this.isValidPosition(to)) {
      return false;
    }

    // Check if destination is a dark square
    if (!this.isDarkSquare(to)) {
      return false;
    }

    // Get the piece at the from position
    const piece = this.getPieceAt(state, from);
    if (!piece) {
      return false;
    }

    // Check if it's the correct player's turn
    if (piece.player !== state.currentPlayer) {
      return false;
    }

    // Check if destination is empty or contains a capturable piece
    const destPiece = this.getPieceAt(state, to);
    if (destPiece !== null) {
      return false; // Destination must be empty
    }

    // Check if move is diagonal
    if (!this.isDiagonalMove(from, to)) {
      return false;
    }

    const rowDiff = Math.abs(to.row - from.row);
    
    // Simple move (one square)
    if (rowDiff === 1) {
      // Regular pieces can only move forward
      if (!piece.isKing && !this.isForwardMove(piece, from, to)) {
        return false;
      }
      // Kings can move forward or backward
      return true;
    }
    
    // Capture move (two squares)
    if (rowDiff === 2) {
      return this.isCaptureMove(state, from, to);
    }

    // Invalid move distance
    return false;
  }

  /**
   * Gets the position between two positions (for capture detection)
   */
  private getMiddlePosition(from: Position, to: Position): Position {
    return {
      row: (from.row + to.row) / 2,
      col: (from.col + to.col) / 2
    };
  }

  /**
   * Checks if a move is a capture move (jump)
   * Requirements: 3.2, 4.1, 4.3
   */
  isCaptureMove(state: GameState, from: Position, to: Position): boolean {
    const piece = this.getPieceAt(state, from);
    if (!piece) {
      return false;
    }

    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);

    // Capture moves are diagonal jumps of 2 squares
    if (rowDiff !== 2 || colDiff !== 2) {
      return false;
    }

    // Check direction for non-king pieces
    if (!piece.isKing && !this.isForwardMove(piece, from, to)) {
      return false;
    }

    // Check if destination is empty
    const destPiece = this.getPieceAt(state, to);
    if (destPiece !== null) {
      return false;
    }

    // Check if there's an opponent piece in the middle
    const middlePos = this.getMiddlePosition(from, to);
    const middlePiece = this.getPieceAt(state, middlePos);
    
    if (!middlePiece || middlePiece.player === piece.player) {
      return false;
    }

    return true;
  }

  /**
   * Gets the pieces captured in a move
   * Requirements: 3.2, 4.1, 4.3
   */
  getCapturedPieces(state: GameState, from: Position, to: Position): Piece[] {
    if (!this.isCaptureMove(state, from, to)) {
      return [];
    }

    const middlePos = this.getMiddlePosition(from, to);
    const middlePiece = this.getPieceAt(state, middlePos);
    
    return middlePiece ? [middlePiece] : [];
  }

  /**
   * Gets all possible capture moves for a piece
   */
  private getCaptureMoves(state: GameState, piece: Piece): Position[] {
    const captures: Position[] = [];
    const directions = [
      { row: 2, col: 2 },
      { row: 2, col: -2 },
      { row: -2, col: 2 },
      { row: -2, col: -2 }
    ];

    for (const dir of directions) {
      const to: Position = {
        row: piece.position.row + dir.row,
        col: piece.position.col + dir.col
      };

      // For non-king pieces, check direction
      if (!piece.isKing) {
        const rowDirection = dir.row > 0 ? 1 : -1;
        const isForward = (piece.player === PlayerColor.RED && rowDirection === 1) ||
                         (piece.player === PlayerColor.BLACK && rowDirection === -1);
        if (!isForward) {
          continue;
        }
      }

      if (this.isCaptureMove(state, piece.position, to)) {
        captures.push(to);
      }
    }

    return captures;
  }

  /**
   * Checks if a piece has any capture moves available
   */
  private hasCaptureMoves(state: GameState, piece: Piece): boolean {
    return this.getCaptureMoves(state, piece).length > 0;
  }

  /**
   * Checks if the current player has any capture moves available (forced capture rule)
   */
  private hasAnyCaptureMoves(state: GameState): boolean {
    const pieces = Array.from(state.pieces.values()).filter(
      p => p.player === state.currentPlayer
    );

    return pieces.some(piece => this.hasCaptureMoves(state, piece));
  }

  /**
   * Gets all possible multi-jump sequences from a position
   * This is a recursive function that explores all capture chains
   * 
   * Note: This method is currently not used but is kept for potential future
   * enhancements such as showing all possible multi-jump paths to the player
   * or implementing more advanced AI move selection.
   * 
   * Prefixed with underscore to indicate intentionally unused.
   */
  private _getMultiJumpSequences(
    state: GameState,
    piece: Piece,
    currentPath: Position[],
    capturedPieces: Set<string>
  ): Position[][] {
    const sequences: Position[][] = [];
    const captureMoves = this.getCaptureMoves(state, piece);

    if (captureMoves.length === 0) {
      // No more captures available, return current path if it has moves
      if (currentPath.length > 0) {
        sequences.push([...currentPath]);
      }
      return sequences;
    }

    for (const captureMove of captureMoves) {
      const capturedPiece = this.getPieceAt(
        state,
        this.getMiddlePosition(piece.position, captureMove)
      );

      // Skip if we already captured this piece in this sequence
      if (capturedPiece && capturedPieces.has(capturedPiece.id)) {
        continue;
      }

      // Create a temporary state to simulate the capture
      const tempState = this.simulateMove(state, piece.position, captureMove);
      const movedPiece = this.getPieceAt(tempState, captureMove);

      if (movedPiece && capturedPiece) {
        const newCaptured = new Set(capturedPieces);
        newCaptured.add(capturedPiece.id);
        const newPath = [...currentPath, captureMove];

        // Recursively find more captures
        const furtherSequences = this._getMultiJumpSequences(
          tempState,
          movedPiece,
          newPath,
          newCaptured
        );

        if (furtherSequences.length > 0) {
          sequences.push(...furtherSequences);
        } else {
          // No further captures, add current path
          sequences.push(newPath);
        }
      }
    }

    return sequences;
  }

  /**
   * Simulates a move without modifying the original state
   */
  private simulateMove(state: GameState, from: Position, to: Position): GameState {
    // Deep clone the board
    const newBoard = state.board.map(row => [...row]);
    const newPieces = new Map(state.pieces);

    const piece = newBoard[from.row][from.col];
    if (!piece) {
      return state;
    }

    // Create a new piece object with updated position
    const movedPiece: Piece = {
      ...piece,
      position: { ...to }
    };

    // Move the piece
    newBoard[from.row][from.col] = null;
    newBoard[to.row][to.col] = movedPiece;
    newPieces.set(movedPiece.id, movedPiece);

    // Remove captured piece if it's a capture move
    if (this.isCaptureMove(state, from, to)) {
      const middlePos = this.getMiddlePosition(from, to);
      const capturedPiece = newBoard[middlePos.row][middlePos.col];
      if (capturedPiece) {
        newBoard[middlePos.row][middlePos.col] = null;
        newPieces.delete(capturedPiece.id);
      }
    }

    return {
      ...state,
      board: newBoard,
      pieces: newPieces
    };
  }

  /**
   * Gets all valid moves for a specific piece
   * Requirements: 2.4, 3.2, 4.1
   */
  getValidMovesForPiece(state: GameState, piece: Piece): Position[] {
    const validMoves: Position[] = [];

    // Check if forced capture rule applies
    if (this.hasAnyCaptureMoves(state)) {
      // Only capture moves are allowed
      return this.getCaptureMoves(state, piece);
    }

    // No captures available, check regular moves
    const directions = [
      { row: 1, col: 1 },
      { row: 1, col: -1 },
      { row: -1, col: 1 },
      { row: -1, col: -1 }
    ];

    for (const dir of directions) {
      const to: Position = {
        row: piece.position.row + dir.row,
        col: piece.position.col + dir.col
      };

      // For non-king pieces, check direction
      if (!piece.isKing) {
        const isForward = (piece.player === PlayerColor.RED && dir.row === 1) ||
                         (piece.player === PlayerColor.BLACK && dir.row === -1);
        if (!isForward) {
          continue;
        }
      }

      // Check if the move is valid
      if (this.isValidMove(state, piece.position, to)) {
        validMoves.push(to);
      }
    }

    return validMoves;
  }

  /**
   * Gets all valid moves for all pieces of the current player
   * Requirements: 2.4, 3.2, 4.1
   */
  getAllValidMoves(state: GameState): Map<string, Position[]> {
    const allMoves = new Map<string, Position[]>();
    
    // Get all pieces for the current player
    const currentPlayerPieces = Array.from(state.pieces.values()).filter(
      piece => piece.player === state.currentPlayer
    );

    // Check if any captures are available (forced capture rule)
    const hasCaptures = this.hasAnyCaptureMoves(state);

    for (const piece of currentPlayerPieces) {
      let moves: Position[];
      
      if (hasCaptures) {
        // Only include capture moves
        moves = this.getCaptureMoves(state, piece);
      } else {
        // Include all valid moves
        moves = this.getValidMovesForPiece(state, piece);
      }

      if (moves.length > 0) {
        allMoves.set(piece.id, moves);
      }
    }

    return allMoves;
  }

  /**
   * Checks if a piece should be promoted to king
   * RED pieces are promoted when they reach row 7 (bottom)
   * BLACK pieces are promoted when they reach row 0 (top)
   * Requirements: 3.4, 4.3
   */
  shouldPromoteToKing(piece: Piece, position: Position): boolean {
    // Already a king, no promotion needed
    if (piece.isKing) {
      return false;
    }

    // RED pieces reach the opposite end at row 7
    if (piece.player === PlayerColor.RED && position.row === 7) {
      return true;
    }

    // BLACK pieces reach the opposite end at row 0
    if (piece.player === PlayerColor.BLACK && position.row === 0) {
      return true;
    }

    return false;
  }

  /**
   * Detects the game outcome based on current state
   * Requirements: 6.1, 6.2, 6.3
   */
  detectGameOutcome(state: GameState): GameStatus {
    // Count pieces for each player
    const redPieces = Array.from(state.pieces.values()).filter(
      p => p.player === PlayerColor.RED
    );
    const blackPieces = Array.from(state.pieces.values()).filter(
      p => p.player === PlayerColor.BLACK
    );

    // Check if a player has no pieces left
    if (redPieces.length === 0) {
      return GameStatus.BLACK_WINS;
    }
    if (blackPieces.length === 0) {
      return GameStatus.RED_WINS;
    }

    // Check if current player has no valid moves
    const validMoves = this.getAllValidMoves(state);
    if (validMoves.size === 0) {
      // Current player has no valid moves - they lose
      return state.currentPlayer === PlayerColor.RED 
        ? GameStatus.BLACK_WINS 
        : GameStatus.RED_WINS;
    }

    // Check for draw by 50-move rule (no captures in 50 moves)
    const movesSinceCapture = state.moveCount - state.lastCaptureMove;
    if (movesSinceCapture >= 50) {
      return GameStatus.DRAW;
    }

    // Game is still in progress
    return GameStatus.IN_PROGRESS;
  }
}
