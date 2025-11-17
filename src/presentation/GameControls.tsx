import React, { useState } from 'react';
import { GameConfig, GameMode, AIDifficulty, PlayerColor } from '../domain/types';

interface GameControlsProps {
  canUndo: boolean;
  onNewGame: (config: GameConfig) => void;
  onUndo: () => void;
  onSave: (gameName: string) => void;
  onLoad: (gameName: string) => void;
  savedGames: string[];
}

/**
 * GameControls component - Provides game control buttons and dialogs
 * Requirements: 1.1, 8.1, 8.3, 9.1
 */
const GameControls: React.FC<GameControlsProps> = ({
  canUndo,
  onNewGame,
  onUndo,
  onSave,
  onLoad,
  savedGames,
}) => {
  const [showNewGameDialog, setShowNewGameDialog] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);
  const [gameName, setGameName] = useState('');
  
  // New game configuration state
  const [newGameMode, setNewGameMode] = useState<GameMode>(GameMode.HUMAN_VS_HUMAN);
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>(AIDifficulty.MEDIUM);
  const [playerColor, setPlayerColor] = useState<PlayerColor>(PlayerColor.BLACK);
  const [allowUndo, setAllowUndo] = useState(true);

  /**
   * Handle new game button click
   * Requirement: 1.1 - New Game button with mode selection dialog
   */
  const handleNewGameClick = () => {
    setShowNewGameDialog(true);
  };

  /**
   * Handle new game confirmation
   */
  const handleNewGameConfirm = () => {
    const newConfig: GameConfig = {
      mode: newGameMode,
      aiDifficulty: newGameMode === GameMode.HUMAN_VS_AI ? aiDifficulty : undefined,
      playerColor: newGameMode === GameMode.HUMAN_VS_AI ? playerColor : undefined,
      allowUndo,
    };
    
    onNewGame(newConfig);
    setShowNewGameDialog(false);
  };

  /**
   * Handle save game
   * Requirement: 8.1 - Save Game button
   */
  const handleSaveClick = () => {
    setGameName('');
    setShowSaveDialog(true);
  };

  const handleSaveConfirm = () => {
    if (gameName.trim()) {
      onSave(gameName.trim());
      setShowSaveDialog(false);
      setGameName('');
    }
  };

  /**
   * Handle load game
   * Requirement: 8.3 - Load Game button with saved game selection
   */
  const handleLoadClick = () => {
    setShowLoadDialog(true);
  };

  const handleLoadConfirm = (selectedGame: string) => {
    onLoad(selectedGame);
    setShowLoadDialog(false);
  };

  /**
   * Handle undo button click
   * Requirement: 9.1 - Undo button (enabled based on game config)
   */
  const handleUndoClick = () => {
    onUndo();
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-4 sm:p-6 space-y-4 border border-gray-200">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 border-b-2 border-amber-500 pb-2">
        Game Controls
      </h2>

      <div className="space-y-3">
        {/* New Game Button */}
        <button
          onClick={handleNewGameClick}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
        >
          🎮 New Game
        </button>

        {/* Undo Button */}
        <button
          onClick={handleUndoClick}
          disabled={!canUndo}
          className={`w-full font-semibold py-3 px-4 rounded-lg transition-all shadow-md ${
            canUndo
              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60'
          }`}
        >
          ↶ Undo Move
        </button>

        {/* Save Game Button */}
        <button
          onClick={handleSaveClick}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
        >
          💾 Save Game
        </button>

        {/* Load Game Button */}
        <button
          onClick={handleLoadClick}
          className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
        >
          📂 Load Game
        </button>
      </div>

      {/* New Game Dialog */}
      {showNewGameDialog && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-game-title"
        >
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 space-y-4">
            <h3 id="new-game-title" className="text-xl font-bold text-gray-800">New Game Setup</h3>

            {/* Game Mode Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Game Mode
              </label>
              <select
                value={newGameMode}
                onChange={(e) => setNewGameMode(e.target.value as GameMode)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={GameMode.HUMAN_VS_HUMAN}>Human vs Human</option>
                <option value={GameMode.HUMAN_VS_AI}>Human vs AI</option>
              </select>
            </div>

            {/* AI Difficulty (only for AI mode) */}
            {newGameMode === GameMode.HUMAN_VS_AI && (
              <>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    AI Difficulty
                  </label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value as AIDifficulty)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={AIDifficulty.EASY}>Easy</option>
                    <option value={AIDifficulty.MEDIUM}>Medium</option>
                    <option value={AIDifficulty.HARD}>Hard</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Your Color
                  </label>
                  <select
                    value={playerColor}
                    onChange={(e) => setPlayerColor(e.target.value as PlayerColor)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={PlayerColor.BLACK}>Black (goes first)</option>
                    <option value={PlayerColor.RED}>Red (goes second)</option>
                  </select>
                </div>
              </>
            )}

            {/* Allow Undo */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="allowUndo"
                checked={allowUndo}
                onChange={(e) => setAllowUndo(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="allowUndo" className="text-sm font-medium text-gray-700">
                Allow Undo
              </label>
            </div>

            {/* Dialog Actions */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowNewGameDialog(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleNewGameConfirm}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Start Game
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Game Dialog */}
      {showSaveDialog && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-game-title"
        >
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 space-y-4">
            <h3 id="save-game-title" className="text-xl font-bold text-gray-800">Save Game</h3>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Game Name
              </label>
              <input
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="Enter a name for this game"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                autoFocus
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfirm}
                disabled={!gameName.trim()}
                className={`flex-1 font-semibold py-2 px-4 rounded-lg transition-colors ${
                  gameName.trim()
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Load Game Dialog */}
      {showLoadDialog && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="load-game-title"
        >
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 space-y-4">
            <h3 id="load-game-title" className="text-xl font-bold text-gray-800">Load Game</h3>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {savedGames.length === 0 ? (
                <div className="text-gray-400 text-center py-8">
                  No saved games found
                </div>
              ) : (
                savedGames.map((game) => (
                  <button
                    key={game}
                    onClick={() => handleLoadConfirm(game)}
                    className="w-full text-left bg-gray-50 hover:bg-gray-100 p-3 rounded-lg transition-colors"
                  >
                    <span className="font-medium text-gray-800">{game}</span>
                  </button>
                ))
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowLoadDialog(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameControls;
