import React from 'react';
import { GameState, GameStatus, PlayerColor } from '../domain/types';

interface GameInfoProps {
  gameState: GameState;
}

/**
 * GameInfo component - Displays current game information
 * Requirements: 2.2, 6.3
 */
const GameInfo: React.FC<GameInfoProps> = ({ gameState }) => {
  /**
   * Get display text for current player
   */
  const getCurrentPlayerText = (): string => {
    if (gameState.status !== GameStatus.IN_PROGRESS) {
      return '';
    }
    return gameState.currentPlayer === PlayerColor.RED ? 'Red' : 'Black';
  };

  /**
   * Get display text for game status
   * Requirement: 6.3 - Show game status (in progress, winner, draw)
   */
  const getGameStatusText = (): string => {
    switch (gameState.status) {
      case GameStatus.IN_PROGRESS:
        return 'In Progress';
      case GameStatus.RED_WINS:
        return 'Red Wins!';
      case GameStatus.BLACK_WINS:
        return 'Black Wins!';
      case GameStatus.DRAW:
        return 'Draw!';
      case GameStatus.NOT_STARTED:
        return 'Not Started';
      default:
        return 'Unknown';
    }
  };

  /**
   * Get status color based on game status
   */
  const getStatusColor = (): string => {
    switch (gameState.status) {
      case GameStatus.IN_PROGRESS:
        return 'text-blue-600';
      case GameStatus.RED_WINS:
        return 'text-red-600';
      case GameStatus.BLACK_WINS:
        return 'text-gray-900';
      case GameStatus.DRAW:
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  /**
   * Count captured pieces for each player
   * Requirement: 2.2 - Display captured pieces count for each player
   */
  const getCapturedPiecesCount = (player: PlayerColor): number => {
    const startingPieces = 12; // Each player starts with 12 pieces
    let currentPieces = 0;

    // Count current pieces for the player
    gameState.pieces.forEach(piece => {
      if (piece.player === player) {
        currentPieces++;
      }
    });

    // Captured pieces = starting pieces - current pieces
    return startingPieces - currentPieces;
  };

  const redCaptured = getCapturedPiecesCount(PlayerColor.RED);
  const blackCaptured = getCapturedPiecesCount(PlayerColor.BLACK);

  return (
    <div className="bg-white rounded-xl shadow-xl p-4 sm:p-6 space-y-4 border border-gray-200">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 border-b-2 border-amber-500 pb-2">
        Game Info
      </h2>

      {/* Game Status */}
      <div className="space-y-3 bg-gradient-to-r from-gray-50 to-amber-50 p-3 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-gray-600 font-medium text-sm sm:text-base">Status:</span>
          <span className={`font-bold text-base sm:text-lg ${getStatusColor()}`}>
            {getGameStatusText()}
          </span>
        </div>

        {/* Current Player Turn - Only show when game is in progress */}
        {gameState.status === GameStatus.IN_PROGRESS && (
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium text-sm sm:text-base">Current Turn:</span>
            <div className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full shadow-md ${
                  gameState.currentPlayer === PlayerColor.RED
                    ? 'bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-800 animate-pulse'
                    : 'bg-gradient-to-br from-gray-800 to-gray-950 border-2 border-gray-950 animate-pulse'
                }`}
              />
              <span className="font-bold text-base sm:text-lg">
                {getCurrentPlayerText()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Captured Pieces */}
      <div className="space-y-3 pt-2 border-t-2 border-gray-200">
        <h3 className="text-base sm:text-lg font-semibold text-gray-700 flex items-center gap-2">
          <span>⚔️</span> Captured Pieces
        </h3>

        {/* Red Player Captured */}
        <div className="flex items-center justify-between bg-red-50 p-2 rounded-lg hover:bg-red-100 transition-colors">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-red-700 border border-red-800 shadow-sm" />
            <span className="text-gray-700 text-sm sm:text-base">Red Lost:</span>
          </div>
          <span className="font-bold text-lg sm:text-xl text-red-700">
            {redCaptured}
          </span>
        </div>

        {/* Black Player Captured */}
        <div className="flex items-center justify-between bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition-colors">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gray-800 to-gray-950 border border-gray-950 shadow-sm" />
            <span className="text-gray-700 text-sm sm:text-base">Black Lost:</span>
          </div>
          <span className="font-bold text-lg sm:text-xl text-gray-800">
            {blackCaptured}
          </span>
        </div>
      </div>

      {/* Move Count */}
      <div className="flex items-center justify-between pt-2 border-t-2 border-gray-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 rounded-lg">
        <span className="text-gray-600 font-medium text-sm sm:text-base">Total Moves:</span>
        <span className="font-bold text-lg sm:text-xl text-amber-700">
          {gameState.moveCount}
        </span>
      </div>
    </div>
  );
};

export default GameInfo;
