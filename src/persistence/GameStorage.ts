import { GameState, GameError, GameErrorType } from '../domain/types';
import { GameStateSerializer } from './GameStateSerializer';

/**
 * Metadata for a saved game
 */
export interface SavedGameMetadata {
  name: string;
  timestamp: number;
  moveCount: number;
  currentPlayer: string;
}

/**
 * Saved game data structure
 */
interface SavedGameData {
  metadata: SavedGameMetadata;
  state: string; // Serialized game state
}

/**
 * GameStorage handles saving and loading game states using localStorage
 */
export class GameStorage {
  private static readonly STORAGE_PREFIX = 'checkers_game_';
  private static readonly METADATA_KEY = 'checkers_game_metadata';

  /**
   * Saves a game state with a unique name
   */
  static async saveGame(name: string, state: GameState): Promise<void> {
    try {
      // Validate name
      if (!name || name.trim().length === 0) {
        throw new GameError(
          GameErrorType.SAVE_FAILED,
          'Game name cannot be empty'
        );
      }

      const trimmedName = name.trim();

      // Serialize the game state
      const serializedState = GameStateSerializer.serialize(state);

      // Create metadata
      const metadata: SavedGameMetadata = {
        name: trimmedName,
        timestamp: Date.now(),
        moveCount: state.moveCount,
        currentPlayer: state.currentPlayer
      };

      // Create saved game data
      const savedGameData: SavedGameData = {
        metadata,
        state: serializedState
      };

      // Save to localStorage
      const storageKey = this.getStorageKey(trimmedName);
      localStorage.setItem(storageKey, JSON.stringify(savedGameData));

      // Update metadata list
      this.updateMetadataList(metadata);

    } catch (error) {
      if (error instanceof GameError) {
        throw error;
      }
      throw new GameError(
        GameErrorType.SAVE_FAILED,
        'Failed to save game',
        error
      );
    }
  }

  /**
   * Loads a game state by name
   */
  static async loadGame(name: string): Promise<GameState> {
    try {
      // Validate name
      if (!name || name.trim().length === 0) {
        throw new GameError(
          GameErrorType.LOAD_FAILED,
          'Game name cannot be empty'
        );
      }

      const trimmedName = name.trim();
      const storageKey = this.getStorageKey(trimmedName);

      // Retrieve from localStorage
      const savedDataJson = localStorage.getItem(storageKey);

      if (!savedDataJson) {
        throw new GameError(
          GameErrorType.LOAD_FAILED,
          `No saved game found with name: ${trimmedName}`
        );
      }

      // Parse saved game data
      let savedGameData: SavedGameData;
      try {
        savedGameData = JSON.parse(savedDataJson);
      } catch (error) {
        throw new GameError(
          GameErrorType.CORRUPTED_DATA,
          'Saved game data is corrupted',
          error
        );
      }

      // Validate saved game data structure
      if (!savedGameData.metadata || !savedGameData.state) {
        throw new GameError(
          GameErrorType.CORRUPTED_DATA,
          'Saved game data is missing required fields'
        );
      }

      // Deserialize the game state
      const gameState = GameStateSerializer.deserialize(savedGameData.state);

      return gameState;

    } catch (error) {
      if (error instanceof GameError) {
        throw error;
      }
      throw new GameError(
        GameErrorType.LOAD_FAILED,
        'Failed to load game',
        error
      );
    }
  }

  /**
   * Gets a list of all saved games
   */
  static getSavedGames(): SavedGameMetadata[] {
    try {
      const metadataJson = localStorage.getItem(this.METADATA_KEY);
      
      if (!metadataJson) {
        return [];
      }

      const metadata = JSON.parse(metadataJson);
      
      if (!Array.isArray(metadata)) {
        return [];
      }

      return metadata;
    } catch (error) {
      console.error('Failed to retrieve saved games list:', error);
      return [];
    }
  }

  /**
   * Deletes a saved game by name
   */
  static deleteSavedGame(name: string): void {
    try {
      const trimmedName = name.trim();
      const storageKey = this.getStorageKey(trimmedName);

      // Remove from localStorage
      localStorage.removeItem(storageKey);

      // Update metadata list
      this.removeFromMetadataList(trimmedName);

    } catch (error) {
      console.error('Failed to delete saved game:', error);
    }
  }

  /**
   * Checks if a saved game exists with the given name
   */
  static gameExists(name: string): boolean {
    const trimmedName = name.trim();
    const storageKey = this.getStorageKey(trimmedName);
    return localStorage.getItem(storageKey) !== null;
  }

  /**
   * Gets the storage key for a game name
   */
  private static getStorageKey(name: string): string {
    return `${this.STORAGE_PREFIX}${name}`;
  }

  /**
   * Updates the metadata list with a new or updated game
   */
  private static updateMetadataList(metadata: SavedGameMetadata): void {
    try {
      let metadataList = this.getSavedGames();

      // Remove existing entry with same name if it exists
      metadataList = metadataList.filter(m => m.name !== metadata.name);

      // Add new metadata
      metadataList.push(metadata);

      // Sort by timestamp (most recent first)
      metadataList.sort((a, b) => b.timestamp - a.timestamp);

      // Save updated list
      localStorage.setItem(this.METADATA_KEY, JSON.stringify(metadataList));

    } catch (error) {
      console.error('Failed to update metadata list:', error);
    }
  }

  /**
   * Removes a game from the metadata list
   */
  private static removeFromMetadataList(name: string): void {
    try {
      let metadataList = this.getSavedGames();

      // Remove entry with matching name
      metadataList = metadataList.filter(m => m.name !== name);

      // Save updated list
      localStorage.setItem(this.METADATA_KEY, JSON.stringify(metadataList));

    } catch (error) {
      console.error('Failed to remove from metadata list:', error);
    }
  }

  /**
   * Clears all saved games (useful for testing)
   */
  static clearAllSavedGames(): void {
    try {
      const metadataList = this.getSavedGames();

      // Remove all saved games
      metadataList.forEach(metadata => {
        const storageKey = this.getStorageKey(metadata.name);
        localStorage.removeItem(storageKey);
      });

      // Clear metadata list
      localStorage.removeItem(this.METADATA_KEY);

    } catch (error) {
      console.error('Failed to clear saved games:', error);
    }
  }
}
