import { GameStorage } from '../GameStorage';
import { GameState, PlayerColor, GameStatus, Piece } from '../../domain/types';

describe('GameStorage', () => {
  // Helper function to create a test game state
  const createTestGameState = (): GameState => {
    const pieces = new Map<string, Piece>();
    
    const piece1: Piece = {
      id: 'r0',
      player: PlayerColor.RED,
      position: { row: 0, col: 1 },
      isKing: false
    };
    
    pieces.set(piece1.id, piece1);
    
    const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    board[0][1] = piece1;
    
    return {
      board,
      pieces,
      currentPlayer: PlayerColor.BLACK,
      moveHistory: [],
      status: GameStatus.IN_PROGRESS,
      moveCount: 5,
      lastCaptureMove: 2
    };
  };

  // Clear localStorage before and after each test
  beforeEach(() => {
    GameStorage.clearAllSavedGames();
  });

  afterEach(() => {
    GameStorage.clearAllSavedGames();
  });

  describe('saveGame', () => {
    test('should save a game with a unique name', async () => {
      const state = createTestGameState();
      const gameName = 'test-game-1';
      
      await expect(GameStorage.saveGame(gameName, state)).resolves.not.toThrow();
      
      expect(GameStorage.gameExists(gameName)).toBe(true);
    });

    test('should throw error for empty game name', async () => {
      const state = createTestGameState();
      
      await expect(GameStorage.saveGame('', state)).rejects.toThrow();
      await expect(GameStorage.saveGame('   ', state)).rejects.toThrow();
    });

    test('should trim whitespace from game name', async () => {
      const state = createTestGameState();
      const gameName = '  test-game  ';
      
      await GameStorage.saveGame(gameName, state);
      
      expect(GameStorage.gameExists('test-game')).toBe(true);
    });

    test('should overwrite existing game with same name', async () => {
      const state1 = createTestGameState();
      state1.moveCount = 5;
      
      const state2 = createTestGameState();
      state2.moveCount = 10;
      
      const gameName = 'test-game';
      
      await GameStorage.saveGame(gameName, state1);
      await GameStorage.saveGame(gameName, state2);
      
      const loaded = await GameStorage.loadGame(gameName);
      expect(loaded.moveCount).toBe(10);
    });

    test('should update metadata list when saving', async () => {
      const state = createTestGameState();
      const gameName = 'test-game';
      
      await GameStorage.saveGame(gameName, state);
      
      const savedGames = GameStorage.getSavedGames();
      expect(savedGames.length).toBe(1);
      expect(savedGames[0].name).toBe(gameName);
      expect(savedGames[0].moveCount).toBe(state.moveCount);
      expect(savedGames[0].currentPlayer).toBe(state.currentPlayer);
    });
  });

  describe('loadGame', () => {
    test('should load a saved game', async () => {
      const originalState = createTestGameState();
      const gameName = 'test-game';
      
      await GameStorage.saveGame(gameName, originalState);
      const loadedState = await GameStorage.loadGame(gameName);
      
      expect(loadedState).toBeDefined();
      expect(loadedState.moveCount).toBe(originalState.moveCount);
      expect(loadedState.currentPlayer).toBe(originalState.currentPlayer);
      expect(loadedState.status).toBe(originalState.status);
    });

    test('should throw error for non-existent game', async () => {
      await expect(GameStorage.loadGame('non-existent')).rejects.toThrow();
    });

    test('should throw error for empty game name', async () => {
      await expect(GameStorage.loadGame('')).rejects.toThrow();
      await expect(GameStorage.loadGame('   ')).rejects.toThrow();
    });

    test('should handle corrupted data gracefully', async () => {
      const gameName = 'corrupted-game';
      const storageKey = `checkers_game_${gameName}`;
      
      // Manually insert corrupted data
      localStorage.setItem(storageKey, 'invalid json data');
      
      await expect(GameStorage.loadGame(gameName)).rejects.toThrow();
    });

    test('should handle missing state field in saved data', async () => {
      const gameName = 'incomplete-game';
      const storageKey = `checkers_game_${gameName}`;
      
      // Manually insert incomplete data
      const incompleteData = {
        metadata: {
          name: gameName,
          timestamp: Date.now(),
          moveCount: 5,
          currentPlayer: PlayerColor.BLACK
        }
        // Missing 'state' field
      };
      localStorage.setItem(storageKey, JSON.stringify(incompleteData));
      
      await expect(GameStorage.loadGame(gameName)).rejects.toThrow();
    });
  });

  describe('getSavedGames', () => {
    test('should return empty array when no games are saved', () => {
      const savedGames = GameStorage.getSavedGames();
      expect(savedGames).toEqual([]);
    });

    test('should return list of saved games', async () => {
      const state1 = createTestGameState();
      const state2 = createTestGameState();
      
      await GameStorage.saveGame('game1', state1);
      await GameStorage.saveGame('game2', state2);
      
      const savedGames = GameStorage.getSavedGames();
      expect(savedGames.length).toBe(2);
      
      const gameNames = savedGames.map(g => g.name);
      expect(gameNames).toContain('game1');
      expect(gameNames).toContain('game2');
    });

    test('should sort saved games by timestamp (most recent first)', async () => {
      const state = createTestGameState();
      
      await GameStorage.saveGame('game1', state);
      await new Promise(resolve => setTimeout(resolve, 10)); // Small delay
      await GameStorage.saveGame('game2', state);
      
      const savedGames = GameStorage.getSavedGames();
      expect(savedGames[0].name).toBe('game2');
      expect(savedGames[1].name).toBe('game1');
    });
  });

  describe('deleteSavedGame', () => {
    test('should delete a saved game', async () => {
      const state = createTestGameState();
      const gameName = 'test-game';
      
      await GameStorage.saveGame(gameName, state);
      expect(GameStorage.gameExists(gameName)).toBe(true);
      
      GameStorage.deleteSavedGame(gameName);
      expect(GameStorage.gameExists(gameName)).toBe(false);
    });

    test('should remove game from metadata list', async () => {
      const state = createTestGameState();
      
      await GameStorage.saveGame('game1', state);
      await GameStorage.saveGame('game2', state);
      
      GameStorage.deleteSavedGame('game1');
      
      const savedGames = GameStorage.getSavedGames();
      expect(savedGames.length).toBe(1);
      expect(savedGames[0].name).toBe('game2');
    });

    test('should not throw error when deleting non-existent game', () => {
      expect(() => GameStorage.deleteSavedGame('non-existent')).not.toThrow();
    });
  });

  describe('gameExists', () => {
    test('should return true for existing game', async () => {
      const state = createTestGameState();
      const gameName = 'test-game';
      
      await GameStorage.saveGame(gameName, state);
      expect(GameStorage.gameExists(gameName)).toBe(true);
    });

    test('should return false for non-existent game', () => {
      expect(GameStorage.gameExists('non-existent')).toBe(false);
    });
  });

  describe('clearAllSavedGames', () => {
    test('should clear all saved games', async () => {
      const state = createTestGameState();
      
      await GameStorage.saveGame('game1', state);
      await GameStorage.saveGame('game2', state);
      await GameStorage.saveGame('game3', state);
      
      expect(GameStorage.getSavedGames().length).toBe(3);
      
      GameStorage.clearAllSavedGames();
      
      expect(GameStorage.getSavedGames().length).toBe(0);
      expect(GameStorage.gameExists('game1')).toBe(false);
      expect(GameStorage.gameExists('game2')).toBe(false);
      expect(GameStorage.gameExists('game3')).toBe(false);
    });
  });

  describe('integration tests', () => {
    test('should handle multiple save and load operations', async () => {
      const state1 = createTestGameState();
      state1.moveCount = 5;
      
      const state2 = createTestGameState();
      state2.moveCount = 10;
      
      await GameStorage.saveGame('game1', state1);
      await GameStorage.saveGame('game2', state2);
      
      const loaded1 = await GameStorage.loadGame('game1');
      const loaded2 = await GameStorage.loadGame('game2');
      
      expect(loaded1.moveCount).toBe(5);
      expect(loaded2.moveCount).toBe(10);
    });

    test('should maintain data integrity through save-load cycle', async () => {
      const originalState = createTestGameState();
      const gameName = 'integrity-test';
      
      await GameStorage.saveGame(gameName, originalState);
      const loadedState = await GameStorage.loadGame(gameName);
      
      expect(loadedState.currentPlayer).toBe(originalState.currentPlayer);
      expect(loadedState.status).toBe(originalState.status);
      expect(loadedState.moveCount).toBe(originalState.moveCount);
      expect(loadedState.lastCaptureMove).toBe(originalState.lastCaptureMove);
      expect(loadedState.pieces.size).toBe(originalState.pieces.size);
    });
  });
});
