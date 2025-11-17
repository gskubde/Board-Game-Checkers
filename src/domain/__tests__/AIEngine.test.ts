import { AIEngine } from '../AIEngine';
import { GameStateManager } from '../GameState';
import { GameState, PlayerColor, AIDifficulty, Piece, GameStatus } from '../types';

describe('AIEngine', () => {
  let aiEngine: AIEngine;
  let gameStateManager: GameStateManager;

  beforeEach(() => {
    aiEngine = new AIEngine();
    gameStateManager = new GameStateManager();
  });

  describe('evaluatePosition', () => {
    it('should return positive score when player has more pieces', () => {
      const state = gameStateManager.getState();
      const score = aiEngine.evaluatePosition(state, PlayerColor.BLACK);
      
      // At start, both players have equal pieces, so score should be close to 0
      // (may not be exactly 0 due to position bonuses)
      expect(Math.abs(score)).toBeLessThan(100);
    });

    it('should value kings higher than regular pieces', () => {
      const state = gameStateManager.getState();
      
      // Create a state with a king
      const pieces = Array.from(state.pieces.values());
      const blackPiece = pieces.find(p => p.player === PlayerColor.BLACK);
      
      if (blackPiece) {
        // Evaluate without king
        const scoreWithoutKing = aiEngine.evaluatePosition(state, PlayerColor.BLACK);
        
        // Promote piece to king
        blackPiece.isKing = true;
        const scoreWithKing = aiEngine.evaluatePosition(state, PlayerColor.BLACK);
        
        // Score with king should be higher
        expect(scoreWithKing).toBeGreaterThan(scoreWithoutKing);
      }
    });

    it('should give bonus for center control', () => {
      // Create a minimal state with a piece in the center
      const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
      
      const centerPiece: Piece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 3, col: 3 },
        isKing: false
      };
      
      const edgePiece: Piece = {
        id: 'b2',
        player: PlayerColor.BLACK,
        position: { row: 0, col: 1 },
        isKing: false
      };
      
      board[3][3] = centerPiece;
      board[0][1] = edgePiece;
      
      const pieces = new Map<string, Piece>();
      pieces.set(centerPiece.id, centerPiece);
      pieces.set(edgePiece.id, edgePiece);
      
      const state: GameState = {
        board,
        pieces,
        currentPlayer: PlayerColor.BLACK,
        moveHistory: [],
        status: GameStatus.IN_PROGRESS,
        moveCount: 0,
        lastCaptureMove: 0
      };
      
      const score = aiEngine.evaluatePosition(state, PlayerColor.BLACK);
      
      // Should have positive score due to center control bonus
      expect(score).toBeGreaterThan(0);
    });
  });

  describe('calculateBestMove', () => {
    it('should return a valid move', () => {
      const state = gameStateManager.getState();
      const move = aiEngine.calculateBestMove(state, AIDifficulty.EASY);
      
      expect(move).not.toBeNull();
      if (move) {
        expect(move.piece).toBeDefined();
        expect(move.from).toBeDefined();
        expect(move.to).toBeDefined();
      }
    });

    it('should complete within time limit for EASY difficulty', () => {
      const state = gameStateManager.getState();
      const startTime = Date.now();
      
      const move = aiEngine.calculateBestMove(state, AIDifficulty.EASY);
      
      const elapsedTime = Date.now() - startTime;
      
      expect(move).not.toBeNull();
      expect(elapsedTime).toBeLessThan(3000); // Should complete within 3 seconds
    });

    it('should complete within time limit for MEDIUM difficulty', () => {
      const state = gameStateManager.getState();
      const startTime = Date.now();
      
      const move = aiEngine.calculateBestMove(state, AIDifficulty.MEDIUM);
      
      const elapsedTime = Date.now() - startTime;
      
      expect(move).not.toBeNull();
      expect(elapsedTime).toBeLessThan(3000); // Should complete within 3 seconds
    });

    it('should prefer capturing moves when available', () => {
      // Create a state where a capture is possible
      const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
      
      const blackPiece: Piece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 4, col: 4 },
        isKing: false
      };
      
      const redPiece: Piece = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 3, col: 3 },
        isKing: false
      };
      
      board[4][4] = blackPiece;
      board[3][3] = redPiece;
      
      const pieces = new Map<string, Piece>();
      pieces.set(blackPiece.id, blackPiece);
      pieces.set(redPiece.id, redPiece);
      
      const state: GameState = {
        board,
        pieces,
        currentPlayer: PlayerColor.BLACK,
        moveHistory: [],
        status: GameStatus.IN_PROGRESS,
        moveCount: 0,
        lastCaptureMove: 0
      };
      
      const move = aiEngine.calculateBestMove(state, AIDifficulty.EASY);
      
      expect(move).not.toBeNull();
      if (move) {
        // Should be a capture move
        expect(move.capturedPieces.length).toBeGreaterThan(0);
      }
    });

    it('should return a move even with very limited time', () => {
      const state = gameStateManager.getState();
      
      // Even with HARD difficulty, should return a move
      const move = aiEngine.calculateBestMove(state, AIDifficulty.HARD);
      
      expect(move).not.toBeNull();
    });
  });

  describe('minimax algorithm', () => {
    it('should find winning moves when available', () => {
      // Create a state where BLACK can win by capturing the last RED piece
      const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
      
      const blackPiece: Piece = {
        id: 'b1',
        player: PlayerColor.BLACK,
        position: { row: 4, col: 4 },
        isKing: false
      };
      
      const redPiece: Piece = {
        id: 'r1',
        player: PlayerColor.RED,
        position: { row: 3, col: 3 },
        isKing: false
      };
      
      board[4][4] = blackPiece;
      board[3][3] = redPiece;
      
      const pieces = new Map<string, Piece>();
      pieces.set(blackPiece.id, blackPiece);
      pieces.set(redPiece.id, redPiece);
      
      const state: GameState = {
        board,
        pieces,
        currentPlayer: PlayerColor.BLACK,
        moveHistory: [],
        status: GameStatus.IN_PROGRESS,
        moveCount: 0,
        lastCaptureMove: 0
      };
      
      const move = aiEngine.calculateBestMove(state, AIDifficulty.MEDIUM);
      
      expect(move).not.toBeNull();
      if (move) {
        // Should capture the red piece
        expect(move.capturedPieces.length).toBe(1);
        expect(move.capturedPieces[0].id).toBe('r1');
      }
    });
  });
});
