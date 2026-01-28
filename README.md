# Timetabler

**Kenyan High School Timetabling Software**

A commercial desktop application for Kenyan secondary schools to generate and manage timetables efficiently.

## Status

**Current Version**: v0.1.0 (Iteration 0 Complete)

✅ **Iteration 0**: Project Setup Complete
🚧 **Next**: Iteration 1 - Database Schema & Data Models

## Features (Planned)

- Automated timetable generation using constraint-satisfaction algorithms
- Support for Kenyan school requirements (CRE/IRE grouping, games periods, etc.)
- Manual timetable editing with conflict detection
- Multiple export formats (PDF, Excel)
- Teacher workload and venue utilization reports
- Cross-platform desktop app (Windows, macOS, Linux)

## Technology Stack

- **Runtime**: Bun + Node.js
- **Language**: TypeScript (strict mode)
- **Desktop**: Electron
- **Frontend**: React 18 + Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **State**: Zustand
- **Testing**: Vitest + Playwright

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) v1.3.7 or higher
- Node.js v18+ (for Electron)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd timetabler

# Install dependencies
bun install
```

### Development

```bash
# Start development server and Electron app
bun run dev

# Run tests
bun test

# Lint code
bun run lint

# Format code
bun run format
```

## Project Structure

```
timetabler/
├── src/
│   ├── main/              # Electron main process
│   ├── preload/           # IPC bridge
│   ├── renderer/          # React app
│   └── shared/            # Shared types/utils
├── tests/                 # Unit & integration tests
├── docs/                  # Documentation
├── scripts/               # Build scripts
└── data/                  # Sample data
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System architecture overview
- [Algorithm](docs/ALGORITHM.md) - Timetabling algorithm details
- [Test Cases](docs/TEST_CASES.md) - Test scenarios
- [Iteration 0](docs/iterations/ITER-00-SETUP.md) - Project setup

## Development Roadmap

- **Iteration 0** ✅: Project Setup
- **Iteration 1**: Database Schema & Data Models
- **Iteration 2**: Random Assignment Algorithm
- **Iteration 3**: Greedy Algorithm
- **Iteration 4**: Backtracking Algorithm
- **Iteration 5**: Heuristics & Soft Constraints
- **Iteration 6**: Electron UI Shell
- **Iteration 7**: Data Management UI
- **Iteration 8**: Manual Editing
- **Iteration 9**: Reports & Export
- **Iteration 10**: Polish & Deployment

## Testing

```bash
# Run all tests
bun test

# Run tests in watch mode
bun run test:watch

# Open test UI
bun run test:ui

# Check code coverage
bun test -- --coverage
```

## Building

```bash
# Build renderer
bun run build

# Package Electron app
bun run build:electron
```

## License

Commercial software - All rights reserved

## Target Users

Kenyan secondary schools looking to:
- Automate timetable generation
- Reduce manual timetabling effort by 90%
- Ensure conflict-free timetables
- Generate professional reports

## Support

For issues and feature requests, please see the project's issue tracker.

---

**Built with ❤️ for Kenyan Schools**
