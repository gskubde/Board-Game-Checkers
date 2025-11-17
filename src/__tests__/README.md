# Test Suite Documentation

## Overview

This directory contains the comprehensive test suite for the Checkers game application.

## Test Files

### e2e.test.ts
End-to-end integration tests covering:
- Complete game scenarios
- Edge cases (multi-jumps, king promotions, draws)
- Undo functionality
- Save/Load functionality
- AI gameplay
- All requirements verification

## Running Tests

### Prerequisites
```bash
cd checkers-game
npm install
```

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests with UI
```bash
npm run test:ui
```

## Test Coverage

### Game Scenarios
- ✅ Human vs Human complete game flow
- ✅ Human vs AI complete game flow
- ✅ Invalid move handling
- ✅ Turn-based gameplay

### Edge Cases
- ✅ Multi-jump capture sequences
- ✅ Forced capture rule enforcement
- ✅ King promotion at board edges
- ✅ Draw detection (50-move rule)
- ✅ Win by no pieces remaining
- ✅ Win by no valid moves

### Functionality Tests
- ✅ Undo in Human vs Human mode
- ✅ Undo in Human vs AI mode
- ✅ Undo disabled when configured
- ✅ Save game to localStorage
- ✅ Load game from localStorage
- ✅ Save/Load error handling
- ✅ AI move calculation at all difficulty levels
- ✅ AI time limit compliance

### Requirements Verification
All 9 requirement categories from requirements.md:
1. ✅ Game Initialization (Req 1.1-1.4)
2. ✅ Board Display (Req 2.1-2.5)
3. ✅ Move Execution (Req 3.1-3.5)
4. ✅ Rules Enforcement (Req 4.1-4.5)
5. ✅ Move History (Req 5.1-5.4)
6. ✅ Game Outcome Detection (Req 6.1-6.5)
7. ✅ AI Strategic Gameplay (Req 7.1-7.5)
8. ✅ Save and Load (Req 8.1-8.5)
9. ✅ Undo Functionality (Req 9.1-9.5)

## Test Structure

Each test follows this pattern:
```typescript
describe('Feature Category', () => {
  let controller: GameController;

  beforeEach(() => {
    controller = new GameController();
  });

  it('should test specific behavior', () => {
    // Arrange
    controller.startNewGame(config);
    
    // Act
    const result = controller.makeMove(from, to);
    
    // Assert
    expect(result.success).toBe(true);
  });
});
```

## Test Data

Tests use:
- Real game state from GameStateManager
- Actual RulesEngine for validation
- Live GameStorage for persistence tests
- Real AIEngine for AI tests

No mocks or fake data - all tests validate real functionality.

## Performance Benchmarks

Tests verify performance requirements:
- Board updates: < 500ms
- AI moves: < 3 seconds
- Save operations: < 2 seconds
- Load operations: < 2 seconds
- Game outcome detection: < 500ms

## Continuous Integration

These tests are designed to run in CI/CD pipelines:
- Fast execution (< 30 seconds for full suite)
- No external dependencies
- Deterministic results
- Clear pass/fail indicators

## Troubleshooting

### Tests Won't Run
- Ensure dependencies are installed: `npm install`
- Check Node.js version: >= 18.0.0
- Verify vitest is installed: `npm list vitest`

### Tests Fail
- Check if localStorage is available (jsdom provides this)
- Ensure no other tests are interfering with localStorage
- Clear localStorage between test runs if needed

### Slow Tests
- AI tests may take longer at higher difficulties
- Use `--run` flag to avoid watch mode overhead
- Consider running specific test suites: `npm test -- e2e.test.ts`

## Contributing

When adding new tests:
1. Follow existing test structure
2. Use descriptive test names
3. Test one behavior per test
4. Include both positive and negative cases
5. Verify against requirements
6. Keep tests fast and focused

## Documentation

For detailed test results, see:
- `E2E_TEST_RESULTS.md` - Complete test execution results
- `BUG_FIXES.md` - Bugs found and fixed during testing
- `TASK_12_COMPLETION_SUMMARY.md` - Overall task completion summary

