# Timetabler Development Guidelines

This is an Electron + React + TypeScript desktop application. Use npm and Node.js tooling (not Bun) due to Electron native module compatibility.

## Commands

- `npm install` — Install dependencies
- `npm run dev` — Start development (compiles main process, starts Vite, launches Electron)
- `npm run dev:renderer` — Start Vite only (for UI development without Electron)
- `npm run build` — Build for production
- `npm test` — Run tests (vitest)
- `npm run seed` — Seed the database with test data
- `npm run lint` — Run ESLint
- `npm run format` — Format with Prettier

## Native Module Handling

`better-sqlite3` is a native module that must be compiled for the specific Node.js version. Electron uses a different Node version than the system, so the scripts auto-rebuild as needed:

- `npm run dev` — Rebuilds for Electron, then launches
- `npm test` — Rebuilds for system Node, then runs tests
- `npm run seed` — Rebuilds for system Node, then seeds database

Manual rebuild commands:
- `npm run rebuild:electron` — Rebuild for Electron
- `npm run rebuild:node` — Rebuild for system Node

## Tech Stack

- **Electron** — Desktop framework
- **React 18** — UI framework
- **TypeScript** — Strict mode enabled
- **Vite** — Frontend bundler
- **Tailwind CSS** — Styling
- **better-sqlite3** — SQLite database (native module)
- **Zustand** — State management
- **Vitest** — Testing framework

## Project Structure

```
src/
├── main/           # Electron main process
│   ├── database/   # SQLite schema and operations
│   └── ipc/        # IPC handlers
├── preload/        # Electron preload (context bridge)
├── renderer/       # React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/   # Timetable engine, validator
│       └── stores/     # Zustand stores
└── shared/         # Shared types (used by main + renderer)
```

## Testing

Use Vitest (not Jest, not Bun test):

```ts
import { describe, it, expect } from 'vitest';

describe('example', () => {
  it('works', () => {
    expect(1 + 1).toBe(2);
  });
});
```

## Database

Uses `better-sqlite3` with synchronous API. Database operations are in `src/main/database/operations.ts`. The renderer accesses the database via IPC calls through `window.electronAPI`.

## Notes

- Use `tsx` for running TypeScript scripts directly (e.g., seed script)
- HashRouter is used for React Router (required for Electron's file:// protocol)
- Main process compiles to CommonJS (`tsconfig.main.json`)
