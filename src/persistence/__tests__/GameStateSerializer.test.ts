import { GameStateSerializer } from '../GameStateSerializer';
import { GameState, PlayerColor, GameStatus, Piece, Move } from '../../domain/types';

describe('GameStateSerializer', () => {
  // Helper function to create a test game state
  const createTestGameState = (): GameState => {
    const pieces = new Map<string, Piece>();
    
    const piece1: Piece = {
      id: 'r0',
      player: PlayerColor.RED,
      position: { row: 0, col: 1 },
      isKing: false
    };
    
    const piece2: Piece = {
      id: 'b0',
      player: PlayerColor.BLACK,
      position: { row: 7, col: 0 },
      isKing: true
    };
    
    pieces.set(piece1.id, piece1);
    pieces.set(piece2.id, piece2);
    
    const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    board[0][1] = piece1;
    board[7][0] = piece2;
    
    const move: Move = {
      piece: piece1,
      from: { row: 1, col: 0 },
      to: { row: 0, col: 1 },
      capturedPieces: [],
      timestamp: Date.now(),
      isKingPromotion: false
    };
    
    return {
      board,
      pieces,
      currentPlayer: PlayerColor.BLACK,
      moveHistory: [move],
      status: GameStatus.IN_PROGRESS,
      moveCount: 1,
      lastCaptureMove: 0
    };
  };

  describe('serialize', () => {
    test('should serialize a game state to JSON string', () => {
      const state = createTestGameState();
      const serialized = GameStateSerializer.serialize(state);
      
      expect(serialized).toBeDefined();
      expect(typeof serialized).toBe('string');
      expect(() => JSON.parse(serialized)).not.toThrow();
    });

    test('should serialize Map to array of entries', () => {
      const state = createTestGameState();
      const serialized = GameStateSerializer.serialize(state);
      const parsed = JSON.parse(serialized);
      
      expect(Array.isArray(parsed.pieces)).toBe(true);
      expect(parsed.pieces.length).toBe(2);
    });

    test('should preserve all game state fields', () => {
      const state = createTestGameState();
      const serialized = GameStateSerializer.serialize(state);
      const parsed = JSON.parse(serialized);
      
      expect(parsed.currentPlayer).toBe(PlayerColor.BLACK);
      expect(parsed.status).toBe(GameStatus.IN_PROGRESS);
      expect(parsed.moveCount).toBe(1);
      expect(parsed.lastCaptureMove).toBe(0);
      expect(Array.isArray(parsed.board)).toBe(true);
      expect(Array.isArray(parsed.moveHistory)).toBe(true);
    });
  });

  describe('deserialize', () => {
    test('should deserialize JSON string to game state', () => {
      const originalState = createTestGameState();
      const serialized = GameStateSerializer.serialize(originalState);
      const deserialized = GameStateSerializer.deserialize(serialized);
      
      expect(deserialized).toBeDefined();
      expect(deserialized.currentPlayer).toBe(originalState.currentPlayer);
      expect(deserialized.status).toBe(originalState.status);
      expect(deserialized.moveCount).toBe(originalState.moveCount);
    });

    test('should convert pieces array back to Map', () => {
      const originalState = createTestGameState();
      const serialized = GameStateSerializer.serialize(originalState);
      const deserialized = GameStateSerializer.deserialize(serialized);
      
      expect(deserialized.pieces instanceof Map).toBe(true);
      expect(deserialized.pieces.size).toBe(2);
      expect(deserialized.pieces.has('r0')).toBe(true);
      expect(deserialized.pieces.has('b0')).toBe(true);
    });

    test('should preserve board structure', () => {
      const originalState = createTestGameState();
      const serialized = GameStateSerializer.serialize(originalState);
      const deserialized = GameStateSerializer.deserialize(serialized);
      
      expect(deserialized.board.length).toBe(8);
      expect(deserialized.board[0].length).toBe(8);
      expect(deserialized.board[0][1]).toBeDefined();
      expect(deserialized.board[0][1]?.id).toBe('r0');
    });

    test('should preserve move history', () => {
      const originalState = createTestGameState();
      const serialized = GameStateSerializer.serialize(originalState);
      const deserialized = GameStateSerializer.deserialize(serialized);
      
      expect(deserialized.moveHistory.length).toBe(1);
      expect(deserialized.moveHistory[0].piece.id).toBe('r0');
    });

    test('should throw error for invalid JSON', () => {
      expect(() => {
        GameStateSerializer.deserialize('invalid json');
      }).toThrow();
    });

    test('should throw error for missing required fields', () => {
      const invalidData = JSON.stringify({
        board: [],
        pieces: []
        // Missing other required fields
      });
      
      expect(() => {
        GameStateSerializer.deserialize(invalidData);
      }).toThrow();
    });

    test('should throw error for invalid board structure', () => {
      const invalidData = JSON.stringify({
        board: [[]], // Invalid board size
        pieces: [],
        currentPlayer: PlayerColor.BLACK,
        moveHistory: [],
        status: GameStatus.IN_PROGRESS,
        moveCount: 0,
        lastCaptureMove: 0
      });
      
      expect(() => {
        GameStateSerializer.deserialize(invalidData);
      }).toThrow();
    });

    test('should throw error for invalid player color', () => {
      const state = createTestGameState();
      const serialized = GameStateSerializer.serialize(state);
      const parsed = JSON.parse(serialized);
      parsed.currentPlayer = 'INVALID_COLOR';
      
      expect(() => {
        GameStateSerializer.deserialize(JSON.stringify(parsed));
      }).toThrow();
    });

    test('should throw error for invalid game status', () => {
      const state = createTestGameState();
      const serialized = GameStateSerializer.serialize(state);
      const parsed = JSON.parse(serialized);
      parsed.status = 'INVALID_STATUS';
      
      expect(() => {
        GameStateSerializer.deserialize(JSON.stringify(parsed));
      }).toThrow();
    });
  });

  describe('round-trip serialization', () => {
    test('should maintain data integrity through serialize-deserialize cycle', () => {
      const originalState = createTestGameState();
      const serialized = GameStateSerializer.serialize(originalState);
      const deserialized = GameStateSerializer.deserialize(serialized);
      
      // Verify all fields match
      expect(deserialized.currentPlayer).toBe(originalState.currentPlayer);
      expect(deserialized.status).toBe(originalState.status);
      expect(deserialized.moveCount).toBe(originalState.moveCount);
      expect(deserialized.lastCaptureMove).toBe(originalState.lastCaptureMove);
      expect(deserialized.pieces.size).toBe(originalState.pieces.size);
      expect(deserialized.moveHistory.length).toBe(originalState.moveHistory.length);
    });
  });
});
