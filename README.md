# Checkers Game

A strategic board game implementation using React, TypeScript, and Tailwind CSS.

## 🧪 Testing

The project includes comprehensive test coverage:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui
```

Test coverage includes:
- ✅ Unit tests for all core logic
- ✅ Integration tests for game flow
- ✅ End-to-end tests for complete scenarios
- ✅ Edge case testing (multi-jumps, king promotions, draws)

## 📁 Project Structure

```
checkers-game/
├── src/
│   ├── domain/           # Core business logic and game rules
│   │   ├── types.ts      # Core TypeScript interfaces and enums
│   │   └── index.ts      # Domain layer exports
│   ├── application/      # Game controllers and state management
│   │   └── index.ts      # Application layer exports
│   ├── presentation/     # React components and UI logic
│   │   └── index.ts      # Presentation layer exports
│   ├── persistence/      # Save/load functionality
│   │   └── index.ts      # Persistence layer exports
│   ├── App.tsx           # Main application component
│   ├── main.tsx          # Application entry point
│   └── index.css         # Global styles with Tailwind
├── index.html            # HTML template
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── postcss.config.js     # PostCSS configuration
```

## Core Type Definitions

The project includes the following core types defined in `src/domain/types.ts`:

- **Position**: Represents a position on the game board
- **PlayerColor**: Enum for RED and BLACK players
- **Piece**: Represents a game piece with position and king status
- **GameStatus**: Enum for game states (NOT_STARTED, IN_PROGRESS, RED_WINS, BLACK_WINS, DRAW)
- **Move**: Represents a move with captured pieces and metadata
- **GameState**: Complete game state including board, pieces, and history
- **GameMode**: Enum for HUMAN_VS_HUMAN and HUMAN_VS_AI
- **AIDifficulty**: Enum for EASY, MEDIUM, and HARD difficulty levels
- **GameConfig**: Configuration for starting a new game
- **MoveResult**: Result of a move attempt
- **GameError**: Custom error class for game-related errors
- **UserFeedback**: User feedback message structure

## 📸 Screenshots

*(Add your screenshots here after deployment)*

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Technology Stack

- **React 18**: UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing

## Development

The project follows a layered architecture:

1. **Domain Layer**: Core game logic, rules, and type definitions
2. **Application Layer**: Game controllers and state management
3. **Presentation Layer**: React components and UI
4. **Persistence Layer**: Save/load functionality

## Requirements

This implementation addresses the following requirements:
- Requirement 1.2: Game initialization with opponent selection
- Requirement 1.4: Player identifier assignment

## Next Steps

Continue with task 2 to implement the domain layer game state model.


## 🎯 Game Rules

### Basic Rules
- Players alternate turns moving their pieces diagonally
- Regular pieces can only move forward
- Kings (promoted pieces) can move both forward and backward
- Captures are mandatory when available
- Multiple jumps must be completed in a single turn

### Winning Conditions
- Capture all opponent's pieces
- Block opponent so they have no valid moves

### Draw Conditions
- 50 moves without a capture (50-move rule)

## 🤖 AI Difficulty Levels

- **Easy**: Quick moves, basic strategy (depth 2)
- **Medium**: Balanced gameplay, moderate thinking (depth 4)
- **Hard**: Strategic play, deeper analysis (depth 6)

## 🛠️ Built With

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Vitest** - Testing framework
- **Minimax Algorithm** - AI opponent logic

## 📊 Architecture

The project follows clean architecture principles:

- **Domain Layer**: Core game logic, rules engine, AI engine
- **Application Layer**: Game controller, state management
- **Persistence Layer**: Save/load functionality
- **Presentation Layer**: React components and UI

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built following EARS (Easy Approach to Requirements Syntax) methodology
- Implements INCOSE requirements quality standards
- Uses Minimax algorithm with alpha-beta pruning for AI

## 📧 Contact

Project Link: [https://github.com/yourusername/checkers-game](https://github.com/yourusername/checkers-game)

## 🚀 Deployment

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/checkers-game)

### Deploy to Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/yourusername/checkers-game)

### Manual Deployment

```bash
# Build the project
npm run build

# The dist folder contains the production build
# Upload the contents to your hosting provider
```

## 📈 Roadmap

- [ ] Online multiplayer support
- [ ] Game replay functionality
- [ ] Tournament mode
- [ ] Custom board themes
- [ ] Sound effects and animations
- [ ] Mobile app version

---

Made with ❤️ using React and TypeScript
