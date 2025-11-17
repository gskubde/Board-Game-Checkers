import { GameState, Piece, Position, PlayerColor, Move, AIDifficulty } from './types';
import { RulesEngine } from './RulesEngine';

/**
 * Weights for position evaluation
 */
interface EvaluationWeights {
  pieceValue: number;        // Points per piece
  kingValue: number;         // Points per king
  backRowBonus: number;      // Bonus for back row pieces
  centerControlBonus: number; // Bonus for center squares
  mobilityBonus: number;     // Points per valid move
  advancementBonus: number;  // Points per row advanced
}

/**
 * Default evaluation weights
 */
const DEFAULT_WEIGHTS: EvaluationWeights = {
  pieceValue: 100,
  kingValue: 150,
  backRowBonus: 5,
  centerControlBonus: 3,
  mobilityBonus: 2,
  advancementBonus: 1
};

/**
 * Result of minimax algorithm
 */
interface MinimaxResult {
  score: number;
  move: Move | null;
}

/**
 * AIEngine class implements the AI opponent using Minimax algorithm
 */
export class AIEngine {
  private rulesEngine: RulesEngine;
  private weights: EvaluationWeights;
  private timeoutMs: number = 3000; // 3 second timeout
  private startTime: number = 0;

  constructor(weights: EvaluationWeights = DEFAULT_WEIGHTS) {
    this.rulesEngine = new RulesEngine();
    this.weights = weights;
  }

  /**
   * Evaluates the current board position from the perspective of a player
   * Higher scores are better for the player
   * Requirements: 7.2, 7.4
   */
  evaluatePosition(state: GameState, player: PlayerColor): number {
    let score = 0;

    // Get pieces for both players
    const playerPieces = Array.from(state.pieces.values()).filter(
      p => p.player === player
    );
    const opponentPieces = Array.from(state.pieces.values()).filter(
      p => p.player !== player
    );

    // Count pieces and kings with appropriate values
    for (const piece of playerPieces) {
      if (piece.isKing) {
        score += this.weights.kingValue;
      } else {
        score += this.weights.pieceValue;
      }

      // Add bonuses
      score += this.evaluatePiecePosition(piece, player);
    }

    // Subtract opponent's score
    for (const piece of opponentPieces) {
      if (piece.isKing) {
        score -= this.weights.kingValue;
      } else {
        score -= this.weights.pieceValue;
      }

      // Subtract opponent's bonuses
      score -= this.evaluatePiecePosition(piece, piece.player);
    }

    // Calculate mobility score based on available moves
    const playerMoves = this.rulesEngine.getAllValidMoves(state);
    const playerMobility = Array.from(playerMoves.values()).reduce(
      (sum, moves) => sum + moves.length,
      0
    );
    score += playerMobility * this.weights.mobilityBonus;

    // Calculate opponent mobility (need to temporarily switch player)
    const tempState = { ...state, currentPlayer: player === PlayerColor.RED ? PlayerColor.BLACK : PlayerColor.RED };
    const opponentMoves = this.rulesEngine.getAllValidMoves(tempState);
    const opponentMobility = Array.from(opponentMoves.values()).reduce(
      (sum, moves) => sum + moves.length,
      0
    );
    score -= opponentMobility * this.weights.mobilityBonus;

    return score;
  }

  /**
   * Evaluates bonuses for a specific piece position
   */
  private evaluatePiecePosition(piece: Piece, player: PlayerColor): number {
    let bonus = 0;
    const pos = piece.position;

    // Back row protection bonus (pieces on the back row are safer)
    if (player === PlayerColor.RED && pos.row === 0) {
      bonus += this.weights.backRowBonus;
    } else if (player === PlayerColor.BLACK && pos.row === 7) {
      bonus += this.weights.backRowBonus;
    }

    // Center control bonus (center squares are more valuable)
    const centerRows = [3, 4];
    const centerCols = [3, 4];
    if (centerRows.includes(pos.row) && centerCols.includes(pos.col)) {
      bonus += this.weights.centerControlBonus;
    }

    // Advancement bonus (reward pieces moving toward opponent's side)
    if (!piece.isKing) {
      if (player === PlayerColor.RED) {
        // RED advances down (higher row numbers)
        bonus += pos.row * this.weights.advancementBonus;
      } else {
        // BLACK advances up (lower row numbers)
        bonus += (7 - pos.row) * this.weights.advancementBonus;
      }
    }

    return bonus;
  }

  /**
   * Simulates a move and returns the new game state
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

    // Check for king promotion
    if (this.rulesEngine.shouldPromoteToKing(piece, to)) {
      movedPiece.isKing = true;
    }

    // Move the piece
    newBoard[from.row][from.col] = null;
    newBoard[to.row][to.col] = movedPiece;
    newPieces.set(movedPiece.id, movedPiece);

    // Handle captures
    const capturedPieces = this.rulesEngine.getCapturedPieces(state, from, to);
    let lastCaptureMove = state.lastCaptureMove;
    
    for (const captured of capturedPieces) {
      newBoard[captured.position.row][captured.position.col] = null;
      newPieces.delete(captured.id);
      lastCaptureMove = state.moveCount + 1;
    }

    // Switch player
    const nextPlayer = state.currentPlayer === PlayerColor.RED 
      ? PlayerColor.BLACK 
      : PlayerColor.RED;

    return {
      ...state,
      board: newBoard,
      pieces: newPieces,
      currentPlayer: nextPlayer,
      moveCount: state.moveCount + 1,
      lastCaptureMove
    };
  }

  /**
   * Generates all possible moves for the current player
   */
  private generateAllMoves(state: GameState): Move[] {
    const moves: Move[] = [];
    const validMoves = this.rulesEngine.getAllValidMoves(state);

    for (const [pieceId, positions] of validMoves.entries()) {
      const piece = state.pieces.get(pieceId);
      if (!piece) continue;

      for (const to of positions) {
        const capturedPieces = this.rulesEngine.getCapturedPieces(state, piece.position, to);
        const isKingPromotion = this.rulesEngine.shouldPromoteToKing(piece, to);

        moves.push({
          piece,
          from: piece.position,
          to,
          capturedPieces,
          timestamp: Date.now(),
          isKingPromotion
        });
      }
    }

    return moves;
  }

  /**
   * Checks if the game is over
   */
  private isGameOver(state: GameState): boolean {
    const outcome = this.rulesEngine.detectGameOutcome(state);
    return outcome !== state.status && outcome !== 'IN_PROGRESS';
  }

  /**
   * Minimax algorithm with alpha-beta pruning
   * Requirements: 7.1, 7.2, 7.4
   * 
   * @param state Current game state
   * @param depth Remaining depth to search
   * @param alpha Alpha value for pruning
   * @param beta Beta value for pruning
   * @param maximizingPlayer True if maximizing, false if minimizing
   * @param aiPlayer The AI player color
   * @returns MinimaxResult with score and best move
   */
  private minimax(
    state: GameState,
    depth: number,
    alpha: number,
    beta: number,
    maximizingPlayer: boolean,
    aiPlayer: PlayerColor
  ): MinimaxResult {
    // Base case: depth 0 or game over
    if (depth === 0 || this.isGameOver(state)) {
      return {
        score: this.evaluatePosition(state, aiPlayer),
        move: null
      };
    }

    // Generate all possible moves
    const possibleMoves = this.generateAllMoves(state);

    // If no moves available, evaluate current position
    if (possibleMoves.length === 0) {
      return {
        score: this.evaluatePosition(state, aiPlayer),
        move: null
      };
    }

    if (maximizingPlayer) {
      let maxScore = -Infinity;
      let bestMove: Move | null = null;

      for (const move of possibleMoves) {
        const newState = this.simulateMove(state, move.from, move.to);
        const result = this.minimax(newState, depth - 1, alpha, beta, false, aiPlayer);

        if (result.score > maxScore) {
          maxScore = result.score;
          bestMove = move;
        }

        alpha = Math.max(alpha, result.score);
        
        // Beta cutoff
        if (beta <= alpha) {
          break;
        }
      }

      return { score: maxScore, move: bestMove };
    } else {
      let minScore = Infinity;
      let bestMove: Move | null = null;

      for (const move of possibleMoves) {
        const newState = this.simulateMove(state, move.from, move.to);
        const result = this.minimax(newState, depth - 1, alpha, beta, true, aiPlayer);

        if (result.score < minScore) {
          minScore = result.score;
          bestMove = move;
        }

        beta = Math.min(beta, result.score);
        
        // Alpha cutoff
        if (beta <= alpha) {
          break;
        }
      }

      return { score: minScore, move: bestMove };
    }
  }

  /**
   * Gets the search depth based on difficulty level
   */
  private getDepthForDifficulty(difficulty: AIDifficulty): number {
    switch (difficulty) {
      case AIDifficulty.EASY:
        return 2;
      case AIDifficulty.MEDIUM:
        return 4;
      case AIDifficulty.HARD:
        return 6;
      default:
        return 4;
    }
  }

  /**
   * Checks if the time limit has been exceeded
   * 
   * Note: This method is currently not used but is kept for potential future
   * enhancements such as implementing iterative deepening with time checks
   * during the minimax search itself.
   * 
   * Prefixed with underscore to indicate intentionally unused.
   */
  private _isTimeoutExceeded(): boolean {
    return Date.now() - this.startTime >= this.timeoutMs;
  }

  /**
   * Calculates the best move for the AI with difficulty-based depth
   * Requirements: 7.1, 7.5
   * 
   * @param state Current game state
   * @param difficulty AI difficulty level
   * @returns Best move to make, or null if no valid moves
   */
  calculateBestMove(state: GameState, difficulty: AIDifficulty): Move | null {
    this.startTime = Date.now();
    const aiPlayer = state.currentPlayer;
    let targetDepth = this.getDepthForDifficulty(difficulty);

    // Try to calculate at target depth, fall back to shallower if timeout approaches
    let bestMove: Move | null = null;

    for (let depth = 1; depth <= targetDepth; depth++) {
      // Check if we have enough time for another iteration
      const elapsedTime = Date.now() - this.startTime;
      const remainingTime = this.timeoutMs - elapsedTime;

      // If less than 500ms remaining, don't start a new iteration
      if (remainingTime < 500) {
        break;
      }

      try {
        const result = this.minimax(
          state,
          depth,
          -Infinity,
          Infinity,
          true,
          aiPlayer
        );

        if (result.move) {
          bestMove = result.move;
        }

        // If we completed the target depth, we're done
        if (depth === targetDepth) {
          break;
        }
      } catch (error) {
        // If any error occurs, return the best move found so far
        console.error('Error during minimax calculation:', error);
        break;
      }
    }

    // Fallback: if no move found, pick a random valid move
    if (!bestMove) {
      const possibleMoves = this.generateAllMoves(state);
      if (possibleMoves.length > 0) {
        bestMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
      }
    }

    return bestMove;
  }
}
