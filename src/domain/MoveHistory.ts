import { Move, Piece, Position } from './types';

/**
 * MoveHistory class manages the history of moves in a game
 */
export class MoveHistory {
  private moves: Move[];

  constructor(initialMoves: Move[] = []) {
    this.moves = [...initialMoves];
  }

  /**
   * Creates a new Move object
   */
  static createMove(
    piece: Piece,
    from: Position,
    to: Position,
    capturedPieces: Piece[] = [],
    isKingPromotion: boolean = false
  ): Move {
    return {
      piece: { ...piece }, // Create a copy to preserve state at time of move
      from: { ...from },
      to: { ...to },
      capturedPieces: capturedPieces.map(p => ({ ...p })), // Copy captured pieces
      timestamp: Date.now(),
      isKingPromotion
    };
  }

  /**
   * Appends a move to the history
   */
  addMove(move: Move): void {
    this.moves.push(move);
  }

  /**
   * Gets all moves in chronological order
   */
  getAllMoves(): Move[] {
    return [...this.moves];
  }

  /**
   * Gets the last move made
   */
  getLastMove(): Move | null {
    if (this.moves.length === 0) {
      return null;
    }
    return this.moves[this.moves.length - 1];
  }

  /**
   * Gets a move at a specific index
   */
  getMoveAt(index: number): Move | null {
    if (index < 0 || index >= this.moves.length) {
      return null;
    }
    return this.moves[index];
  }

  /**
   * Gets the total number of moves
   */
  getCount(): number {
    return this.moves.length;
  }

  /**
   * Removes the last move from history (for undo functionality)
   */
  removeLastMove(): Move | null {
    if (this.moves.length === 0) {
      return null;
    }
    return this.moves.pop() || null;
  }

  /**
   * Clears all move history
   */
  clear(): void {
    this.moves = [];
  }

  /**
   * Gets moves within a specific range
   */
  getMovesInRange(startIndex: number, endIndex: number): Move[] {
    if (startIndex < 0 || endIndex > this.moves.length || startIndex > endIndex) {
      return [];
    }
    return this.moves.slice(startIndex, endIndex);
  }

  /**
   * Converts move to algebraic notation string
   * Format: {pieceId}-{fromRow}{fromCol}-{toRow}{toCol}[x{capturedIds}]
   */
  static moveToNotation(move: Move): string {
    let notation = `${move.piece.id}-${move.from.row}${move.from.col}-${move.to.row}${move.to.col}`;
    
    if (move.capturedPieces.length > 0) {
      const capturedIds = move.capturedPieces.map(p => p.id).join(',');
      notation += `x${capturedIds}`;
    }
    
    if (move.isKingPromotion) {
      notation += 'K';
    }
    
    return notation;
  }

  /**
   * Gets all moves in notation format
   */
  getMovesAsNotation(): string[] {
    return this.moves.map(move => MoveHistory.moveToNotation(move));
  }

  /**
   * Finds moves by a specific piece
   */
  getMovesByPiece(pieceId: string): Move[] {
    return this.moves.filter(move => move.piece.id === pieceId);
  }

  /**
   * Finds all capture moves
   */
  getCaptureMoves(): Move[] {
    return this.moves.filter(move => move.capturedPieces.length > 0);
  }

  /**
   * Gets the index of the last capture move
   */
  getLastCaptureMoveIndex(): number {
    for (let i = this.moves.length - 1; i >= 0; i--) {
      if (this.moves[i].capturedPieces.length > 0) {
        return i;
      }
    }
    return -1;
  }
}
