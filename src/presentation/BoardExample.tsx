import React, { useState } from 'react';
import Board from './Board';
import { GameController } from '../application/GameController';
import { RulesEngine } from '../domain/RulesEngine';
import { GameMode, Position, Piece } from '../domain/types';

/**
 * Example component demonstrating Board usage
 * This shows how to integrate the Board component with the GameController
 */
const BoardExample: React.FC = () => {
  const [controller] = useState(() => {
    const ctrl = new GameController();
    ctrl.startNewGame({
      mode: GameMode.HUMAN_VS_HUMAN,
      allowUndo: true,
    });
    return ctrl;
  });

  const [rulesEngine] = useState(() => new RulesEngine());
  const [gameState, setGameState] = useState(controller.getGameState());
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);

  // Subscribe to game state changes
  React.useEffect(() => {
    const unsubscribe = controller.subscribe((newState) => {
      setGameState(newState);
      setSelectedPiece(null);
      setValidMoves([]);
    });
    return unsubscribe;
  }, [controller]);

  const handlePieceSelect = (piece: Piece) => {
    setSelectedPiece(piece);
    // Get valid moves for the selected piece using RulesEngine
    const moves = rulesEngine.getValidMovesForPiece(gameState, piece);
    setValidMoves(moves);
  };

  const handleSquareClick = (position: Position) => {
    if (selectedPiece) {
      controller.makeMove(selectedPiece.position, position);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          Checkers Game
        </h1>
        <Board
          gameState={gameState}
          validMoves={validMoves}
          selectedPiece={selectedPiece}
          onSquareClick={handleSquareClick}
          onPieceSelect={handlePieceSelect}
        />
        <div className="mt-4 text-lg text-gray-700">
          Current Player: <span className="font-bold">{gameState.currentPlayer}</span>
        </div>
      </div>
    </div>
  );
};

export default BoardExample;
