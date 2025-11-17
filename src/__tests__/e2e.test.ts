/**
 * End-to-End Integration Tests
 * Tests complete game scenarios, edge cases, and requirement verification
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GameController } from '../application/GameController';
import { GameMode, AIDifficulty, PlayerColor, GameStatus } from '../domain/types';
import { RulesEngine } from '../domain/RulesEngine';
import { GameStateManager } from '../domain/GameState';
import { GameStorage } from '../persistence/GameStorage';

describe('End-to-End Game Scenarios', () => {
  let controller: GameController;

  beforeEach(() => {
    controller = new GameController();
  });

  describe('Complete Game Flow - Human vs Human', () => {
    it('should complete a full game from start to finish', () => {
      // Start new game
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      const initialState = controller.getGameState();
      expect(initialState.status).toBe(GameStatus.IN_PROGRESS);
      expect(initialState.currentPlayer).toBe(PlayerColor.BLACK);
      expect(initialState.pieces.size).toBe(24); // 12 pieces per player

      // Make a valid move for BLACK
      const result1 = controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      expect(result1.success).toBe(true);
      expect(result1.newState.currentPlayer).toBe(PlayerColor.RED);

      // Make a valid move for RED
      const result2 = controller.makeMove({ row: 5, col: 0 }, { row: 4, col: 1 });
      expect(result2.success).toBe(true);
      expect(result2.newState.currentPlayer).toBe(PlayerColor.BLACK);

      // Verify move history
      const state = controller.getGameState();
      expect(state.moveHistory.length).toBe(2);
    });

    it('should reject invalid moves', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: false,
      });

      // Try to move opponent's piece
      const result1 = controller.makeMove({ row: 5, col: 0 }, { row: 4, col: 1 });
      expect(result1.success).toBe(false);
      expect(result1.error).toContain('not your piece');

      // Try to move to invalid position
      const result2 = controller.makeMove({ row: 2, col: 1 }, { row: 2, col: 2 });
      expect(result2.success).toBe(false);
    });
  });

  describe('Edge Case: Multi-Jump Captures', () => {
    it('should handle multi-jump capture sequences', () => {
      // Create a custom board state with multi-jump opportunity
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Clear the board
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      // Set up a multi-jump scenario
      // BLACK piece at (2,1) can jump RED at (3,2) then RED at (5,4)
      const blackPiece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 2, col: 1 },
        isKing: false,
      };
      const redPiece1 = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 3, col: 2 },
        isKing: false,
      };
      const redPiece2 = {
        id: 'r2',
        player: PlayerColor.RED,
        position: { row: 5, col: 4 },
        isKing: false,
      };

      state.pieces.set('b1', blackPiece);
      state.pieces.set('r1', redPiece1);
      state.pieces.set('r2', redPiece2);
      state.board[2][1] = blackPiece;
      state.board[3][2] = redPiece1;
      state.board[5][4] = redPiece2;
      state.currentPlayer = PlayerColor.BLACK;

      const rulesEngine = new RulesEngine();

      // First jump
      const isValid1 = rulesEngine.isValidMove(state, { row: 2, col: 1 }, { row: 4, col: 3 });
      expect(isValid1).toBe(true);

      const captured1 = rulesEngine.getCapturedPieces(state, { row: 2, col: 1 }, { row: 4, col: 3 });
      expect(captured1.length).toBe(1);
      expect(captured1[0].id).toBe('r1');

      // Verify multi-jump is detected
      const validMoves = rulesEngine.getValidMovesForPiece(state, blackPiece);
      expect(validMoves.some(pos => pos.row === 4 && pos.col === 3)).toBe(true);
    });

    it('should enforce forced capture rule', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Clear and set up forced capture scenario
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      const blackPiece1 = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 2, col: 1 },
        isKing: false,
      };
      const blackPiece2 = {
        id: 'b2',
        player: PlayerColor.BLACK,
        position: { row: 2, col: 3 },
        isKing: false,
      };
      const redPiece = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 3, col: 2 },
        isKing: false,
      };

      state.pieces.set('b1', blackPiece1);
      state.pieces.set('b2', blackPiece2);
      state.pieces.set('r1', redPiece);
      state.board[2][1] = blackPiece1;
      state.board[2][3] = blackPiece2;
      state.board[3][2] = redPiece;
      state.currentPlayer = PlayerColor.BLACK;

      const rulesEngine = new RulesEngine();

      // b1 can capture, so b2 cannot make a regular move
      const validMovesB2 = rulesEngine.getValidMovesForPiece(state, blackPiece2);
      expect(validMovesB2.length).toBe(0); // No valid moves because capture is forced

      // b1 should have capture move available
      const validMovesB1 = rulesEngine.getValidMovesForPiece(state, blackPiece1);
      expect(validMovesB1.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Case: King Promotions', () => {
    it('should promote piece to king when reaching opposite end', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Set up a piece one move away from promotion
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      const blackPiece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 6, col: 1 },
        isKing: false,
      };

      state.pieces.set('b1', blackPiece);
      state.board[6][1] = blackPiece;
      state.currentPlayer = PlayerColor.BLACK;

      const rulesEngine = new RulesEngine();

      // Check if promotion should happen
      const shouldPromote = rulesEngine.shouldPromoteToKing(blackPiece, { row: 7, col: 0 });
      expect(shouldPromote).toBe(true);

      // Verify king can move backward
      const kingPiece = { ...blackPiece, isKing: true, position: { row: 7, col: 0 } };
      state.board[7][0] = kingPiece;
      state.board[6][1] = null;
      state.pieces.set('b1', kingPiece);

      const validMoves = rulesEngine.getValidMovesForPiece(state, kingPiece);
      // King should be able to move backward
      expect(validMoves.some(pos => pos.row === 6)).toBe(true);
    });

    it('should not promote piece in middle of board', () => {
      const rulesEngine = new RulesEngine();
      
      const blackPiece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 4, col: 3 },
        isKing: false,
      };

      const shouldPromote = rulesEngine.shouldPromoteToKing(blackPiece, { row: 5, col: 4 });
      expect(shouldPromote).toBe(false);
    });
  });

  describe('Edge Case: Draw Conditions', () => {
    it('should detect draw after 50 moves without capture', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Set up minimal pieces
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      const blackKing = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 0, col: 1 },
        isKing: true,
      };
      const redKing = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 7, col: 6 },
        isKing: true,
      };

      state.pieces.set('b1', blackKing);
      state.pieces.set('r1', redKing);
      state.board[0][1] = blackKing;
      state.board[7][6] = redKing;
      
      // Simulate 50 moves without capture
      state.moveCount = 100; // 50 moves per player
      state.lastCaptureMove = 0;

      const rulesEngine = new RulesEngine();
      const outcome = rulesEngine.detectGameOutcome(state);
      
      expect(outcome).toBe(GameStatus.DRAW);
    });

    it('should not declare draw if captures occurred recently', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      state.moveCount = 100;
      state.lastCaptureMove = 60; // Capture happened 40 moves ago

      const rulesEngine = new RulesEngine();
      
      // Should not be draw yet (need to check if game is still in progress)
      const outcome = rulesEngine.detectGameOutcome(state);
      expect(outcome).not.toBe(GameStatus.DRAW);
    });
  });

  describe('Edge Case: Game Outcome Detection', () => {
    it('should detect win when opponent has no pieces', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Clear board and leave only BLACK pieces
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      const blackPiece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false,
      };

      state.pieces.set('b1', blackPiece);
      state.board[3][2] = blackPiece;
      state.currentPlayer = PlayerColor.RED;

      const rulesEngine = new RulesEngine();
      const outcome = rulesEngine.detectGameOutcome(state);
      
      expect(outcome).toBe(GameStatus.BLACK_WINS);
    });

    it('should detect win when opponent has no valid moves', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Set up a position where RED has pieces but no valid moves
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      // RED piece trapped in corner
      const redPiece = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 0, col: 7 },
        isKing: false,
      };
      
      // BLACK pieces blocking
      const blackPiece1 = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 1, col: 6 },
        isKing: false,
      };

      state.pieces.set('r1', redPiece);
      state.pieces.set('b1', blackPiece1);
      state.board[0][7] = redPiece;
      state.board[1][6] = blackPiece1;
      state.currentPlayer = PlayerColor.RED;

      const rulesEngine = new RulesEngine();
      const allMoves = rulesEngine.getAllValidMoves(state);
      
      // RED should have no valid moves
      expect(allMoves.size).toBe(0);
      
      const outcome = rulesEngine.detectGameOutcome(state);
      expect(outcome).toBe(GameStatus.BLACK_WINS);
    });
  });

  describe('Undo Functionality', () => {
    it('should undo last move correctly', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      const initialState = controller.getGameState();
      const initialPieceCount = initialState.pieces.size;

      // Make a move
      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      
      const afterMoveState = controller.getGameState();
      expect(afterMoveState.moveHistory.length).toBe(1);

      // Undo the move
      const undoSuccess = controller.undoLastMove();
      expect(undoSuccess).toBe(true);

      const afterUndoState = controller.getGameState();
      expect(afterUndoState.moveHistory.length).toBe(0);
      expect(afterUndoState.currentPlayer).toBe(PlayerColor.BLACK);
      expect(afterUndoState.pieces.size).toBe(initialPieceCount);
    });

    it('should not allow undo when disabled', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: false,
      });

      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      
      const undoSuccess = controller.undoLastMove();
      expect(undoSuccess).toBe(false);
    });

    it('should undo both AI and player moves in AI mode', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_AI,
        aiDifficulty: AIDifficulty.EASY,
        playerColor: PlayerColor.BLACK,
        allowUndo: true,
      });

      // Make player move
      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      
      const stateAfterPlayer = controller.getGameState();
      const historyLength = stateAfterPlayer.moveHistory.length;

      // Undo should work
      const undoSuccess = controller.undoLastMove();
      expect(undoSuccess).toBe(true);

      const afterUndo = controller.getGameState();
      expect(afterUndo.moveHistory.length).toBeLessThan(historyLength);
    });
  });

  describe('AI Gameplay', () => {
    it('should make valid AI moves at different difficulty levels', async () => {
      const difficulties = [AIDifficulty.EASY, AIDifficulty.MEDIUM, AIDifficulty.HARD];

      for (const difficulty of difficulties) {
        controller.startNewGame({
          mode: GameMode.HUMAN_VS_AI,
          aiDifficulty: difficulty,
          playerColor: PlayerColor.RED,
          allowUndo: false,
        });

        const stateBefore = controller.getGameState();
        expect(stateBefore.currentPlayer).toBe(PlayerColor.BLACK); // AI goes first

        // Request AI move
        await controller.requestAIMove();

        const stateAfter = controller.getGameState();
        expect(stateAfter.moveHistory.length).toBe(1);
        expect(stateAfter.currentPlayer).toBe(PlayerColor.RED);
      }
    });

    it('should complete AI move within time limit', async () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_AI,
        aiDifficulty: AIDifficulty.MEDIUM,
        playerColor: PlayerColor.RED,
        allowUndo: false,
      });

      const startTime = Date.now();
      await controller.requestAIMove();
      const endTime = Date.now();

      const duration = endTime - startTime;
      expect(duration).toBeLessThan(3000); // Should complete within 3 seconds
    });
  });

  describe('Save and Load Functionality', () => {
    it('should save and load game state correctly', async () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      // Make some moves
      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      controller.makeMove({ row: 5, col: 0 }, { row: 4, col: 1 });

      const stateBeforeSave = controller.getGameState();

      // Save game using GameStorage
      await GameStorage.saveGame('test-game', stateBeforeSave);

      // Start new game
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: false,
      });

      // Load saved game using GameStorage
      const loadedState = await GameStorage.loadGame('test-game');
      controller.loadGameState(loadedState);

      const stateAfterLoad = controller.getGameState();
      
      expect(stateAfterLoad.moveHistory.length).toBe(stateBeforeSave.moveHistory.length);
      expect(stateAfterLoad.currentPlayer).toBe(stateBeforeSave.currentPlayer);
      expect(stateAfterLoad.pieces.size).toBe(stateBeforeSave.pieces.size);
      
      // Cleanup
      GameStorage.deleteSavedGame('test-game');
    });
  });

  describe('Requirements Verification', () => {
    it('Req 1.1-1.4: Game initialization with opponent selection', () => {
      // Human vs Human
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });
      let state = controller.getGameState();
      expect(state.status).toBe(GameStatus.IN_PROGRESS);
      expect(state.currentPlayer).toBe(PlayerColor.BLACK);

      // Human vs AI
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_AI,
        aiDifficulty: AIDifficulty.MEDIUM,
        playerColor: PlayerColor.RED,
        allowUndo: false,
      });
      state = controller.getGameState();
      expect(state.status).toBe(GameStatus.IN_PROGRESS);
    });

    it('Req 2.1-2.5: Board display and state updates', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      const state = controller.getGameState();
      
      // Board should be 8x8
      expect(state.board.length).toBe(8);
      expect(state.board[0].length).toBe(8);
      
      // Should have 24 pieces initially
      expect(state.pieces.size).toBe(24);
      
      // Move should update state
      const result = controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      expect(result.success).toBe(true);
      expect(result.newState.moveHistory.length).toBe(1);
    });

    it('Req 3.1-3.5: Move execution and validation', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      // Valid move should succeed
      const validResult = controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      expect(validResult.success).toBe(true);

      // Invalid move should fail with error
      const invalidResult = controller.makeMove({ row: 2, col: 3 }, { row: 2, col: 4 });
      expect(invalidResult.success).toBe(false);
      expect(invalidResult.error).toBeDefined();
    });

    it('Req 4.1-4.5: Rules enforcement', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      const state = controller.getGameState();
      const rulesEngine = new RulesEngine();

      // Should enforce turn order
      const redPiece = Array.from(state.pieces.values()).find(p => p.player === PlayerColor.RED);
      if (redPiece) {
        const isValid = rulesEngine.isValidMove(state, redPiece.position, { row: 4, col: 1 });
        expect(isValid).toBe(false); // Not RED's turn
      }
    });

    it('Req 5.1-5.4: Move history tracking', () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      controller.makeMove({ row: 5, col: 0 }, { row: 4, col: 1 });

      const state = controller.getGameState();
      
      expect(state.moveHistory.length).toBe(2);
      expect(state.moveHistory[0].from).toEqual({ row: 2, col: 1 });
      expect(state.moveHistory[0].to).toEqual({ row: 3, col: 0 });
      expect(state.moveHistory[0].timestamp).toBeDefined();
    });

    it('Req 6.1-6.5: Game outcome detection', () => {
      const gameStateManager = new GameStateManager();
      const state = gameStateManager.getState();
      
      // Set up winning condition
      state.board = Array(8).fill(null).map(() => Array(8).fill(null));
      state.pieces.clear();

      const blackPiece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false,
      };

      state.pieces.set('b1', blackPiece);
      state.board[3][2] = blackPiece;
      state.currentPlayer = PlayerColor.RED;

      const rulesEngine = new RulesEngine();
      const outcome = rulesEngine.detectGameOutcome(state);
      
      expect(outcome).toBe(GameStatus.BLACK_WINS);
    });

    it('Req 7.1-7.5: AI strategic gameplay', async () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_AI,
        aiDifficulty: AIDifficulty.MEDIUM,
        playerColor: PlayerColor.RED,
        allowUndo: false,
      });

      const startTime = Date.now();
      await controller.requestAIMove();
      const endTime = Date.now();

      const state = controller.getGameState();
      
      // AI should make a move
      expect(state.moveHistory.length).toBe(1);
      
      // Should complete within 3 seconds
      expect(endTime - startTime).toBeLessThan(3000);
      
      // Move should be valid
      expect(state.currentPlayer).toBe(PlayerColor.RED);
    });

    it('Req 8.1-8.5: Save and load functionality', async () => {
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });

      const stateBefore = controller.getGameState();

      // Save using GameStorage
      await GameStorage.saveGame('req-test', stateBefore);
      
      // Load using GameStorage
      const loadedState = await GameStorage.loadGame('req-test');
      controller.loadGameState(loadedState);
      
      const state = controller.getGameState();
      expect(state.moveHistory.length).toBe(1);
      
      // Cleanup
      GameStorage.deleteSavedGame('req-test');
    });

    it('Req 9.1-9.5: Undo functionality', () => {
      // With undo enabled
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: true,
      });

      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      const undoSuccess = controller.undoLastMove();
      expect(undoSuccess).toBe(true);

      // With undo disabled
      controller.startNewGame({
        mode: GameMode.HUMAN_VS_HUMAN,
        allowUndo: false,
      });

      controller.makeMove({ row: 2, col: 1 }, { row: 3, col: 0 });
      const undoFail = controller.undoLastMove();
      expect(undoFail).toBe(false);
    });
  });
});
