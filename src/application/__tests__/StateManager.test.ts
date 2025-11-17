import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StateManager } from '../StateManager';
import { GameStateManager } from '../../domain/GameState';
import { GameState, PlayerColor, GameStatus } from '../../domain/types';

describe('StateManager', () => {
  let stateManager: StateManager;
  let gameStateManager: GameStateManager;
  let initialState: GameState;

  beforeEach(() => {
    gameStateManager = new GameStateManager();
    initialState = gameStateManager.getState();
    stateManager = new StateManager(initialState);
  });

  describe('State Updates and Retrieval', () => {
    it('should return the current state', () => {
      const state = stateManager.getCurrentState();
      
      expect(state).toBeDefined();
      expect(state.currentPlayer).toBe(PlayerColor.BLACK);
      expect(state.status).toBe(GameStatus.IN_PROGRESS);
      expect(state.moveCount).toBe(0);
    });

    it('should update state and retrieve new state', () => {
      const newState: GameState = {
        ...initialState,
        currentPlayer: PlayerColor.RED,
        moveCount: 1
      };

      stateManager.updateState(newState);
      const retrievedState = stateManager.getCurrentState();

      expect(retrievedState.currentPlayer).toBe(PlayerColor.RED);
      expect(retrievedState.moveCount).toBe(1);
    });

    it('should maintain state integrity after multiple updates', () => {
      // First update
      const state1: GameState = {
        ...initialState,
        moveCount: 1,
        currentPlayer: PlayerColor.RED
      };
      stateManager.updateState(state1);

      // Second update
      const state2: GameState = {
        ...state1,
        moveCount: 2,
        currentPlayer: PlayerColor.BLACK
      };
      stateManager.updateState(state2);

      const finalState = stateManager.getCurrentState();
      expect(finalState.moveCount).toBe(2);
      expect(finalState.currentPlayer).toBe(PlayerColor.BLACK);
    });
  });

  describe('Snapshot Creation and Restoration', () => {
    it('should create a snapshot of current state', () => {
      const snapshot = stateManager.createSnapshot();

      expect(snapshot).toBeDefined();
      expect(snapshot.currentPlayer).toBe(initialState.currentPlayer);
      expect(snapshot.moveCount).toBe(initialState.moveCount);
      expect(snapshot.status).toBe(initialState.status);
    });

    it('should create independent snapshot (deep copy)', () => {
      const snapshot = stateManager.createSnapshot();
      
      // Modify current state
      const modifiedState: GameState = {
        ...initialState,
        moveCount: 5,
        currentPlayer: PlayerColor.RED
      };
      stateManager.updateState(modifiedState);

      // Snapshot should remain unchanged
      expect(snapshot.moveCount).toBe(0);
      expect(snapshot.currentPlayer).toBe(PlayerColor.BLACK);
    });

    it('should restore state from snapshot', () => {
      // Create snapshot of initial state
      const snapshot = stateManager.createSnapshot();

      // Modify state
      const modifiedState: GameState = {
        ...initialState,
        moveCount: 3,
        currentPlayer: PlayerColor.RED
      };
      stateManager.updateState(modifiedState);

      // Verify state was modified
      expect(stateManager.getCurrentState().moveCount).toBe(3);

      // Restore from snapshot
      stateManager.restoreSnapshot(snapshot);

      // Verify state was restored
      const restoredState = stateManager.getCurrentState();
      expect(restoredState.moveCount).toBe(0);
      expect(restoredState.currentPlayer).toBe(PlayerColor.BLACK);
    });

    it('should restore last snapshot and remove it from stack', () => {
      // Create first snapshot
      stateManager.createSnapshot();
      expect(stateManager.getSnapshotCount()).toBe(1);

      // Modify state
      const modifiedState: GameState = {
        ...initialState,
        moveCount: 1
      };
      stateManager.updateState(modifiedState);

      // Restore last snapshot
      const restored = stateManager.restoreLastSnapshot();

      expect(restored).toBe(true);
      expect(stateManager.getSnapshotCount()).toBe(0);
      expect(stateManager.getCurrentState().moveCount).toBe(0);
    });

    it('should return false when restoring with no snapshots', () => {
      const restored = stateManager.restoreLastSnapshot();
      expect(restored).toBe(false);
    });

    it('should handle multiple snapshots correctly', () => {
      // Create first snapshot (moveCount: 0)
      stateManager.createSnapshot();

      // Update and create second snapshot (moveCount: 1)
      stateManager.updateState({ ...initialState, moveCount: 1 });
      stateManager.createSnapshot();

      // Update again (moveCount: 2)
      stateManager.updateState({ ...initialState, moveCount: 2 });

      expect(stateManager.getSnapshotCount()).toBe(2);

      // Restore to moveCount: 1
      stateManager.restoreLastSnapshot();
      expect(stateManager.getCurrentState().moveCount).toBe(1);
      expect(stateManager.getSnapshotCount()).toBe(1);

      // Restore to moveCount: 0
      stateManager.restoreLastSnapshot();
      expect(stateManager.getCurrentState().moveCount).toBe(0);
      expect(stateManager.getSnapshotCount()).toBe(0);
    });

    it('should clear all snapshots', () => {
      stateManager.createSnapshot();
      stateManager.createSnapshot();
      stateManager.createSnapshot();

      expect(stateManager.getSnapshotCount()).toBe(3);

      stateManager.clearSnapshots();

      expect(stateManager.getSnapshotCount()).toBe(0);
    });
  });

  describe('State Change Notifications', () => {
    it('should notify listener when state is updated', () => {
      const mockCallback = vi.fn();
      stateManager.subscribe(mockCallback);

      const newState: GameState = {
        ...initialState,
        moveCount: 1
      };
      stateManager.updateState(newState);

      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(mockCallback).toHaveBeenCalledWith(newState);
    });

    it('should notify multiple listeners', () => {
      const mockCallback1 = vi.fn();
      const mockCallback2 = vi.fn();
      const mockCallback3 = vi.fn();

      stateManager.subscribe(mockCallback1);
      stateManager.subscribe(mockCallback2);
      stateManager.subscribe(mockCallback3);

      const newState: GameState = {
        ...initialState,
        moveCount: 1
      };
      stateManager.updateState(newState);

      expect(mockCallback1).toHaveBeenCalledTimes(1);
      expect(mockCallback2).toHaveBeenCalledTimes(1);
      expect(mockCallback3).toHaveBeenCalledTimes(1);
    });

    it('should allow unsubscribing from notifications', () => {
      const mockCallback = vi.fn();
      const unsubscribe = stateManager.subscribe(mockCallback);

      // First update - should be called
      stateManager.updateState({ ...initialState, moveCount: 1 });
      expect(mockCallback).toHaveBeenCalledTimes(1);

      // Unsubscribe
      unsubscribe();

      // Second update - should not be called
      stateManager.updateState({ ...initialState, moveCount: 2 });
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('should notify listeners when restoring snapshot', () => {
      const mockCallback = vi.fn();
      stateManager.subscribe(mockCallback);

      const snapshot = stateManager.createSnapshot();
      stateManager.updateState({ ...initialState, moveCount: 1 });

      // Reset call count
      mockCallback.mockClear();

      stateManager.restoreSnapshot(snapshot);

      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('should notify listeners when restoring last snapshot', () => {
      const mockCallback = vi.fn();
      
      stateManager.createSnapshot();
      stateManager.updateState({ ...initialState, moveCount: 1 });
      
      stateManager.subscribe(mockCallback);

      stateManager.restoreLastSnapshot();

      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('should notify listeners when reset is called', () => {
      const mockCallback = vi.fn();
      stateManager.subscribe(mockCallback);

      const newInitialState = gameStateManager.getState();
      stateManager.reset(newInitialState);

      expect(mockCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe('Reset Functionality', () => {
    it('should reset to new initial state', () => {
      // Modify state
      stateManager.updateState({ ...initialState, moveCount: 5 });
      stateManager.createSnapshot();
      stateManager.createSnapshot();

      // Create new initial state
      const newInitialState = gameStateManager.getState();
      stateManager.reset(newInitialState);

      expect(stateManager.getCurrentState().moveCount).toBe(0);
      expect(stateManager.getSnapshotCount()).toBe(0);
    });
  });
});
