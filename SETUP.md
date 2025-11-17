# Setup Instructions

## Installation Steps

Since Node.js and npm are required but not currently available in your environment, follow these steps:

### 1. Install Node.js

Download and install Node.js from: https://nodejs.org/

Recommended version: Node.js 18 LTS or higher

### 2. Install Dependencies

Once Node.js is installed, open a terminal in the `checkers-game` directory and run:

```bash
npm install
```

This will install all required dependencies including:
- React and React DOM
- TypeScript
- Vite
- Tailwind CSS
- All development dependencies

### 3. Start Development Server

After installation completes, start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 4. Verify Setup

You should see:
- A "Checkers Game" heading
- A counter button that increments when clicked
- Tailwind CSS styling applied (blue button, gray background)

This confirms that:
- React is working correctly
- TypeScript compilation is successful
- Tailwind CSS is configured properly
- Vite dev server is running

## Project Structure Verification

The following directory structure has been created:

```
checkers-game/
├── src/
│   ├── domain/           ✓ Core types and interfaces
│   ├── application/      ✓ Ready for game controllers
│   ├── presentation/     ✓ Ready for React components
│   └── persistence/      ✓ Ready for save/load logic
├── Configuration files   ✓ All configs in place
└── README.md            ✓ Documentation
```

## Next Steps

After verifying the setup works:
1. Proceed to Task 2: Implement domain layer - Game State Model
2. Continue with subsequent tasks in the implementation plan

## Troubleshooting

If you encounter issues:

1. **Module not found errors**: Run `npm install` again
2. **Port already in use**: Change port in `vite.config.ts` or stop other services
3. **TypeScript errors**: Ensure all dependencies are installed
4. **Tailwind not working**: Verify `postcss.config.js` and `tailwind.config.js` exist

## Task 1 Completion

✅ React + TypeScript project initialized with Vite
✅ Directory structure created (domain, application, presentation, persistence)
✅ Core TypeScript interfaces and enums defined
✅ Tailwind CSS configured with PostCSS
✅ All configuration files in place
✅ Requirements 1.2 and 1.4 addressed
