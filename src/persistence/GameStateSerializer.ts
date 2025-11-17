import { GameState, Piece, Move, PlayerColor, GameStatus, GameError, GameErrorType } from '../domain/types';

/**
 * Serializable version of GameState that can be converted to/from JSON
 */
interface SerializableGameState {
  board: (Piece | null)[][];
  pieces: [string, Piece][]; // Map converted to array of entries
  currentPlayer: PlayerColor;
  moveHistory: Move[];
  status: GameStatus;
  moveCount: number;
  lastCaptureMove: number;
}

/**
 * GameStateSerializer handles serialization and deserialization of game state
 */
export class GameStateSerializer {
  /**
   * Serializes GameState to JSON string
   */
  static serialize(state: GameState): string {
    try {
      const serializableState: SerializableGameState = {
        board: state.board,
        pieces: Array.from(state.pieces.entries()),
        currentPlayer: state.currentPlayer,
        moveHistory: state.moveHistory,
        status: state.status,
        moveCount: state.moveCount,
        lastCaptureMove: state.lastCaptureMove
      };

      return JSON.stringify(serializableState);
    } catch (error) {
      throw new GameError(
        GameErrorType.SAVE_FAILED,
        'Failed to serialize game state',
        error
      );
    }
  }

  /**
   * Deserializes JSON string to GameState
   */
  static deserialize(json: string): GameState {
    try {
      const parsed = JSON.parse(json);
      
      // Validate the parsed data
      this.validateSerializedState(parsed);

      const serializableState = parsed as SerializableGameState;

      // Convert pieces array back to Map
      const piecesMap = new Map<string, Piece>(serializableState.pieces);

      const gameState: GameState = {
        board: serializableState.board,
        pieces: piecesMap,
        currentPlayer: serializableState.currentPlayer,
        moveHistory: serializableState.moveHistory,
        status: serializableState.status,
        moveCount: serializableState.moveCount,
        lastCaptureMove: serializableState.lastCaptureMove
      };

      return gameState;
    } catch (error) {
      if (error instanceof GameError) {
        throw error;
      }
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Failed to deserialize game state: invalid or corrupted data',
        error
      );
    }
  }

  /**
   * Validates that the serialized state has all required fields
   */
  private static validateSerializedState(data: any): void {
    if (!data || typeof data !== 'object') {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: not an object'
      );
    }

    // Check required fields
    const requiredFields = [
      'board',
      'pieces',
      'currentPlayer',
      'moveHistory',
      'status',
      'moveCount',
      'lastCaptureMove'
    ];

    for (const field of requiredFields) {
      if (!(field in data)) {
        throw new GameError(
          GameErrorType.CORRUPTED_DATA,
          `Invalid game state data: missing field '${field}'`
        );
      }
    }

    // Validate board structure
    if (!Array.isArray(data.board) || data.board.length !== 8) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: board must be an 8x8 array'
      );
    }

    for (const row of data.board) {
      if (!Array.isArray(row) || row.length !== 8) {
        throw new GameError(
          GameErrorType.CORRUPTED_DATA,
          'Invalid game state data: board rows must have 8 columns'
        );
      }
    }

    // Validate pieces array
    if (!Array.isArray(data.pieces)) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: pieces must be an array'
      );
    }

    // Validate currentPlayer
    if (!Object.values(PlayerColor).includes(data.currentPlayer)) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: invalid currentPlayer value'
      );
    }

    // Validate status
    if (!Object.values(GameStatus).includes(data.status)) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: invalid status value'
      );
    }

    // Validate moveHistory
    if (!Array.isArray(data.moveHistory)) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: moveHistory must be an array'
      );
    }

    // Validate numeric fields
    if (typeof data.moveCount !== 'number' || data.moveCount < 0) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: moveCount must be a non-negative number'
      );
    }

    if (typeof data.lastCaptureMove !== 'number' || data.lastCaptureMove < 0) {
      throw new GameError(
        GameErrorType.CORRUPTED_DATA,
        'Invalid game state data: lastCaptureMove must be a non-negative number'
      );
    }
  }
}
