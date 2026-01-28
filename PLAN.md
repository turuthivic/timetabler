# Kenyan High School Timetabling Software - Detailed Development Plan

**Product**: Commercial desktop application for Kenyan secondary schools
**Timeline**: 2-3 months (10 iterations + pilot)
**Tech Stack**: Bun + Electron + TypeScript + React + SQLite
**Go-to-Market**: Pilot with 1-2 schools first

---

## Iteration 0: Project Setup (Week 0 - 1 week)

**Goal**: Development environment setup

- [ ] Initialize Bun project (`bun init`)
- [ ] Install dependencies: Electron, React, TypeScript, Tailwind, better-sqlite3, Vitest
- [ ] Configure TypeScript (strict mode)
- [ ] Set up Vitest for testing
- [ ] Configure ESLint + Prettier
- [ ] Set up basic Electron shell (opens window)
- [ ] Create project folder structure
- [ ] Set up Git + .gitignore
- [ ] Create documentation folders (docs/iterations/)
- [ ] Test: `bun install` works
- [ ] Test: `bun run dev` launches Electron with "Hello World"
- [ ] Test: `bun test` runs
- [ ] Create `docs/iterations/ITER-00-SETUP.md`
- [ ] Create `docs/ARCHITECTURE.md` (skeleton)

**Success**: ✅ Dev environment functional, Electron launches

---

## Iteration 1: Database Schema & Data Models (Week 1-2 - 1 week)

**Branch**: `feat/iter-01-database-setup`

### TypeScript Models
- [ ] Create `src/shared/models/Class.ts`
- [ ] Create `src/shared/models/Subject.ts`
- [ ] Create `src/shared/models/Teacher.ts`
- [ ] Create `src/shared/models/Venue.ts`
- [ ] Create `src/shared/models/TimeSlot.ts`
- [ ] Create `src/shared/models/TimetableEntry.ts`
- [ ] Create `src/shared/models/SubjectAllocation.ts`
- [ ] Create `src/shared/models/Timetable.ts`

### Database
- [ ] Create `src/main/database/schema.ts` (SQLite schema)
- [ ] Create `src/main/database/operations.ts` (CRUD functions)
- [ ] Implement CRUD for Classes
- [ ] Implement CRUD for Teachers
- [ ] Implement CRUD for Subjects
- [ ] Implement CRUD for Venues
- [ ] Implement CRUD for SubjectAllocations
- [ ] Implement CRUD for TimetableEntries
- [ ] Implement CRUD for Timetables

### Seed Data (Maplewood Secondary School)
- [ ] Create `scripts/seed-database.ts`
- [ ] Add 8 classes (Forms 1-4, Streams A-B)
- [ ] Add 12 subjects (Math, English, Kiswahili, Bio, Chem, Phy, His, Geo, CRE, Bus, Com, PE)
- [ ] Add 15 teachers with subject assignments
- [ ] Add 10 venues (6 classrooms + 4 labs)
- [ ] Add subject allocations for all classes

### IPC Communication
- [ ] Create `src/main/ipc/database-handlers.ts`
- [ ] Expose all CRUD operations via IPC
- [ ] Type-safe IPC with proper error handling

### Testing
- [ ] Unit tests for each CRUD operation
- [ ] Test foreign key constraints
- [ ] Test seed data script
- [ ] Test IPC handlers from renderer
- [ ] Manual: Inspect DB with SQLite browser

### Documentation
- [ ] Create `docs/iterations/ITER-01-DATABASE.md`
- [ ] Update `docs/ARCHITECTURE.md` (database section)

**Success**: ✅ Database works, seed data loads, IPC communication functional

---

## Iteration 2: Random Assignment Algorithm (Week 2-3 - 1 week)

**Branch**: `feat/iter-02-random-assignment`

### Algorithm
- [ ] Create `src/renderer/services/timetableEngine.ts`
- [ ] Implement time slot generation (Mon-Fri, Periods 1-8)
- [ ] Implement random lesson assignment
- [ ] Save generated timetable to database

### Conflict Detection
- [ ] Create `src/renderer/services/validator.ts`
- [ ] Implement `detectTeacherConflicts()`
- [ ] Implement `detectClassConflicts()`
- [ ] Implement `detectVenueConflicts()`
- [ ] Implement `detectVenueMismatches()` (lab subjects in regular classrooms, etc.)
- [ ] Implement `validateTimetable()` (runs all checks)

### CLI Tool
- [ ] Create `scripts/generate-timetable.ts`
- [ ] Load seed data
- [ ] Run random assignment
- [ ] Detect and print conflicts summary

### Testing
- [ ] Unit test: Time slot generation (should create 40 slots)
- [ ] Unit test: Conflict detection with known conflicts
- [ ] Integration test: Run random assignment, verify conflicts exist
- [ ] Snapshot test: Save generated timetable
- [ ] Manual: Run CLI, verify output shows conflicts

### Documentation
- [ ] Create `docs/iterations/ITER-02-RANDOM.md`
- [ ] Create `docs/ALGORITHM.md` (start documenting algorithm evolution)
- [ ] Create `docs/TEST_CASES.md`

**Success**: ✅ Random timetable generated (with many conflicts), baseline established

---

## Iteration 3: Greedy Algorithm with Conflict Avoidance (Week 3-4 - 1 week)

**Branch**: `feat/iter-03-greedy-algorithm`

### Algorithm
- [ ] Implement allocation sorting (most constrained first)
- [ ] Implement `isSlotValid()` - check constraints before assigning
- [ ] Implement greedy algorithm in `timetableEngine.ts`
- [ ] Handle unassigned lessons gracefully

### Testing
- [ ] Unit test: Constraint checking for each conflict type
- [ ] Unit test: Sorting logic
- [ ] Integration test: Greedy on Maplewood data
- [ ] Compare: Count conflicts (Random vs Greedy)
- [ ] Snapshot: Save greedy timetable
- [ ] Manual: Verify significantly fewer conflicts

### Documentation
- [ ] Create `docs/iterations/ITER-03-GREEDY.md`
- [ ] Update `docs/ALGORITHM.md` (greedy section)
- [ ] Update `docs/TEST_CASES.md`

**Success**: ✅ Greedy produces < 10% conflicts (vs ~50% random)

---

## Iteration 4: Backtracking Algorithm (Week 4-6 - 1.5 weeks)

**Branch**: `feat/iter-04-backtracking`

### Algorithm
- [ ] Create `BacktrackingSolver` class
- [ ] Implement backtracking logic
- [ ] Add undo mechanism for assignments
- [ ] Limit backtracking depth (max 3 levels)
- [ ] Add timeout (max 30 seconds)
- [ ] Cache valid slots to avoid recalculation
- [ ] Return stats (time, backtracks, attempts)

### Testing
- [ ] Unit test: Backtracking with small dataset
- [ ] Integration test: Full backtracking on Maplewood
- [ ] Performance test: Measure generation time (< 30s)
- [ ] Stress test: Oversubscribed dataset
- [ ] Compare: Greedy vs Backtracking (count unassigned)
- [ ] Manual: Verify 100% assignment, zero conflicts

### Documentation
- [ ] Create `docs/iterations/ITER-04-BACKTRACKING.md`
- [ ] Update `docs/ALGORITHM.md` (backtracking + complexity analysis)

**Success**: ✅ 95-100% lessons assigned, zero hard conflicts, < 30s generation

---

## Iteration 5: Heuristics & Soft Constraints (Week 6-7 - 1 week)

**Branch**: `feat/iter-05-heuristics-soft-constraints`

### Soft Constraints
- [ ] Implement slot scoring system
- [ ] Even distribution (spread subjects across week)
- [ ] Heavy subjects in morning (Math/Sciences in periods 1-4)
- [ ] Minimize free periods
- [ ] Double periods for labs (2 consecutive periods)

### Kenyan Features
- [ ] Games periods (Wed & Fri, Period 8 for PE)
- [ ] CRE/IRE simultaneous scheduling
- [ ] Practical-theory pairing (same day)
- [ ] Create `KenyanConstraints` class

### Heuristics
- [ ] Most Constrained Variable (MCV)
- [ ] Least Constraining Value (LCV)
- [ ] Forward checking

### Testing
- [ ] Unit test: Slot scoring function
- [ ] Unit test: Each soft constraint
- [ ] Unit test: Kenyan constraints
- [ ] Integration test: Full generation with soft constraints
- [ ] Quality metrics: Distribution score, morning %, free periods
- [ ] Manual: Verify Math/Sciences in morning, PE on Wed/Fri
- [ ] Compare: Iteration 4 vs 5 (quality improvement)

### Documentation
- [ ] Create `docs/iterations/ITER-05-HEURISTICS.md`
- [ ] Update `docs/ALGORITHM.md` (soft constraints)
- [ ] Update `docs/TEST_CASES.md` (quality tests)

**Success**: ✅ Distribution score > 80, Math/Sciences > 70% morning, PE on Wed/Fri

---

## Iteration 6: Electron UI Shell & Timetable Display (Week 7-9 - 1.5 weeks)

**Branch**: `feat/iter-06-electron-ui`

### React Setup
- [ ] Set up React Router
- [ ] Create layout with sidebar navigation
- [ ] Create Dashboard page
- [ ] Create Generate page
- [ ] Create View Timetable page
- [ ] Set up Tailwind CSS

### Timetable Grid
- [ ] Create `TimetableGrid.tsx` component
- [ ] Grid layout (Rows: Periods, Cols: Days)
- [ ] Show subject, teacher, venue in cells
- [ ] Color-code by subject
- [ ] Handle double periods (merged cells)
- [ ] Class view (single class timetable)
- [ ] Teacher view (single teacher timetable)
- [ ] Master view (all classes side-by-side)
- [ ] Responsive design

### State Management
- [ ] Set up Zustand store
- [ ] Create timetable store (load, generate)
- [ ] Connect to IPC for database queries

### Testing
- [ ] Unit test: Grid rendering with sample data
- [ ] Integration test: Load timetable from DB, render
- [ ] Visual test: Screenshot comparison (Playwright)
- [ ] Manual: Click through UI, test all views
- [ ] Manual: Check responsive design

### Documentation
- [ ] Create `docs/iterations/ITER-06-UI.md`
- [ ] Update `docs/ARCHITECTURE.md` (UI architecture)
- [ ] Add UI mockups/screenshots

**Success**: ✅ Timetable displays correctly, all views work, visually appealing

---

## Iteration 7: Data Management UI (Week 9-10 - 1 week)

**Branch**: `feat/iter-07-data-management`

### Forms
- [ ] Create Classes form (Form, Stream, student count, class teacher)
- [ ] Create Teachers form (name, email, max lessons, subjects)
- [ ] Create Subjects form (name, code, lessons/week, lab, double period)
- [ ] Create Venues form (name, type, capacity)
- [ ] Create Subject Allocations form (class, subject, teacher, lessons/week)
- [ ] Add validation for all forms

### List Views
- [ ] Classes list with search/filter
- [ ] Teachers list with search/filter
- [ ] Subjects list with search/filter
- [ ] Venues list with search/filter
- [ ] Allocations list with search/filter
- [ ] Add edit/delete actions

### Import/Export
- [ ] Export all data to JSON
- [ ] Import from JSON
- [ ] Export to CSV (classes, teachers, subjects)
- [ ] Import from CSV

### UI/UX
- [ ] Form validation with error messages
- [ ] Confirmation dialogs for delete
- [ ] Toast notifications (success/error)
- [ ] Loading states

### Testing
- [ ] Unit test: Form validation logic
- [ ] Integration test: CRUD for each entity
- [ ] Integration test: Import/export JSON
- [ ] Manual: Fill forms, verify data saved
- [ ] Manual: Test validation errors

### Documentation
- [ ] Create `docs/iterations/ITER-07-DATA-MANAGEMENT.md`
- [ ] User guide: How to input school data

**Success**: ✅ Can manage all data via UI, validation works, import/export functional

---

## Iteration 8: Manual Timetable Editing (Week 10-12 - 1.5 weeks)

**Branch**: `feat/iter-08-manual-editing`

### Edit Interface
- [ ] Click lesson → show edit modal
- [ ] Change time slot dropdown
- [ ] Validate new slot (show conflicts)
- [ ] Save changes to database

### Drag & Drop
- [ ] Implement drag-and-drop for lessons
- [ ] Show valid drop zones
- [ ] Show conflict warnings on drop
- [ ] Swap feature (drag onto another lesson)

### Lock Feature
- [ ] Right-click lesson → Lock/Unlock
- [ ] Visual indicator for locked lessons
- [ ] Regeneration preserves locked lessons

### Undo/Redo
- [ ] Implement history stack
- [ ] Undo button (Cmd+Z / Ctrl+Z)
- [ ] Redo button (Cmd+Shift+Z / Ctrl+Y)

### Conflict Detection
- [ ] Real-time conflict detection during drag
- [ ] Re-validate after edit
- [ ] Highlight conflicting lessons in red
- [ ] Conflict panel with details

### Testing
- [ ] Unit test: Conflict detection after edit
- [ ] Unit test: Undo/redo stack
- [ ] Integration test: Move lesson, verify DB updated
- [ ] Integration test: Lock lesson, regenerate, verify preserved
- [ ] Manual: Drag-drop testing
- [ ] Manual: Test conflict warnings

### Documentation
- [ ] Create `docs/iterations/ITER-08-MANUAL-EDITING.md`
- [ ] User guide: How to manually adjust timetables

**Success**: ✅ Manual editing works, drag-drop smooth, undo/redo functional, lock feature works

---

## Iteration 9: Reports & Export (Week 12-13 - 1 week)

**Branch**: `feat/iter-09-reports-export`

### PDF Export
- [ ] Install Puppeteer
- [ ] Create PDF template for class timetable
- [ ] Create PDF template for teacher timetable
- [ ] A4 format with header/footer
- [ ] School logo support (user upload)
- [ ] Export button in UI

### Excel Export
- [ ] Install `xlsx` library
- [ ] Export class timetables to Excel
- [ ] Export teacher timetables to Excel
- [ ] Format with borders, colors, headers

### Reports
- [ ] Teacher workload report (total lessons, overloaded, underutilized)
- [ ] Venue utilization report (usage %, peak hours, idle periods)
- [ ] Distribution report (lessons per day)

### Print Styling
- [ ] Hide navigation/buttons when printing
- [ ] Page breaks between timetables
- [ ] High contrast for B&W printing

### Testing
- [ ] Integration test: Generate PDF, verify created
- [ ] Integration test: Generate Excel, verify readable
- [ ] Manual: Open exported PDF, check formatting
- [ ] Manual: Open exported Excel, verify data
- [ ] Manual: Print from browser

### Documentation
- [ ] Create `docs/iterations/ITER-09-REPORTS.md`
- [ ] User guide: How to export and print

**Success**: ✅ PDF/Excel export works, reports accurate, printable

---

## Iteration 10: Polish, Testing & Deployment (Week 13-14 - 1 week)

**Branch**: `feat/iter-10-polish`

### UI Polish
- [ ] Loading spinners during generation
- [ ] Progress bar for long operations
- [ ] Success/error toasts
- [ ] Empty states (when no data)
- [ ] Keyboard shortcuts
- [ ] Accessibility (ARIA labels, keyboard navigation)

### Comprehensive Testing
- [ ] Full regression test suite
- [ ] E2E test: New school setup → generation → export
- [ ] Performance test: Large school (20 classes, 50 teachers)
- [ ] Stress test: Oversubscribed timetable
- [ ] Cross-platform test: Windows, macOS, Linux
- [ ] User acceptance test with pilot school

### Performance Optimization
- [ ] Profile generation algorithm
- [ ] Optimize database queries (indexes, prepared statements)
- [ ] Lazy load data in UI
- [ ] Virtualize long lists (if needed)

### Documentation
- [ ] User Manual (complete guide for school admins)
- [ ] Quick Start Guide (5-minute setup)
- [ ] Troubleshooting (common issues)
- [ ] API Documentation (for developers)

### Build & Deploy
- [ ] Configure electron-builder
- [ ] Create Windows installer (.exe)
- [ ] Create macOS installer (.dmg)
- [ ] Create Linux installer (.AppImage)
- [ ] Code signing (optional)
- [ ] Version tagging (v1.0.0)
- [ ] Release notes

### Pilot Preparation
- [ ] Onboarding checklist for schools
- [ ] Support contact information
- [ ] Feedback form/survey
- [ ] Issue tracking setup (GitHub Issues)

### Documentation
- [ ] Create `docs/iterations/ITER-10-POLISH.md`
- [ ] Complete user manual
- [ ] Developer documentation

**Success**: ✅ Production-ready, installers work, comprehensive docs, ready for pilot

---

## Post-Iteration 10: Pilot & Feedback (Week 15+)

- [ ] Deploy to 1-2 pilot schools
- [ ] Collect feedback via survey
- [ ] Fix critical bugs
- [ ] Iterate based on real-world usage
- [ ] Prepare for wider commercial launch

---

## Success Metrics

### Technical
- [ ] Timetable generation success rate: 95%+
- [ ] Generation time: < 30 seconds for 8-16 classes
- [ ] Hard constraint violations: 0
- [ ] Soft constraint satisfaction: 80%+
- [ ] Test coverage: 80%+
- [ ] Bug count after pilot: < 10 critical bugs

### User
- [ ] Setup time for new school: < 2 hours
- [ ] User satisfaction (pilot): 8/10+
- [ ] Must-have feature requests: < 5
- [ ] Manual adjustments needed: < 10% of lessons
- [ ] Time saved vs manual: 90%+

### Business
- [ ] Pilot schools willing to pay: 80%+
- [ ] Pilot schools willing to recommend: 80%+
- [ ] NPS (Net Promoter Score): 50+

---

## Test Data: Maplewood Secondary School

**Classes**: 8 (Forms 1-4, Streams A-B)
**Subjects**: 12 (Math, English, Kiswahili, Bio, Chem, Physics, History, Geography, CRE, Business, Computer, PE)
**Teachers**: 15
**Venues**: 10 (6 classrooms + 4 labs)
**Time**: Mon-Fri, 8 periods/day, 40 min/period

---

## Git Workflow

- **Main branch**: Always deployable
- **Feature branches**: `feat/iter-XX-description`
- **Merge strategy**: Squash merge to main after testing
- **Tagging**: v0.1.0, v0.2.0, ..., v1.0.0

---

## Future Roadmap (Post-v1.0)

### v1.1
- User authentication and roles
- Multiple terms per year
- Student enrollment and individual timetables

### v1.2
- Cloud backup and sync
- Multi-device access
- Collaboration features

### v2.0
- Multi-school support
- Advanced analytics
- Mobile app (view-only)
- API for integrations

---

## Notes

- Use `bun install` for dependencies
- Use `bun run dev` to start development
- Use `better-sqlite3` (Bun-compatible)
- Each iteration is 1-2 weeks
- Test thoroughly before merging to main
- Document everything
