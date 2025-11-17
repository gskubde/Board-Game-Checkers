# Rules Engine Tests

This directory contains unit tests for the RulesEngine class.

## Setup

To run the tests, you need to install vitest:

```bash
npm install --save-dev vitest @vitest/ui jsdom
```

## Running Tests

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

## Test Coverage

The test suite covers:

1. **Basic Move Validation**
   - Diagonal forward moves for regular pieces
   - Backward move restrictions for non-king pieces
   - Backward moves allowed for king pieces
   - Non-diagonal move rejection
   - Occupied square rejection
   - Out of bounds rejection

2. **Capture Detection**
   - Valid capture move detection
   - Captured pieces identification
   - Own piece capture rejection
   - Forced capture rule

3. **Valid Move Generation**
   - Valid moves for individual pieces
   - Forced capture rule enforcement
   - All valid moves for current player

4. **King Promotion**
   - RED piece promotion at row 7
   - BLACK piece promotion at row 0
   - No promotion for pieces not at opposite end
   - No promotion for already kinged pieces

5. **Game Outcome Detection**
   - Win detection when opponent has no pieces
   - Loss detection when player has no valid moves
   - Draw detection after 50 moves without capture
   - In-progress status for ongoing games
