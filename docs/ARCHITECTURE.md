# Timetabler Architecture

## Overview

Timetabler is a desktop application for Kenyan secondary schools to generate and manage timetables. It is built as an Electron application with a React frontend and SQLite database.

## Technology Stack

### Runtime & Language
- **Bun**: JavaScript runtime and package manager
- **TypeScript**: Primary language (strict mode enabled)
- **Node.js**: For Electron compatibility

### Desktop Framework
- **Electron**: Cross-platform desktop application framework
- **Main Process**: Node.js environment for system access
- **Renderer Process**: Chromium environment for UI
- **Preload Script**: Secure IPC bridge between main and renderer

### Frontend
- **React 18**: UI framework with hooks
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **Zustand**: Lightweight state management

### Database
- **better-sqlite3**: Embedded SQLite database
- **Synchronous API**: Simpler than async for desktop apps
- **No external database server required**

### Testing
- **Vitest**: Unit testing framework
- **Playwright** (planned): End-to-end testing
- **Manual Testing**: Critical for timetable validation

### Code Quality
- **ESLint**: TypeScript and React linting
- **Prettier**: Code formatting
- **Strict TypeScript**: No `any` types, strict null checks

## Project Structure

```
timetabler/
├── src/
│   ├── main/              # Electron main process
│   │   ├── index.ts       # Main process entry point
│   │   ├── database/      # SQLite operations (Iteration 1)
│   │   └── ipc/           # IPC handlers (Iteration 1)
│   ├── preload/           # Preload scripts
│   │   └── index.ts       # IPC bridge
│   ├── renderer/          # React application
│   │   ├── src/
│   │   │   ├── App.tsx    # Root component
│   │   │   └── main.tsx   # React entry point
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # Timetabling engine
│   │   ├── models/        # TypeScript types
│   │   ├── stores/        # Zustand state stores
│   │   ├── index.html     # HTML shell
│   │   └── index.css      # Global styles + Tailwind
│   └── shared/            # Shared types/utils between main and renderer
├── tests/
│   ├── unit/              # Unit tests
│   ├── integration/       # Integration tests
│   └── fixtures/          # Test data
├── docs/
│   ├── ARCHITECTURE.md    # This file
│   ├── ALGORITHM.md       # Timetabling algorithm details
│   ├── TEST_CASES.md      # Test scenarios
│   └── iterations/        # Per-iteration documentation
├── scripts/               # Build and utility scripts
└── data/                  # Sample school data
```

## Architecture Patterns

### Main Process (Backend)
- **Responsibility**: System access, database operations, file I/O
- **Pattern**: Service-oriented
- **IPC**: Handles requests from renderer via `ipcMain`

### Renderer Process (Frontend)
- **Responsibility**: UI rendering, user interaction
- **Pattern**: Component-based React architecture
- **State Management**: Zustand for global state
- **IPC**: Communicates with main via `window.electronAPI`

### Preload Script (Bridge)
- **Responsibility**: Secure IPC communication
- **Pattern**: Context bridge with explicit API exposure
- **Security**: Only exposes necessary methods to renderer

## Data Flow

```
User Interaction (React UI)
    ↓
Zustand Store (State Management)
    ↓
IPC Call via electronAPI (Preload Bridge)
    ↓
IPC Handler in Main Process
    ↓
Database Operations (SQLite)
    ↓
Return Data via IPC
    ↓
Update Zustand Store
    ↓
Re-render React Components
```

## Database Architecture

*(To be documented in Iteration 1)*

## Timetabling Algorithm

*(To be documented in Iterations 2-5)*

## Build Process

- **Development**: Vite dev server for hot reload
- **Production**: Electron Builder for packaging
- **Platforms**: macOS (.dmg), Windows (.exe), Linux (.AppImage)

## Security Considerations

- **Context Isolation**: Enabled (no direct Node.js access from renderer)
- **No Node Integration**: Disabled in renderer
- **Preload Script**: Whitelist-based API exposure
- **Type Safety**: TypeScript strict mode prevents runtime errors

## Performance Considerations

- **SQLite**: Embedded database for fast local access
- **React**: Virtual DOM for efficient rendering
- **Bun**: Fast package installation and builds
- **Lazy Loading**: (To be implemented) Load components on demand

## Future Architecture Considerations

- **Multi-school Support**: Separate databases per school
- **Cloud Backup**: Encrypted backups to cloud storage
- **Collaboration**: Real-time sync for multiple users
- **Mobile App**: React Native companion app (view-only)
- **Web Version**: Electron app could be adapted to web

---

**Last Updated**: Iteration 0
**Next Update**: Iteration 1 (Database Architecture)
