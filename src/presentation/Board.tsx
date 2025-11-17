import React, { useEffect, useState } from 'react';
import { GameState, Piece, Position, PlayerColor } from '../domain/types';

interface BoardProps {
  gameState: GameState;
  validMoves: Position[];
  selectedPiece: Piece | null;
  onSquareClick: (position: Position) => void;
  onPieceSelect: (piece: Piece) => void;
}

interface AnimatingPiece {
  piece: Piece;
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  startTime: number;
}

interface CapturedPieceAnimation {
  pieceId: string;
  row: number;
  col: number;
  startTime: number;
}

/**
 * Board component - Renders the 8x8 checkers board
 * Requirements: 2.1, 2.5, 2.3, 2.4 (accessibility)
 */
const Board: React.FC<BoardProps> = ({
  gameState,
  validMoves,
  selectedPiece,
  onSquareClick,
  onPieceSelect,
}) => {
  const BOARD_SIZE = 8;
  const ANIMATION_DURATION = 400; // 400ms to ensure completion within 500ms requirement

  // Track previous game state for animation detection
  const [prevGameState, setPrevGameState] = useState<GameState | null>(null);
  const [animatingPieces, setAnimatingPieces] = useState<AnimatingPiece[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<CapturedPieceAnimation[]>([]);
  
  // Keyboard navigation state
  const [focusedSquare, setFocusedSquare] = useState<Position | null>(null);

  /**
   * Detect moves and trigger animations
   * Requirement: 2.3 - Updates complete within 500ms
   */
  useEffect(() => {
    if (!prevGameState || prevGameState.moveCount === gameState.moveCount) {
      setPrevGameState(gameState);
      return;
    }

    // Find the last move
    const lastMove = gameState.moveHistory[gameState.moveHistory.length - 1];
    if (!lastMove) {
      setPrevGameState(gameState);
      return;
    }

    // Animate the moved piece
    const animatingPiece: AnimatingPiece = {
      piece: lastMove.piece,
      fromRow: lastMove.from.row,
      fromCol: lastMove.from.col,
      toRow: lastMove.to.row,
      toCol: lastMove.to.col,
      startTime: Date.now(),
    };
    setAnimatingPieces([animatingPiece]);

    // Animate captured pieces
    if (lastMove.capturedPieces.length > 0) {
      const captured = lastMove.capturedPieces.map(piece => ({
        pieceId: piece.id,
        row: piece.position.row,
        col: piece.position.col,
        startTime: Date.now(),
      }));
      setCapturedPieces(captured);
    }

    // Clear animations after duration
    const timer = setTimeout(() => {
      setAnimatingPieces([]);
      setCapturedPieces([]);
      setPrevGameState(gameState);
    }, ANIMATION_DURATION);

    return () => clearTimeout(timer);
  }, [gameState, prevGameState]);

  /**
   * Determine if a square is dark (playable)
   * In checkers, only dark squares are used (where row + col is odd)
   */
  const isDarkSquare = (row: number, col: number): boolean => {
    return (row + col) % 2 === 1;
  };

  /**
   * Check if a position is in the valid moves list
   */
  const isValidMove = (row: number, col: number): boolean => {
    return validMoves.some(move => move.row === row && move.col === col);
  };

  /**
   * Check if a piece is selected
   */
  const isPieceSelected = (piece: Piece | null): boolean => {
    return selectedPiece !== null && piece !== null && piece.id === selectedPiece.id;
  };

  /**
   * Handle click on a square
   */
  const handleSquareClick = (row: number, col: number) => {
    const piece = gameState.board[row][col];
    const position: Position = { row, col };

    if (piece && piece.player === gameState.currentPlayer) {
      // Clicking on own piece - select it
      onPieceSelect(piece);
    } else if (selectedPiece && isValidMove(row, col)) {
      // Clicking on valid move destination
      onSquareClick(position);
    } else if (piece) {
      // Clicking on opponent's piece - do nothing
      return;
    } else {
      // Clicking on empty square (not a valid move)
      return;
    }
  };

  /**
   * Handle keyboard navigation
   * Requirement: 2.4 - Add keyboard navigation support
   */
  const handleKeyDown = (event: React.KeyboardEvent, row: number, col: number) => {
    const piece = gameState.board[row][col];
    
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        handleSquareClick(row, col);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (row > 0) setFocusedSquare({ row: row - 1, col });
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (row < BOARD_SIZE - 1) setFocusedSquare({ row: row + 1, col });
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (col > 0) setFocusedSquare({ row, col: col - 1 });
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (col < BOARD_SIZE - 1) setFocusedSquare({ row, col: col + 1 });
        break;
      case 'Escape':
        event.preventDefault();
        if (selectedPiece) {
          onPieceSelect(piece!); // Deselect by selecting again
        }
        break;
    }
  };

  /**
   * Get ARIA label for a square
   * Requirement: 2.4 - Implement ARIA labels for screen readers
   */
  const getSquareAriaLabel = (row: number, col: number): string => {
    const piece = gameState.board[row][col];
    const isDark = isDarkSquare(row, col);
    const isValid = isValidMove(row, col);
    
    let label = `Square ${row} ${col}, ${isDark ? 'dark' : 'light'}`;
    
    if (piece) {
      const color = piece.player === PlayerColor.RED ? 'red' : 'black';
      const type = piece.isKing ? 'king' : 'piece';
      label += `, ${color} ${type}`;
      
      if (isPieceSelected(piece)) {
        label += ', selected';
      }
      
      if (piece.player === gameState.currentPlayer) {
        label += ', your piece';
      }
    } else if (isValid) {
      label += ', valid move';
    }
    
    return label;
  };

  /**
   * Check if a piece is currently animating
   */
  const isAnimating = (piece: Piece): boolean => {
    return animatingPieces.some(ap => ap.piece.id === piece.id);
  };

  /**
   * Check if a piece is being captured (animating out)
   */
  const isCaptured = (row: number, col: number): boolean => {
    return capturedPieces.some(cp => cp.row === row && cp.col === col);
  };

  /**
   * Render a single piece
   */
  const renderPiece = (piece: Piece, row: number, col: number) => {
    const isRed = piece.player === PlayerColor.RED;
    const isSelected = isPieceSelected(piece);
    const isBeingCaptured = isCaptured(row, col);
    const isCurrentPlayer = piece.player === gameState.currentPlayer;

    return (
      <div
        className={`
          w-16 h-16 rounded-full flex items-center justify-center
          transition-all duration-200 cursor-pointer relative
          ${isRed 
            ? 'bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-800' 
            : 'bg-gradient-to-br from-gray-800 to-gray-950 border-2 border-gray-950'}
          ${isSelected 
            ? 'ring-4 ring-yellow-400 scale-110 shadow-2xl' 
            : isCurrentPlayer 
              ? 'hover:scale-110 hover:shadow-xl' 
              : 'hover:scale-105'}
          ${isBeingCaptured ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}
          shadow-lg
        `}
        style={{
          transition: isBeingCaptured 
            ? `all ${ANIMATION_DURATION}ms ease-out` 
            : 'all 200ms ease-out',
        }}
      >
        {/* Inner highlight for 3D effect */}
        <div className={`
          absolute inset-2 rounded-full
          ${isRed ? 'bg-gradient-to-br from-red-400/40 to-transparent' : 'bg-gradient-to-br from-gray-600/40 to-transparent'}
        `} />
        
        {piece.isKing && (
          <div className="text-yellow-300 text-3xl font-bold drop-shadow-lg z-10">
            ♔
          </div>
        )}
      </div>
    );
  };

  /**
   * Render animating pieces (pieces in motion)
   */
  const renderAnimatingPieces = () => {
    return animatingPieces.map((ap, index) => {
      const elapsed = Date.now() - ap.startTime;
      const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
      
      // Calculate position interpolation
      const currentRow = ap.fromRow + (ap.toRow - ap.fromRow) * progress;
      const currentCol = ap.fromCol + (ap.toCol - ap.fromCol) * progress;
      
      // Convert to pixel positions (80px per square)
      const top = currentRow * 80;
      const left = currentCol * 80;

      const isRed = ap.piece.player === PlayerColor.RED;

      return (
        <div
          key={`animating-${ap.piece.id}-${index}`}
          className="absolute pointer-events-none z-10"
          style={{
            top: `${top}px`,
            left: `${left}px`,
            width: '80px',
            height: '80px',
            transition: 'none',
          }}
        >
          <div className="w-full h-full flex items-center justify-center">
            <div
              className={`
                w-16 h-16 rounded-full flex items-center justify-center relative
                ${isRed 
                  ? 'bg-gradient-to-br from-red-500 to-red-700 border-2 border-red-800' 
                  : 'bg-gradient-to-br from-gray-800 to-gray-950 border-2 border-gray-950'}
                shadow-2xl
              `}
            >
              {/* Inner highlight for 3D effect */}
              <div className={`
                absolute inset-2 rounded-full
                ${isRed ? 'bg-gradient-to-br from-red-400/40 to-transparent' : 'bg-gradient-to-br from-gray-600/40 to-transparent'}
              `} />
              
              {ap.piece.isKing && (
                <div className="text-yellow-300 text-3xl font-bold drop-shadow-lg z-10">
                  ♔
                </div>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  /**
   * Render a single square
   */
  const renderSquare = (row: number, col: number) => {
    const piece = gameState.board[row][col];
    const isDark = isDarkSquare(row, col);
    const isValid = isValidMove(row, col);
    const pieceIsAnimating = piece && isAnimating(piece);
    const isFocused = focusedSquare?.row === row && focusedSquare?.col === col;
    const isInteractive = (piece && piece.player === gameState.currentPlayer) || isValid;

    return (
      <div
        key={`${row}-${col}`}
        className={`
          w-20 h-20 flex items-center justify-center
          transition-colors duration-200
          ${isDark 
            ? 'bg-gradient-to-br from-amber-900 to-amber-950' 
            : 'bg-gradient-to-br from-amber-100 to-amber-200'}
          ${isDark && !piece && !isValid ? 'cursor-pointer hover:from-amber-800 hover:to-amber-900' : ''}
          ${isValid ? 'cursor-pointer hover:from-green-700 hover:to-green-800' : ''}
          ${isFocused ? 'ring-4 ring-blue-500 ring-inset' : ''}
          relative
        `}
        onClick={() => handleSquareClick(row, col)}
        onKeyDown={(e) => handleKeyDown(e, row, col)}
        tabIndex={isInteractive ? 0 : -1}
        role="button"
        aria-label={getSquareAriaLabel(row, col)}
        aria-pressed={piece ? isPieceSelected(piece) : undefined}
      >
        {/* Coordinate labels for edges */}
        {col === 0 && (
          <div className="absolute left-1 top-1 text-xs text-amber-400 font-semibold opacity-50" aria-hidden="true">
            {row}
          </div>
        )}
        {row === 7 && (
          <div className="absolute right-1 bottom-1 text-xs text-amber-400 font-semibold opacity-50" aria-hidden="true">
            {col}
          </div>
        )}
        
        {/* Hide piece if it's currently animating */}
        {piece && !pieceIsAnimating && renderPiece(piece, row, col)}
        
        {/* Valid move indicator with enhanced styling */}
        {isValid && !piece && (
          <div className="relative" aria-hidden="true">
            <div className="w-8 h-8 rounded-full bg-green-500 opacity-60 animate-pulse-glow" />
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-green-300 animate-ping" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      className="inline-block bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-2xl"
      role="region"
      aria-label="Checkers game board"
    >
      {/* Board frame with decorative border */}
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 rounded-lg opacity-75 blur" aria-hidden="true"></div>
        <div 
          className="relative grid grid-cols-8 gap-0 border-4 border-amber-700 rounded-lg overflow-hidden shadow-inner"
          role="grid"
          aria-label="8 by 8 checkers board"
        >
          {Array.from({ length: BOARD_SIZE }, (_, row) =>
            Array.from({ length: BOARD_SIZE }, (_, col) =>
              renderSquare(row, col)
            )
          )}
          {/* Render animating pieces on top */}
          {renderAnimatingPieces()}
        </div>
      </div>
      
      {/* Screen reader announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {selectedPiece && `Selected ${selectedPiece.player === PlayerColor.RED ? 'red' : 'black'} ${selectedPiece.isKing ? 'king' : 'piece'} at position ${selectedPiece.position.row} ${selectedPiece.position.col}`}
        {validMoves.length > 0 && `, ${validMoves.length} valid moves available`}
      </div>
    </div>
  );
};

export default Board;
