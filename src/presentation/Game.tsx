import React, { useState, useEffect } from 'react';
import { GameController } from '../application/GameController';
import { GameConfig, GameState, Position, Piece, GameMode, GameStatus, UserFeedback, PlayerColor } from '../domain/types';
import { RulesEngine } from '../domain/RulesEngine';
import { GameStorage } from '../persistence/GameStorage';
import Board from './Board';
import GameInfo from './GameInfo';
import MoveHistory from './MoveHistory';
import GameControls from './GameControls';
import Toast from './Toast';

/**
 * Main Game component - Integrates all UI components and manages game flow
 * Requirements: 1.1, 2.1, 4.5
 */
const Game: React.FC = () => {
  // Game controller instance (singleton)
  const [gameController] = useState(() => new GameController());
  const [rulesEngine] = useState(() => new RulesEngine());
  
  // Game state
  const [gameState, setGameState] = useState<GameState>(() => gameController.getGameState());
  const [config, setConfig] = useState<GameConfig>(() => gameController.getConfig());
  
  // UI state
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [feedback, setFeedback] = useState<UserFeedback | null>(null);
  const [savedGames, setSavedGames] = useState<string[]>([]);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [invalidMoveShake, setInvalidMoveShake] = useState(false);

  /**
   * Subscribe to game state changes
   * Requirement: 2.1 - Handle state updates and re-rendering
   */
  useEffect(() => {
    const unsubscribe = gameController.subscribe((newState: GameState) => {
      setGameState(newState);
      
      // Clear selection when state changes
      setSelectedPiece(null);
      setValidMoves([]);
    });

    return unsubscribe;
  }, [gameController]);

  /**
   * Load saved games list on mount
   */
  useEffect(() => {
    loadSavedGamesList();
  }, []);

  /**
   * Check if AI should move after state changes
   */
  useEffect(() => {
    if (
      config.mode === GameMode.HUMAN_VS_AI &&
      gameState.status === GameStatus.IN_PROGRESS &&
      !isAIThinking
    ) {
      const humanPlayer = config.playerColor;
      
      // If it's AI's turn, trigger AI move
      if (gameState.currentPlayer !== humanPlayer) {
        handleAIMove();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.currentPlayer, gameState.status, config, isAIThinking]);

  /**
   * Load the list of saved games
   */
  const loadSavedGamesList = () => {
    const games = GameStorage.getSavedGames();
    setSavedGames(games.map(g => g.name));
  };

  /**
   * Handle new game
   * Requirement: 1.1 - Start new game
   */
  const handleNewGame = (newConfig: GameConfig) => {
    try {
      gameController.startNewGame(newConfig);
      setConfig(newConfig);
      setSelectedPiece(null);
      setValidMoves([]);
      setFeedback(null);
      
      showFeedback({
        type: 'success',
        message: 'New game started!',
        duration: 2000
      });
    } catch (error) {
      showFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to start new game'
      });
    }
  };

  /**
   * Handle piece selection
   */
  const handlePieceSelect = (piece: Piece) => {
    // Only allow selecting pieces of the current player
    if (piece.player !== gameState.currentPlayer) {
      return;
    }

    // Don't allow selection during AI's turn
    if (config.mode === GameMode.HUMAN_VS_AI && gameState.currentPlayer !== config.playerColor) {
      return;
    }

    setSelectedPiece(piece);
    
    // Get valid moves for this piece
    const moves = rulesEngine.getValidMovesForPiece(gameState, piece);
    setValidMoves(moves);
  };

  /**
   * Handle square click (move destination)
   */
  const handleSquareClick = (position: Position) => {
    if (!selectedPiece) {
      return;
    }

    // Attempt to make the move
    const result = gameController.makeMove(selectedPiece.position, position);

    if (result.success) {
      setSelectedPiece(null);
      setValidMoves([]);
      
      // Check if game ended
      if (result.newState.status !== GameStatus.IN_PROGRESS) {
        showGameEndFeedback(result.newState.status);
      }
    } else {
      // Show error feedback with visual shake animation
      // Requirement: 4.5 - Display move validation errors
      // Requirement: 3.3 - Add visual feedback for invalid moves
      setInvalidMoveShake(true);
      setTimeout(() => setInvalidMoveShake(false), 300);
      
      showFeedback({
        type: 'error',
        message: result.error || 'Invalid move',
        duration: 3000
      });
    }
  };

  /**
   * Handle AI move
   */
  const handleAIMove = async () => {
    setIsAIThinking(true);
    
    try {
      await gameController.requestAIMove();
      
      // Check if game ended after AI move
      const currentState = gameController.getGameState();
      if (currentState.status !== GameStatus.IN_PROGRESS) {
        showGameEndFeedback(currentState.status);
      }
    } catch (error) {
      showFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'AI move failed'
      });
    } finally {
      setIsAIThinking(false);
    }
  };

  /**
   * Handle undo
   */
  const handleUndo = () => {
    const success = gameController.undoLastMove();
    
    if (success) {
      setSelectedPiece(null);
      setValidMoves([]);
      showFeedback({
        type: 'success',
        message: 'Move undone',
        duration: 2000
      });
    } else {
      showFeedback({
        type: 'error',
        message: 'Cannot undo',
        duration: 2000
      });
    }
  };

  /**
   * Handle save game
   */
  const handleSave = async (gameName: string) => {
    try {
      await GameStorage.saveGame(gameName, gameState);
      loadSavedGamesList();
      showFeedback({
        type: 'success',
        message: `Game saved as "${gameName}"`,
        duration: 2000
      });
    } catch (error) {
      showFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save game'
      });
    }
  };

  /**
   * Handle load game
   * Requirement: 8.3 - Load game with proper state restoration
   */
  const handleLoad = async (gameName: string) => {
    try {
      // Load the game state from storage
      const loadedState = await GameStorage.loadGame(gameName);
      
      // Load the game state into the controller
      gameController.loadGameState(loadedState);
      
      // Clear UI state
      setSelectedPiece(null);
      setValidMoves([]);
      
      showFeedback({
        type: 'success',
        message: `Game "${gameName}" loaded successfully`,
        duration: 2000
      });
    } catch (error) {
      showFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to load game'
      });
    }
  };

  /**
   * Show feedback message
   * Requirement: 4.5 - Implement error message display
   */
  const showFeedback = (feedback: UserFeedback) => {
    setFeedback(feedback);
    
    if (feedback.duration) {
      setTimeout(() => {
        setFeedback(null);
      }, feedback.duration);
    }
  };

  /**
   * Show game end feedback
   */
  const showGameEndFeedback = (status: GameStatus) => {
    let message = '';
    let type: UserFeedback['type'] = 'info';
    
    switch (status) {
      case GameStatus.RED_WINS:
        message = '🎉 Red wins!';
        type = 'success';
        break;
      case GameStatus.BLACK_WINS:
        message = '🎉 Black wins!';
        type = 'success';
        break;
      case GameStatus.DRAW:
        message = 'Game ended in a draw';
        type = 'info';
        break;
    }
    
    if (message) {
      showFeedback({ type, message });
    }
  };

  /**
   * Close feedback toast
   */
  const closeFeedback = () => {
    setFeedback(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 p-4 sm:p-6 lg:p-8">
      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-board" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg"
      >
        Skip to game board
      </a>
      
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-800 to-orange-700 mb-2 drop-shadow-sm">
            Checkers Game
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            {config.mode === GameMode.HUMAN_VS_AI ? 'Human vs AI' : 'Human vs Human'}
          </p>
        </div>

        {/* Toast Notification - Requirement: 3.3, 4.5 */}
        {feedback && (
          <Toast feedback={feedback} onClose={closeFeedback} />
        )}

        {/* AI Thinking Indicator - Requirement: Show loading states for AI moves */}
        {isAIThinking && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 border-2 border-purple-700 text-white shadow-lg animate-fade-in">
            <div className="flex items-center justify-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <p className="font-semibold text-sm sm:text-base">
                🤔 AI is thinking...
              </p>
            </div>
          </div>
        )}

        {/* Main Game Layout - Responsive grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          {/* Left Column - Game Info and Controls */}
          <div className="space-y-4 sm:space-y-6 order-1 xl:order-1">
            <GameInfo gameState={gameState} />
            <GameControls
              canUndo={gameController.canUndo()}
              onNewGame={handleNewGame}
              onUndo={handleUndo}
              onSave={handleSave}
              onLoad={handleLoad}
              savedGames={savedGames}
            />
          </div>

          {/* Center Column - Board (appears first on mobile) */}
          <div id="main-board" className="flex items-center justify-center order-2 xl:order-2">
            <div className={`scale-75 sm:scale-90 lg:scale-100 origin-center ${invalidMoveShake ? 'animate-shake' : ''}`}>
              <Board
                gameState={gameState}
                validMoves={validMoves}
                selectedPiece={selectedPiece}
                onSquareClick={handleSquareClick}
                onPieceSelect={handlePieceSelect}
              />
            </div>
          </div>

          {/* Right Column - Move History */}
          <div className="order-3 xl:order-3">
            <MoveHistory moves={gameState.moveHistory} />
          </div>
        </div>

        {/* Screen reader announcements for game state */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {gameState.status === GameStatus.IN_PROGRESS && 
            `Current turn: ${gameState.currentPlayer === PlayerColor.RED ? 'Red' : 'Black'} player`}
          {gameState.status === GameStatus.RED_WINS && 'Game over. Red wins!'}
          {gameState.status === GameStatus.BLACK_WINS && 'Game over. Black wins!'}
          {gameState.status === GameStatus.DRAW && 'Game over. Draw!'}
        </div>
      </div>
    </div>
  );
};

export default Game;
