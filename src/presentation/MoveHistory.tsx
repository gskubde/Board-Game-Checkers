import React from 'react';
import { Move, PlayerColor } from '../domain/types';

interface MoveHistoryProps {
  moves: Move[];
}

/**
 * MoveHistory component - Displays the chronological list of moves
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */
const MoveHistory: React.FC<MoveHistoryProps> = ({ moves }) => {
  /**
   * Format move notation
   * Format: {player}-{fromRow}{fromCol}-{toRow}{toCol}[x{captureCount}][K]
   * Requirement: 5.2 - Show move notation
   */
  const formatMoveNotation = (move: Move): string => {
    const player = move.piece.player === PlayerColor.RED ? 'R' : 'B';
    const from = `${move.from.row}${move.from.col}`;
    const to = `${move.to.row}${move.to.col}`;
    
    let notation = `${player}:${from}→${to}`;
    
    // Add capture indicator
    if (move.capturedPieces.length > 0) {
      notation += ` x${move.capturedPieces.length}`;
    }
    
    // Add king promotion indicator
    if (move.isKingPromotion) {
      notation += ' ♔';
    }
    
    return notation;
  };

  /**
   * Format timestamp to readable time
   * Requirement: 5.4 - Include timestamps for each move
   */
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  /**
   * Get player color class
   */
  const getPlayerColorClass = (player: PlayerColor): string => {
    return player === PlayerColor.RED ? 'text-red-600' : 'text-gray-900';
  };

  return (
    <div className="bg-white rounded-xl shadow-xl p-4 sm:p-6 flex flex-col h-full border border-gray-200">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 border-b-2 border-amber-500 pb-2 mb-4">
        📜 Move History
      </h2>

      {/* Scrollable move list - Requirement: 5.3 */}
      <div className="flex-1 overflow-y-auto space-y-2 max-h-96 pr-2 custom-scrollbar">
        {moves.length === 0 ? (
          <div className="text-gray-400 text-center py-8 text-sm sm:text-base">
            No moves yet
          </div>
        ) : (
          /* Requirement: 5.1 - Display in chronological order */
          moves.map((move, index) => (
            <div
              key={`${move.timestamp}-${index}`}
              className="flex items-center justify-between p-2 sm:p-3 bg-gradient-to-r from-gray-50 to-amber-50 rounded-lg hover:from-gray-100 hover:to-amber-100 transition-all shadow-sm hover:shadow-md"
            >
              {/* Move number */}
              <div className="flex items-center gap-2 sm:gap-3 flex-1">
                <span className="text-gray-500 font-semibold min-w-[1.5rem] sm:min-w-[2rem] text-sm sm:text-base">
                  {index + 1}.
                </span>

                {/* Player indicator */}
                <div
                  className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full shadow-sm ${
                    move.piece.player === PlayerColor.RED
                      ? 'bg-gradient-to-br from-red-500 to-red-700 border border-red-800'
                      : 'bg-gradient-to-br from-gray-800 to-gray-950 border border-gray-950'
                  }`}
                />

                {/* Move notation */}
                <span
                  className={`font-mono font-semibold text-xs sm:text-sm ${getPlayerColorClass(
                    move.piece.player
                  )}`}
                >
                  {formatMoveNotation(move)}
                </span>
              </div>

              {/* Timestamp */}
              <span className="text-gray-400 text-xs sm:text-sm font-mono ml-2">
                {formatTimestamp(move.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Summary footer */}
      {moves.length > 0 && (
        <div className="mt-4 pt-4 border-t-2 border-gray-200 text-sm text-gray-600 bg-gradient-to-r from-amber-50 to-orange-50 p-2 rounded-lg">
          Total moves: <span className="font-bold text-amber-700">{moves.length}</span>
        </div>
      )}
    </div>
  );
};

export default MoveHistory;
