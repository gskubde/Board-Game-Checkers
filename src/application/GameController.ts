import { 
  GameState, 
  GameConfig, 
  GameMode, 
  PlayerColor, 
  Position, 
  MoveResult,
  GameStatus,
  GameErrorType,
  GameError,
  AIDifficulty,
  Move,
  Piece
} from '../domain/types';
import { GameStateManager } from '../domain/GameState';
import { RulesEngine } from '../domain/RulesEngine';
import { AIEngine } from '../domain/AIEngine';
import { StateManager } from './StateManager';

/**
 * GameController manages the overall game flow and coordinates between
 * the domain layer (game logic) and presentation layer (UI)
 */
export class GameController {
  private gameStateManager: GameStateManager;
  private stateManager: StateManager;
  private rulesEngine: RulesEngine;
  private aiEngine: AIEngine;
  private config: GameConfig;

  constructor() {
    this.gameStateManager = new GameStateManager();
    this.stateManager = new StateManager(this.gameStateManager.getState());
    this.rulesEngine = new RulesEngine();
    this.aiEngine = new AIEngine();
    
    // Default configuration
    this.config = {
      mode: GameMode.HUMAN_VS_HUMAN,
      allowUndo: true
    };
  }

  /**
   * Starts a new game with the specified configuration
   * Requirements: 1.1, 1.2, 1.4
   * 
   * @param config Game configuration including mode, AI difficulty, and undo settings
   */
  startNewGame(config: GameConfig): void {
    this.config = config;
    
    // Reset the game state manager to create a fresh game
    this.gameStateManager.reset();
    const initialState = this.gameStateManager.getState();
    
    // For AI games, if player chose RED, swap the starting player
    // (normally BLACK starts, but if human is RED, we need BLACK/AI to start)
    if (config.mode === GameMode.HUMAN_VS_AI && config.playerColor === PlayerColor.RED) {
      // BLACK (AI) should move first, which is the default
      // No change needed
    }
    
    // Reset state manager with the new initial state
    this.stateManager.reset(initialState);
    this.stateManager.clearSnapshots();
    
    // If AI should move first (human chose RED in AI game), trigger AI move
    if (config.mode === GameMode.HUMAN_VS_AI && 
        config.playerColor === PlayerColor.RED && 
        initialState.currentPlayer === PlayerColor.BLACK) {
      // AI moves first - this will be handled by the UI calling requestAIMove
    }
  }

  /**
   * Gets the current game state
   * @returns The current GameState
   */
  getGameState(): GameState {
    return this.stateManager.getCurrentState();
  }

  /**
   * Gets the current game configuration
   * @returns The current GameConfig
   */
  getConfig(): GameConfig {
    return this.config;
  }

  /**
   * Subscribes to state changes
   * @param callback Function to call when state changes
   * @returns Unsubscribe function
   */
  subscribe(callback: (state: GameState) => void): () => void {
    return this.stateManager.subscribe(callback);
  }

  /**
   * Executes a move from one position to another
   * Requirements: 3.1, 3.2, 3.4, 3.5, 4.2
   * 
   * @param from Starting position
   * @param to Destination position
   * @returns MoveResult indicating success or failure with error message
   */
  makeMove(from: Position, to: Position): MoveResult {
    const currentState = this.stateManager.getCurrentState();

    // Check if game has already ended
    if (currentState.status !== GameStatus.IN_PROGRESS) {
      return {
        success: false,
        error: 'Game has already ended',
        newState: currentState
      };
    }

    // Get the piece at the from position
    const piece = this.gameStateManager.getPieceAt(from);
    if (!piece) {
      return {
        success: false,
        error: 'No piece at the specified position',
        newState: currentState
      };
    }

    // Check if it's the correct player's turn
    if (piece.player !== currentState.currentPlayer) {
      return {
        success: false,
        error: 'Not your turn',
        newState: currentState
      };
    }

    // Validate the move using the rules engine
    if (!this.rulesEngine.isValidMove(currentState, from, to)) {
      return {
        success: false,
        error: 'Invalid move',
        newState: currentState
      };
    }

    // Create a snapshot before making the move (for undo functionality)
    if (this.config.allowUndo) {
      this.stateManager.createSnapshot();
    }

    // Execute the move
    try {
      const newState = this.executeMoveInternal(currentState, from, to, piece);
      
      // Update the game state manager and state manager
      this.gameStateManager.setState(newState);
      this.stateManager.updateState(newState);

      return {
        success: true,
        newState
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        newState: currentState
      };
    }
  }

  /**
   * Internal method to execute a move and update the game state
   * Handles piece movement, captures, king promotion, and turn switching
   * 
   * @param state Current game state
   * @param from Starting position
   * @param to Destination position
   * @param piece The piece being moved
   * @returns Updated game state
   */
  private executeMoveInternal(
    state: GameState,
    from: Position,
    to: Position,
    piece: Piece
  ): GameState {
    // Create a deep copy of the state
    const newBoard = state.board.map(row => [...row]);
    const newPieces = new Map(state.pieces);

    // Create updated piece with new position
    const movedPiece: Piece = {
      ...piece,
      position: { ...to }
    };

    // Check for king promotion
    const shouldPromote = this.rulesEngine.shouldPromoteToKing(piece, to);
    if (shouldPromote) {
      movedPiece.isKing = true;
    }

    // Move the piece on the board
    newBoard[from.row][from.col] = null;
    newBoard[to.row][to.col] = movedPiece;
    newPieces.set(movedPiece.id, movedPiece);

    // Handle piece capture
    const capturedPieces = this.rulesEngine.getCapturedPieces(state, from, to);
    let lastCaptureMove = state.lastCaptureMove;

    for (const captured of capturedPieces) {
      newBoard[captured.position.row][captured.position.col] = null;
      newPieces.delete(captured.id);
      lastCaptureMove = state.moveCount + 1;
    }

    // Create move record
    const move: Move = {
      piece: { ...piece },
      from: { ...from },
      to: { ...to },
      capturedPieces: capturedPieces.map(p => ({ ...p })),
      timestamp: Date.now(),
      isKingPromotion: shouldPromote
    };

    // Add move to history
    const newMoveHistory = [...state.moveHistory, move];

    // Switch player turn
    const nextPlayer = state.currentPlayer === PlayerColor.RED 
      ? PlayerColor.BLACK 
      : PlayerColor.RED;

    // Create new state
    let newState: GameState = {
      board: newBoard,
      pieces: newPieces,
      currentPlayer: nextPlayer,
      moveHistory: newMoveHistory,
      status: state.status,
      moveCount: state.moveCount + 1,
      lastCaptureMove
    };

    // Check for game outcome after the move
    // Requirements: 6.1, 6.2, 6.4
    const gameOutcome = this.rulesEngine.detectGameOutcome(newState);
    if (gameOutcome !== GameStatus.IN_PROGRESS) {
      newState = {
        ...newState,
        status: gameOutcome
      };
    }

    return newState;
  }

  /**
   * Requests the AI to calculate and execute its move
   * Requirements: 7.1, 7.3
   * 
   * @returns Promise that resolves when the AI move is complete
   * @throws GameError if AI calculation fails or if not in AI mode
   */
  async requestAIMove(): Promise<void> {
    const currentState = this.stateManager.getCurrentState();

    // Verify we're in AI mode
    if (this.config.mode !== GameMode.HUMAN_VS_AI) {
      throw new GameError(
        GameErrorType.AI_CALCULATION_ERROR,
        'Cannot request AI move in non-AI game mode'
      );
    }

    // Check if game has already ended
    if (currentState.status !== GameStatus.IN_PROGRESS) {
      throw new GameError(
        GameErrorType.GAME_ALREADY_ENDED,
        'Cannot make AI move - game has already ended'
      );
    }

    // Determine if it's the AI's turn
    const aiPlayer = this.config.playerColor === PlayerColor.RED 
      ? PlayerColor.BLACK 
      : PlayerColor.RED;

    if (currentState.currentPlayer !== aiPlayer) {
      throw new GameError(
        GameErrorType.OUT_OF_TURN,
        'Not AI\'s turn'
      );
    }

    try {
      // Calculate the best move using the AI engine
      const difficulty = this.config.aiDifficulty || AIDifficulty.MEDIUM;
      const bestMove = await this.calculateAIMoveAsync(currentState, difficulty);

      if (!bestMove) {
        // Fallback: if AI can't find a move, the game might be over
        throw new GameError(
          GameErrorType.AI_CALCULATION_ERROR,
          'AI could not find a valid move'
        );
      }

      // Execute the AI's move
      const result = this.makeMove(bestMove.from, bestMove.to);

      if (!result.success) {
        // If the move failed, try a fallback random move
        const fallbackMove = this.getFallbackMove(currentState);
        if (fallbackMove) {
          this.makeMove(fallbackMove.from, fallbackMove.to);
        } else {
          throw new GameError(
            GameErrorType.AI_CALCULATION_ERROR,
            'AI move execution failed and no fallback available'
          );
        }
      }
    } catch (error) {
      // Handle AI calculation errors with fallback
      console.error('AI calculation error:', error);
      
      // Try to make a random valid move as fallback
      const fallbackMove = this.getFallbackMove(currentState);
      if (fallbackMove) {
        this.makeMove(fallbackMove.from, fallbackMove.to);
      } else {
        throw new GameError(
          GameErrorType.AI_CALCULATION_ERROR,
          'AI calculation failed and no valid moves available',
          error
        );
      }
    }
  }

  /**
   * Calculates the AI move asynchronously to avoid blocking the UI
   * 
   * @param state Current game state
   * @param difficulty AI difficulty level
   * @returns Promise resolving to the best move
   */
  private calculateAIMoveAsync(state: GameState, difficulty: AIDifficulty): Promise<Move | null> {
    return new Promise((resolve) => {
      // Use setTimeout to make the calculation async and not block the UI
      setTimeout(() => {
        const move = this.aiEngine.calculateBestMove(state, difficulty);
        resolve(move);
      }, 0);
    });
  }

  /**
   * Gets a random valid move as a fallback when AI calculation fails
   * 
   * @param state Current game state
   * @returns A random valid move, or null if no moves available
   */
  private getFallbackMove(state: GameState): Move | null {
    const validMoves = this.rulesEngine.getAllValidMoves(state);
    
    if (validMoves.size === 0) {
      return null;
    }

    // Get all possible moves
    const allMoves: Move[] = [];
    for (const [pieceId, positions] of validMoves.entries()) {
      const piece = state.pieces.get(pieceId);
      if (!piece) continue;

      for (const to of positions) {
        const capturedPieces = this.rulesEngine.getCapturedPieces(state, piece.position, to);
        const isKingPromotion = this.rulesEngine.shouldPromoteToKing(piece, to);

        allMoves.push({
          piece,
          from: piece.position,
          to,
          capturedPieces,
          timestamp: Date.now(),
          isKingPromotion
        });
      }
    }

    // Return a random move
    if (allMoves.length > 0) {
      return allMoves[Math.floor(Math.random() * allMoves.length)];
    }

    return null;
  }

  /**
   * Undoes the last move made in the game
   * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5
   * 
   * @returns true if undo was successful, false otherwise
   */
  undoLastMove(): boolean {
    const currentState = this.stateManager.getCurrentState();

    // Check if undo is allowed in the current configuration
    if (!this.config.allowUndo) {
      console.warn('Undo is not allowed in current game configuration');
      return false;
    }

    // Check if there are any moves to undo
    if (currentState.moveHistory.length === 0) {
      console.warn('No moves to undo');
      return false;
    }

    // In AI mode, we need to undo the last human move
    // This means undoing both the AI move and the human move before it
    if (this.config.mode === GameMode.HUMAN_VS_AI) {
      const humanPlayer = this.config.playerColor || PlayerColor.BLACK;
      const lastMove = currentState.moveHistory[currentState.moveHistory.length - 1];

      // If the last move was by the AI, we need to undo it first
      if (lastMove.piece.player !== humanPlayer) {
        // Undo AI move
        const aiUndoSuccess = this.stateManager.restoreLastSnapshot();
        if (!aiUndoSuccess) {
          console.warn('Failed to undo AI move');
          return false;
        }

        // Now undo the human move before it
        const humanUndoSuccess = this.stateManager.restoreLastSnapshot();
        if (!humanUndoSuccess) {
          console.warn('Failed to undo human move');
          return false;
        }
      } else {
        // Last move was by human, just undo it
        const undoSuccess = this.stateManager.restoreLastSnapshot();
        if (!undoSuccess) {
          console.warn('Failed to undo move');
          return false;
        }
      }
    } else {
      // Human vs Human mode - just undo the last move
      const undoSuccess = this.stateManager.restoreLastSnapshot();
      if (!undoSuccess) {
        console.warn('Failed to undo move');
        return false;
      }
    }

    // Update the game state manager with the restored state
    const restoredState = this.stateManager.getCurrentState();
    this.gameStateManager.setState(restoredState);

    return true;
  }

  /**
   * Checks if undo is currently available
   * @returns true if undo can be performed, false otherwise
   */
  canUndo(): boolean {
    if (!this.config.allowUndo) {
      return false;
    }

    const currentState = this.stateManager.getCurrentState();
    if (currentState.moveHistory.length === 0) {
      return false;
    }

    // Check if there are snapshots available
    return this.stateManager.getSnapshotCount() > 0;
  }

  /**
   * Loads a saved game state
   * Requirements: 8.1, 8.2, 8.3, 8.5
   * 
   * @param loadedState The game state to load
   * @param loadedConfig Optional configuration to apply (if not provided, uses current config)
   */
  loadGameState(loadedState: GameState, loadedConfig?: Partial<GameConfig>): void {
    // Update configuration if provided
    if (loadedConfig) {
      this.config = {
        ...this.config,
        ...loadedConfig
      };
    }

    // Set the loaded state in the game state manager
    this.gameStateManager.setState(loadedState);
    
    // Reset state manager with the loaded state
    this.stateManager.reset(loadedState);
    this.stateManager.clearSnapshots();
  }
}
