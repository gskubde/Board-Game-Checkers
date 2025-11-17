import { GameState } from '../domain/types';

/**
 * Type for state change callback functions
 */
export type StateChangeCallback = (state: GameState) => void;

/**
 * StateManager manages the game state and provides snapshot functionality for undo
 * Implements observer pattern for state change notifications
 */
export class StateManager {
  private currentState: GameState;
  private snapshots: GameState[] = [];
  private listeners: Set<StateChangeCallback> = new Set();

  constructor(initialState: GameState) {
    this.currentState = initialState;
  }

  /**
   * Gets the current game state
   * @returns The current GameState
   */
  getCurrentState(): GameState {
    return this.currentState;
  }

  /**
   * Updates the game state and notifies all listeners
   * @param newState The new game state to set
   */
  updateState(newState: GameState): void {
    this.currentState = newState;
    this.notifyListeners();
  }

  /**
   * Creates a snapshot of the current state for undo functionality
   * @returns A deep copy of the current state
   */
  createSnapshot(): GameState {
    const snapshot = this.deepCopyState(this.currentState);
    this.snapshots.push(snapshot);
    return snapshot;
  }

  /**
   * Restores the game state from a snapshot
   * @param snapshot The snapshot to restore from
   */
  restoreSnapshot(snapshot: GameState): void {
    this.currentState = this.deepCopyState(snapshot);
    this.notifyListeners();
  }

  /**
   * Restores the most recent snapshot and removes it from the stack
   * @returns true if a snapshot was restored, false if no snapshots exist
   */
  restoreLastSnapshot(): boolean {
    if (this.snapshots.length === 0) {
      return false;
    }
    
    const snapshot = this.snapshots.pop()!;
    this.currentState = this.deepCopyState(snapshot);
    this.notifyListeners();
    return true;
  }

  /**
   * Gets the number of snapshots currently stored
   * @returns The number of snapshots
   */
  getSnapshotCount(): number {
    return this.snapshots.length;
  }

  /**
   * Clears all stored snapshots
   */
  clearSnapshots(): void {
    this.snapshots = [];
  }

  /**
   * Subscribes a callback to state changes
   * @param callback Function to call when state changes
   * @returns Unsubscribe function
   */
  subscribe(callback: StateChangeCallback): () => void {
    this.listeners.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notifies all subscribed listeners of state change
   */
  private notifyListeners(): void {
    this.listeners.forEach(callback => {
      callback(this.currentState);
    });
  }

  /**
   * Creates a deep copy of the game state
   * @param state The state to copy
   * @returns A deep copy of the state
   */
  private deepCopyState(state: GameState): GameState {
    // Deep copy the board
    const boardCopy = state.board.map(row => 
      row.map(piece => piece ? { ...piece, position: { ...piece.position } } : null)
    );

    // Deep copy the pieces map
    const piecesCopy = new Map<string, typeof state.pieces extends Map<string, infer P> ? P : never>();
    state.pieces.forEach((piece, id) => {
      piecesCopy.set(id, {
        ...piece,
        position: { ...piece.position }
      });
    });

    // Deep copy move history
    const moveHistoryCopy = state.moveHistory.map(move => ({
      ...move,
      piece: { ...move.piece, position: { ...move.piece.position } },
      from: { ...move.from },
      to: { ...move.to },
      capturedPieces: move.capturedPieces.map(p => ({
        ...p,
        position: { ...p.position }
      }))
    }));

    return {
      board: boardCopy,
      pieces: piecesCopy,
      currentPlayer: state.currentPlayer,
      moveHistory: moveHistoryCopy,
      status: state.status,
      moveCount: state.moveCount,
      lastCaptureMove: state.lastCaptureMove
    };
  }

  /**
   * Resets the state manager to a new initial state
   * @param initialState The new initial state
   */
  reset(initialState: GameState): void {
    this.currentState = initialState;
    this.snapshots = [];
    this.notifyListeners();
  }
}
