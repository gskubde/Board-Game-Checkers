import { RulesEngine } from '../RulesEngine';
import { GameStateManager } from '../GameState';
import { GameState, PlayerColor, Piece, Position, GameStatus } from '../types';

describe('RulesEngine', () => {
  let rulesEngine: RulesEngine;
  let gameStateManager: GameStateManager;
  let initialState: GameState;

  beforeEach(() => {
    rulesEngine = new RulesEngine();
    gameStateManager = new GameStateManager();
    initialState = gameStateManager.getState();
  });

  describe('Basic Move Validation', () => {
    test('should validate diagonal forward move for BLACK piece', () => {
      // BLACK piece at (5, 0) can move to (4, 1)
      const from: Position = { row: 5, col: 0 };
      const to: Position = { row: 4, col: 1 };
      
      expect(rulesEngine.isValidMove(initialState, from, to)).toBe(true);
    });

    test('should reject backward move for non-king BLACK piece', () => {
      // BLACK piece at (5, 0) cannot move backward to (6, 1)
      const from: Position = { row: 5, col: 0 };
      const to: Position = { row: 6, col: 1 };
      
      expect(rulesEngine.isValidMove(initialState, from, to)).toBe(false);
    });

    test('should reject non-diagonal move', () => {
      const from: Position = { row: 5, col: 0 };
      const to: Position = { row: 4, col: 0 };
      
      expect(rulesEngine.isValidMove(initialState, from, to)).toBe(false);
    });

    test('should reject move to occupied square', () => {
      // Try to move to a square occupied by another piece
      const from: Position = { row: 5, col: 0 };
      const to: Position = { row: 5, col: 2 };
      
      expect(rulesEngine.isValidMove(initialState, from, to)).toBe(false);
    });

    test('should reject move out of bounds', () => {
      const from: Position = { row: 0, col: 1 };
      const to: Position = { row: -1, col: 0 };
      
      expect(rulesEngine.isValidMove(initialState, from, to)).toBe(false);
    });

    test('should allow backward move for king piece', () => {
      // Create a custom state with a king
      const customState = { ...initialState };
      const kingPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: true
      };
      
      customState.board[3][2] = kingPiece;
      customState.pieces.set('b0', kingPiece);
      
      const from: Position = { row: 3, col: 2 };
      const to: Position = { row: 4, col: 3 };
      
      expect(rulesEngine.isValidMove(customState, from, to)).toBe(true);
    });
  });

  describe('Capture Detection', () => {
    test('should detect valid capture move', () => {
      // Create a state where BLACK can capture RED
      const customState = { ...initialState };
      
      // Place BLACK piece at (3, 2)
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false
      };
      
      // Place RED piece at (2, 3)
      const redPiece: Piece = {
        id: 'r0',
        player: PlayerColor.RED,
        position: { row: 2, col: 3 },
        isKing: false
      };
      
      customState.board[3][2] = blackPiece;
      customState.board[2][3] = redPiece;
      customState.board[1][4] = null; // Destination is empty
      customState.pieces.set('b0', blackPiece);
      customState.pieces.set('r0', redPiece);
      
      const from: Position = { row: 3, col: 2 };
      const to: Position = { row: 1, col: 4 };
      
      expect(rulesEngine.isCaptureMove(customState, from, to)).toBe(true);
    });

    test('should return captured pieces', () => {
      // Create a state where BLACK can capture RED
      const customState = { ...initialState };
      
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false
      };
      
      const redPiece: Piece = {
        id: 'r0',
        player: PlayerColor.RED,
        position: { row: 2, col: 3 },
        isKing: false
      };
      
      customState.board[3][2] = blackPiece;
      customState.board[2][3] = redPiece;
      customState.board[1][4] = null;
      customState.pieces.set('b0', blackPiece);
      customState.pieces.set('r0', redPiece);
      
      const from: Position = { row: 3, col: 2 };
      const to: Position = { row: 1, col: 4 };
      
      const captured = rulesEngine.getCapturedPieces(customState, from, to);
      expect(captured).toHaveLength(1);
      expect(captured[0].id).toBe('r0');
    });

    test('should reject capture of own piece', () => {
      // Create a state where BLACK tries to jump over another BLACK piece
      const customState = { ...initialState };
      
      const blackPiece1: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false
      };
      
      const blackPiece2: Piece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 2, col: 3 },
        isKing: false
      };
      
      customState.board[3][2] = blackPiece1;
      customState.board[2][3] = blackPiece2;
      customState.board[1][4] = null;
      customState.pieces.set('b0', blackPiece1);
      customState.pieces.set('b1', blackPiece2);
      
      const from: Position = { row: 3, col: 2 };
      const to: Position = { row: 1, col: 4 };
      
      expect(rulesEngine.isCaptureMove(customState, from, to)).toBe(false);
    });
  });

  describe('Valid Move Generation', () => {
    test('should generate valid moves for a piece', () => {
      // BLACK piece at (5, 0) should have moves to (4, 1)
      const piece = initialState.board[5][0];
      expect(piece).not.toBeNull();
      
      if (piece) {
        const validMoves = rulesEngine.getValidMovesForPiece(initialState, piece);
        expect(validMoves.length).toBeGreaterThan(0);
        expect(validMoves).toContainEqual({ row: 4, col: 1 });
      }
    });

    test('should return only capture moves when captures are available', () => {
      // Create a state where BLACK has both regular moves and captures
      const customState = { ...initialState };
      
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false
      };
      
      const redPiece: Piece = {
        id: 'r0',
        player: PlayerColor.RED,
        position: { row: 2, col: 3 },
        isKing: false
      };
      
      customState.board[3][2] = blackPiece;
      customState.board[2][3] = redPiece;
      customState.board[1][4] = null;
      customState.pieces.set('b0', blackPiece);
      customState.pieces.set('r0', redPiece);
      customState.currentPlayer = PlayerColor.BLACK;
      
      const validMoves = rulesEngine.getValidMovesForPiece(customState, blackPiece);
      
      // Should only return capture moves
      expect(validMoves).toContainEqual({ row: 1, col: 4 });
      expect(validMoves.every(move => 
        Math.abs(move.row - blackPiece.position.row) === 2
      )).toBe(true);
    });

    test('should get all valid moves for current player', () => {
      const allMoves = rulesEngine.getAllValidMoves(initialState);
      
      // BLACK starts, so should have moves
      expect(allMoves.size).toBeGreaterThan(0);
    });
  });

  describe('King Promotion', () => {
    test('should promote RED piece reaching row 7', () => {
      const redPiece: Piece = {
        id: 'r0',
        player: PlayerColor.RED,
        position: { row: 6, col: 1 },
        isKing: false
      };
      
      const targetPosition: Position = { row: 7, col: 2 };
      
      expect(rulesEngine.shouldPromoteToKing(redPiece, targetPosition)).toBe(true);
    });

    test('should promote BLACK piece reaching row 0', () => {
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 1, col: 2 },
        isKing: false
      };
      
      const targetPosition: Position = { row: 0, col: 1 };
      
      expect(rulesEngine.shouldPromoteToKing(blackPiece, targetPosition)).toBe(true);
    });

    test('should not promote piece not at opposite end', () => {
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 2 },
        isKing: false
      };
      
      const targetPosition: Position = { row: 2, col: 3 };
      
      expect(rulesEngine.shouldPromoteToKing(blackPiece, targetPosition)).toBe(false);
    });

    test('should not promote already kinged piece', () => {
      const kingPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 1, col: 2 },
        isKing: true
      };
      
      const targetPosition: Position = { row: 0, col: 1 };
      
      expect(rulesEngine.shouldPromoteToKing(kingPiece, targetPosition)).toBe(false);
    });
  });

  describe('Game Outcome Detection', () => {
    test('should detect BLACK wins when RED has no pieces', () => {
      const customState = { ...initialState };
      
      // Remove all RED pieces
      customState.pieces.forEach((piece, id) => {
        if (piece.player === PlayerColor.RED) {
          customState.pieces.delete(id);
          customState.board[piece.position.row][piece.position.col] = null;
        }
      });
      
      const outcome = rulesEngine.detectGameOutcome(customState);
      expect(outcome).toBe(GameStatus.BLACK_WINS);
    });

    test('should detect RED wins when BLACK has no pieces', () => {
      const customState = { ...initialState };
      
      // Remove all BLACK pieces
      customState.pieces.forEach((piece, id) => {
        if (piece.player === PlayerColor.BLACK) {
          customState.pieces.delete(id);
          customState.board[piece.position.row][piece.position.col] = null;
        }
      });
      
      const outcome = rulesEngine.detectGameOutcome(customState);
      expect(outcome).toBe(GameStatus.RED_WINS);
    });

    test('should detect draw after 50 moves without capture', () => {
      const customState = { ...initialState };
      customState.moveCount = 60;
      customState.lastCaptureMove = 10;
      
      const outcome = rulesEngine.detectGameOutcome(customState);
      expect(outcome).toBe(GameStatus.DRAW);
    });

    test('should detect loss when player has no valid moves', () => {
      const customState = { ...initialState };
      
      // Create a state where BLACK has pieces but no valid moves
      // Clear the board
      customState.board = Array(8).fill(null).map(() => Array(8).fill(null));
      customState.pieces.clear();
      
      // Add a BLACK piece surrounded by RED pieces
      const blackPiece: Piece = {
        id: 'b0',
        player: PlayerColor.BLACK,
        position: { row: 0, col: 1 },
        isKing: false
      };
      
      customState.board[0][1] = blackPiece;
      customState.pieces.set('b0', blackPiece);
      customState.currentPlayer = PlayerColor.BLACK;
      
      const outcome = rulesEngine.detectGameOutcome(customState);
      expect(outcome).toBe(GameStatus.RED_WINS);
    });

    test('should return IN_PROGRESS when game is ongoing', () => {
      const outcome = rulesEngine.detectGameOutcome(initialState);
      expect(outcome).toBe(GameStatus.IN_PROGRESS);
    });
  });
});
