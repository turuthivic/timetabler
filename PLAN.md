# Kenyan High School Timetabling Software - Detailed Development Plan

**Product**: Commercial desktop application for Kenyan secondary schools
**Timeline**:
- v1.0: 2-3 months (Iterations 0-9 + pilot)
- v1.1: +1.5 months (Iterations 10-12, daily operations)
- v1.2: +2 months (Iterations 13-15, advanced scheduling)
**Tech Stack**: Electron + TypeScript + React + SQLite (better-sqlite3) + Vite
**Go-to-Market**: Pilot with 1-2 schools first

---

## Iteration 0: Project Setup (Week 0 - 1 week) ✅ COMPLETE

**Goal**: Development environment setup

- [x] Initialize Bun project (`bun init`)
- [x] Install dependencies: Electron, React, TypeScript, Tailwind, better-sqlite3, Vitest
- [x] Configure TypeScript (strict mode)
- [x] Set up Vitest for testing
- [x] Configure ESLint + Prettier
- [x] Set up basic Electron shell (opens window)
- [x] Create project folder structure
- [x] Set up Git + .gitignore
- [x] Create documentation folders (docs/iterations/)
- [x] Test: `bun install` works
- [x] Test: `bun run dev` launches Electron with "Hello World"
- [x] Test: `bun test` runs
- [x] Create `docs/iterations/ITER-00-SETUP.md`
- [x] Create `docs/ARCHITECTURE.md` (skeleton)

**Success**: ✅ Dev environment functional, Electron launches

---

## Iteration 1: Database Schema & Data Models (Week 1-2 - 1 week) ✅ COMPLETE

**Branch**: `feat/iter-01-database-setup`

### TypeScript Models
- [x] Created `src/shared/types.ts` (all models in single file)
  - SchoolClass, Subject, Teacher, Venue, TimeSlot, TimetableEntry, SubjectAllocation, Timetable
  - Create/Update types, View types (joined data), Constants

### Database
- [x] Create `src/main/database/schema.ts` (SQLite schema)
- [x] Create `src/main/database/operations.ts` (CRUD functions)
- [x] Implement CRUD for Classes, Teachers, Subjects, Venues, SubjectAllocations, TimetableEntries, Timetables

### Seed Data (Maplewood Secondary School)
- [x] Create `scripts/seed-database.ts`
- [x] 8 classes, 12 subjects, 15 teachers, 11 venues, 86 allocations

### IPC Communication
- [x] Create `src/main/ipc/database-handlers.ts`
- [x] Create `src/preload/index.ts` (typed bridge)

### Testing
- [x] 41 unit tests passing (schema, CRUD, seed data, constraints)

**Success**: ✅ Database works, seed data loads, IPC communication functional

---

## Iteration 2: Electron UI Shell & Data Management (Week 2-4 - 1.5 weeks) ✅ COMPLETE

**Branch**: `feat/iter-01-database-setup` (continued)

**Goal**: Working Electron app with sidebar navigation and CRUD pages for all school data

### React Setup
- [x] Set up React Router (HashRouter for Electron compatibility)
- [x] Create layout with sidebar navigation (Layout.tsx + Sidebar.tsx)
- [x] Create Dashboard page (stat cards with entity counts)
- [x] Set up Tailwind CSS
- [x] Set up Zustand stores (6 stores: class, subject, teacher, venue, allocation, toast)
- [x] Connect to IPC for database queries (stores wrap window.electronAPI)

### Data Management Pages
- [x] **Classes page**: DataTable + modal create/edit form
- [x] **Subjects page**: DataTable + modal create/edit form (lab type, PIMU)
- [x] **Teachers page**: DataTable + modal create/edit form + subject assignment modal
- [x] **Venues page**: DataTable + modal create/edit form (7 venue types)
- [x] **Allocations page**: DataTable + modal create/edit form (joined view)

### UI/UX
- [x] HTML form validation (required, min/max)
- [x] Confirmation dialogs for delete (ConfirmDialog component)
- [x] Toast notifications with auto-dismiss (ToastContainer + useToastStore)
- [x] Loading states
- [x] Empty states (Empty component)
- [x] Search/filter on all list views (DataTable with search + column sort)

### Shared UI Components
- [x] DataTable.tsx (sortable, filterable, generic)
- [x] Modal.tsx (portal-based, Escape key)
- [x] ConfirmDialog.tsx
- [x] Toast.tsx + slide-in animation

### Build Pipeline
- [x] Created `tsconfig.main.json` (CommonJS output for Electron main + preload)
- [x] Removed `"type": "module"` from package.json (Electron needs CJS)
- [x] Updated dev/build scripts to compile main process before launching

**Success**: ✅ UI renders in browser, all pages accessible, Vite + main process build passes

---

## Iteration 3: Random Assignment Algorithm + Timetable Display (Week 4-6 - 1.5 weeks) ✅ COMPLETE

**Branch**: `feat/iter-01-database-setup` (continued)

**Goal**: Baseline random algorithm with timetable grid visualization and conflict detection

### Algorithm
- [x] Create `src/renderer/src/services/timetableEngine.ts`
- [x] `generateTimeSlots()` — generates 40 slots (Mon-Fri x Periods 1-8)
- [x] `generateRandomTimetable()` — Fisher-Yates shuffle, random assignment with venue matching
- [x] Checks class/teacher/venue availability per slot
- [x] Lab subject venue matching (assigns to correct lab type)
- [x] Returns entries + unassigned list + stats

### Conflict Detection
- [x] Create `src/renderer/src/services/validator.ts`
- [x] `detectTeacherConflicts()` — same teacher, same slot
- [x] `detectClassConflicts()` — same class, same slot
- [x] `detectVenueConflicts()` — same venue, same slot
- [x] `detectVenueMismatches()` — lab subjects in wrong venue type
- [x] `validateTimetable()` — runs all checks, returns summary

### Timetable Grid Component
- [x] Create `TimetableGrid.tsx` component
- [x] Grid layout (Rows: Periods, Cols: Days) with break/lunch rows
- [x] Show subject code, teacher, venue in cells
- [x] Color-coded by subject (12-color palette)
- [x] Class view (single class timetable)
- [x] Teacher view (single teacher timetable)
- [x] Master view (all entries)
- [x] Conflict slots highlighted with red ring

### Generate Page
- [x] Create `GeneratePage.tsx` with "Generate Timetable" button
- [x] Stats cards: total/assigned/unassigned/conflicts
- [x] Conflict details panel (collapsible list)
- [x] Unassigned lessons panel
- [x] View mode selector (class/teacher/master) with entity dropdown
- [x] Creates timetable record, bulk-creates entries via IPC

### Build Pipeline Fix
- [x] Created `tsconfig.main.json` for Electron main process (CommonJS)
- [x] Removed `"type": "module"` from package.json
- [x] Converted postcss/tailwind configs to CJS
- [x] Updated dev/build scripts

**Success**: ✅ Random timetable generated, displayed in grid, conflicts visible

---

## Iteration 4: Greedy Algorithm with Conflict Avoidance (Week 6-7 - 1 week) ✅ COMPLETE

**Branch**: `feat/iter-01-database-setup` (continued)

### Algorithm
- [x] Implement allocation sorting (most constrained first - MCV heuristic)
- [x] Implement `isSlotValid()` - check constraints before assigning
- [x] Implement greedy algorithm in `timetableEngine.ts`
- [x] Handle unassigned lessons gracefully

### Testing
- [x] Unit test: Constraint checking for each conflict type
- [x] Unit test: Sorting logic
- [x] Integration test: Greedy on Maplewood data
- [x] Compare: Count conflicts (Random vs Greedy)
- [x] Manual: Verify significantly fewer conflicts in grid view

### Documentation
- [ ] Create `docs/iterations/ITER-04-GREEDY.md`
- [ ] Update `docs/ALGORITHM.md` (greedy section)

**Success**: ✅ Greedy produces < 10% conflicts (vs ~50% random), visible improvement in UI

---

## Iteration 5: Backtracking Algorithm (Week 7-9 - 1.5 weeks) ✅ COMPLETE

**Branch**: `feat/iter-01-database-setup` (continued)

### Algorithm
- [x] Create `BacktrackingSolver` class
- [x] Implement backtracking logic
- [x] Add undo mechanism for assignments (cloneContext, removeFromContext)
- [x] Limit backtracking depth (max 3 levels)
- [x] Add timeout (max 30 seconds)
- [x] Cache valid slots to avoid recalculation
- [x] Return stats (time, backtracks, maxDepthReached, timedOut)

### Graceful Degradation (Impossible Scenarios)
- [x] Detect when 100% assignment is impossible
- [x] Return best partial solution (maximize assigned lessons)
- [x] Generate `ConflictReport` with:
  - [x] Unassigned lessons list with reasons
  - [x] Oversubscribed teachers (demand > availability)
  - [x] Oversubscribed venues (demand > capacity)
  - [x] Suggested fixes (add teacher, reduce lessons, etc.)
- [x] Implement `analyzeInfeasibility()` helper
- [x] Allow user to proceed with partial solution + manual fixes (UI shows suggested fixes)

### Testing
- [x] Unit test: Backtracking with small dataset
- [x] Integration test: Full backtracking on Maplewood
- [x] Performance test: Measure generation time (< 30s)
- [x] Stress test: Oversubscribed dataset (infeasibility analysis tests)
- [x] Compare: Greedy vs Backtracking (count unassigned)
- [ ] Manual: Verify 100% assignment, zero conflicts

### Documentation
- [ ] Create `docs/iterations/ITER-05-BACKTRACKING.md`
- [ ] Update `docs/ALGORITHM.md` (backtracking + complexity analysis)

**Success**: ✅ 95-100% lessons assigned, zero hard conflicts, < 30s generation

---

## Iteration 6: Heuristics & Soft Constraints (Week 9-10 - 1 week)

**Branch**: `feat/iter-06-heuristics-soft-constraints`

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

### Availability Queries (Foundation for Substitution)
- [ ] Implement `getFreeTeachers(day, period)` - teachers not scheduled
- [ ] Implement `getTeacherSchedule(teacherId)` - weekly view
- [ ] Implement `getTeacherWorkload(teacherId)` - lessons count, utilization %
- [ ] Respect teacher availability constraints in queries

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

### Documentation
- [ ] Create `docs/iterations/ITER-06-HEURISTICS.md`
- [ ] Update `docs/ALGORITHM.md` (soft constraints)

**Success**: ✅ Distribution score > 80, Math/Sciences > 70% morning, PE on Wed/Fri

---

## Iteration 7: Manual Timetable Editing (Week 10-12 - 1.5 weeks)

**Branch**: `feat/iter-07-manual-editing`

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
- [ ] Create `docs/iterations/ITER-07-MANUAL-EDITING.md`
- [ ] User guide: How to manually adjust timetables

**Success**: ✅ Manual editing works, drag-drop smooth, undo/redo functional, lock feature works

---

## Iteration 8: Reports & Export (Week 12-13 - 1 week)

**Branch**: `feat/iter-08-reports-export`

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
- [ ] Create `docs/iterations/ITER-08-REPORTS.md`
- [ ] User guide: How to export and print

**Success**: ✅ PDF/Excel export works, reports accurate, printable

---

## Iteration 9: Polish, Testing & Deployment (Week 13-14 - 1 week)

**Branch**: `feat/iter-09-polish`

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
- [ ] Create `docs/iterations/ITER-09-POLISH.md`
- [ ] Complete user manual
- [ ] Developer documentation

**Success**: ✅ Production-ready, installers work, comprehensive docs, ready for pilot

---

## Post-Iteration 9: Pilot & Feedback (Week 15+)

- [ ] Deploy to 1-2 pilot schools
- [ ] Collect feedback via survey
- [ ] Fix critical bugs
- [ ] Iterate based on real-world usage
- [ ] Prepare for wider commercial launch

---

# Version 1.1: Daily Operations (Post-Pilot)

## Iteration 10: Substitution Management - Core (v1.1 - 1.5 weeks)

**Branch**: `feat/iter-10-substitution-core`

**Goal**: Enable schools to manage daily teacher absences and find cover teachers

### Data Models
- [ ] Create `src/shared/models/Absence.ts`
  ```typescript
  interface Absence {
    id: string;
    teacherId: string;
    date: string;              // ISO date
    periods: number[];         // Which periods (empty = all day)
    reason?: 'sick' | 'training' | 'personal' | 'official' | 'other';
    reasonNote?: string;
    status: 'pending' | 'covered' | 'partially-covered' | 'cancelled';
    createdAt: string;
    createdBy: string;
  }
  ```
- [ ] Create `src/shared/models/Substitution.ts`
  ```typescript
  interface Substitution {
    id: string;
    absenceId: string;
    originalEntryId: string;   // TimetableEntry being covered
    substituteTeacherId: string;
    date: string;
    period: number;
    status: 'assigned' | 'confirmed' | 'completed' | 'cancelled';
    notes?: string;            // Instructions for substitute
    createdAt: string;
  }
  ```
- [ ] Create `src/shared/models/SubstitutionSuggestion.ts`
  ```typescript
  interface SubstitutionSuggestion {
    teacherId: string;
    teacherName: string;
    score: number;             // Higher = better fit
    reasons: string[];         // Why suggested
    warnings: string[];        // Potential issues
  }
  ```

### Database Schema
- [ ] Add `absences` table to schema
- [ ] Add `substitutions` table to schema
- [ ] Add indexes for date-based queries
- [ ] Implement CRUD for Absences
- [ ] Implement CRUD for Substitutions

### Substitute Suggestion Algorithm
- [ ] Create `src/renderer/services/substitutionEngine.ts`
- [ ] Implement `suggestSubstitutes(absenceId, period)`:
  - [ ] Filter: Must be free (not scheduled that period)
  - [ ] Filter: Must be available (respects availability matrix)
  - [ ] Score +10: Can teach the subject (subject expertise match)
  - [ ] Score +5: Low workload this week (< 80% utilized)
  - [ ] Score +3: Has taught this class before
  - [ ] Score +2: Internal teacher (vs external substitute)
  - [ ] Score -5: Already covering another class today
  - [ ] Return top 5 suggestions with scores and reasons
- [ ] Implement `getFreeTeachersForPeriod(date, period)`
- [ ] Implement `getUncoveredLessons(date)` - lessons needing subs

### IPC Handlers
- [ ] Create `src/main/ipc/substitution-handlers.ts`
- [ ] `absence:create` - Register new absence
- [ ] `absence:update` - Modify/cancel absence
- [ ] `absence:getByDate` - Get absences for a date
- [ ] `absence:getByTeacher` - Get teacher's absence history
- [ ] `substitution:suggest` - Get substitute suggestions
- [ ] `substitution:assign` - Assign a substitute
- [ ] `substitution:getByDate` - Get day's substitutions

### Testing
- [ ] Unit test: Suggestion algorithm scoring
- [ ] Unit test: Free teacher query with availability
- [ ] Integration test: Create absence → get suggestions → assign sub
- [ ] Test: Partial day absence (specific periods only)
- [ ] Test: Full day absence
- [ ] Test: No qualified substitutes available (edge case)
- [ ] Manual: Verify suggestions make sense

### Documentation
- [ ] Create `docs/iterations/ITER-10-SUBSTITUTION-CORE.md`
- [ ] Document suggestion algorithm with examples

**Success**: ✅ Can register absences, get smart suggestions, assign substitutes

---

## Iteration 11: Substitution Management - UI & Reports (v1.1 - 1.5 weeks)

**Branch**: `feat/iter-11-substitution-ui`

**Goal**: Complete UI for daily substitution workflow and reporting

### Daily Substitution View
- [ ] Create `src/renderer/pages/SubstitutionsPage.tsx`
- [ ] Date picker (defaults to today)
- [ ] Split view: Absences list | Uncovered lessons | Assigned subs
- [ ] Quick absence entry form (teacher, date, periods, reason)
- [ ] Visual status indicators (covered = green, pending = yellow, uncovered = red)

### Substitute Assignment UI
- [ ] Click uncovered lesson → show suggestions modal
- [ ] Display suggestion cards with:
  - [ ] Teacher name and photo placeholder
  - [ ] Match score and reasons (badges)
  - [ ] Warnings if any (e.g., "Already covering 2 classes today")
  - [ ] "Assign" button
- [ ] Notes field for instructions to substitute
- [ ] Confirmation dialog before assignment

### Daily Substitution Board
- [ ] Create `SubstitutionBoard.tsx` - printable daily view
- [ ] Table format: Period | Absent Teacher | Class | Subject | Substitute
- [ ] Print button with print-optimized CSS
- [ ] Large text option for notice board display
- [ ] Auto-refresh option (for digital display)

### Timetable Integration
- [ ] Show substitutions on main timetable view
- [ ] Visual indicator for substituted lessons (different color/icon)
- [ ] Tooltip showing original teacher + substitute
- [ ] Filter: "Show today's changes only"

### Reports
- [ ] Create `src/renderer/pages/SubstitutionReportsPage.tsx`
- [ ] **Absence Summary Report**:
  - [ ] By teacher: Total days absent, reasons breakdown
  - [ ] By date range: Absences per week/month
  - [ ] Absence patterns (frequent days, etc.)
- [ ] **Substitution Load Report**:
  - [ ] By teacher: How many times covered others
  - [ ] Workload fairness (distribution across teachers)
- [ ] **Coverage Report**:
  - [ ] Coverage rate % (covered vs uncovered)
  - [ ] Average time to find substitute
  - [ ] Most common uncovered subjects
- [ ] Export reports to PDF/Excel

### Notifications (In-App)
- [ ] Notification center in header
- [ ] "You have been assigned to cover..." notification
- [ ] "Uncovered lessons for today" alert for admins
- [ ] Mark as read functionality

### Testing
- [ ] Unit test: Report calculations
- [ ] Integration test: Full workflow (absence → assign → view board)
- [ ] Visual test: Print view renders correctly
- [ ] Manual: Test with multiple absences same day
- [ ] Manual: Verify reports accuracy

### Documentation
- [ ] Create `docs/iterations/ITER-11-SUBSTITUTION-UI.md`
- [ ] User guide: Daily substitution workflow
- [ ] User guide: Understanding substitution reports

**Success**: ✅ Complete daily substitution workflow, printable board, useful reports

---

## Iteration 12: Teacher Availability & Constraints UI (v1.1 - 1 week)

**Branch**: `feat/iter-12-availability-ui`

**Goal**: UI for managing teacher availability and viewing workload

### Availability Matrix Editor
- [ ] Create `AvailabilityEditor.tsx` component
- [ ] Grid: Rows = Periods (1-8), Columns = Days (Mon-Fri)
- [ ] Click to toggle: Available (green) | Unavailable (red) | Preferred (blue)
- [ ] Bulk actions: "Set all mornings available", "Clear all"
- [ ] Presets: "Full-time (all)", "Part-time MWF", "Part-time mornings"

### Teacher Profile Enhancement
- [ ] Add availability tab to teacher form
- [ ] Show current workload vs max lessons
- [ ] Show scheduled vs available slots visualization
- [ ] Contract type selection (full-time/part-time)
- [ ] Max consecutive periods setting

### Workload Dashboard
- [ ] Create `TeacherWorkloadPage.tsx`
- [ ] Table: Teacher | Assigned | Max | Utilization % | Status
- [ ] Status badges: Overloaded (red), Optimal (green), Underutilized (yellow)
- [ ] Click teacher → see their weekly schedule
- [ ] Sort by utilization, filter by department/subject

### Constraint Violations View
- [ ] Show teachers assigned outside their availability
- [ ] Show teachers exceeding max consecutive periods
- [ ] Show overloaded teachers (assigned > max)
- [ ] Quick fix suggestions

### Testing
- [ ] Unit test: Availability matrix CRUD
- [ ] Integration test: Set availability → regenerate → verify respected
- [ ] Manual: Test all availability patterns
- [ ] Manual: Verify workload calculations

### Documentation
- [ ] Create `docs/iterations/ITER-12-AVAILABILITY-UI.md`
- [ ] User guide: Setting up teacher availability

**Success**: ✅ Visual availability editing, workload visibility, constraint awareness

---

# Version 1.2: Advanced Scheduling (Future)

## Iteration 13: Multi-Week Schedules (v1.2 - 2 weeks)

**Branch**: `feat/iter-13-multi-week`

**Goal**: Support Week A/Week B alternating schedules and custom cycles

### Data Model Changes
- [ ] Add `scheduleType` to Timetable: 'weekly' | 'biweekly' | 'custom-cycle'
- [ ] Add `cycleLength` to Timetable (1 = weekly, 2 = biweekly, etc.)
- [ ] Add `weekLabel` to TimetableEntry: 'A' | 'B' | 'all' | number
- [ ] Create `CycleWeek` model for custom cycle definitions

### Algorithm Updates
- [ ] Modify `timetableEngine.ts` to generate multi-week schedules
- [ ] Constraint: Same lesson can be in different slots on different weeks
- [ ] Constraint: Total lessons across cycle must match allocation
- [ ] Example: Math 6 lessons/week → could be 3 Mon-A, 3 Tue-B, etc.

### UI Updates
- [ ] Week selector in timetable view (Week A | Week B | Both)
- [ ] Settings: Choose schedule type when creating timetable
- [ ] Visual differentiation between Week A and Week B lessons
- [ ] Combined view showing both weeks side-by-side

### Cycle Calendar
- [ ] Define which real dates are Week A vs Week B
- [ ] Handle term starts, holidays (cycle continues or resets?)
- [ ] "What week is today?" indicator

### Substitution Integration
- [ ] Substitution system aware of which week it is
- [ ] Correct timetable shown for substitution based on date

### Testing
- [ ] Unit test: Biweekly generation algorithm
- [ ] Unit test: Cycle calendar date mapping
- [ ] Integration test: Generate biweekly → view both weeks
- [ ] Manual: Verify real-world biweekly scenario

### Documentation
- [ ] Create `docs/iterations/ITER-13-MULTI-WEEK.md`
- [ ] User guide: Setting up Week A/Week B schedules

**Success**: ✅ Biweekly schedules work, correct week displayed, substitution aware

---

## Iteration 14: Mobile Web View (v1.2 - 1.5 weeks)

**Branch**: `feat/iter-14-mobile-web`

**Goal**: Teachers and students can view timetables on phones (read-only)

### Architecture Decision
- [ ] Option A: Embedded web server in Electron (localhost access)
- [ ] Option B: Export static HTML that can be hosted
- [ ] Option C: Simple local network server (school intranet)
- [ ] **Chosen approach**: [Decide based on pilot feedback]

### Web View Implementation
- [ ] Create `src/web/` directory for web-only views
- [ ] Responsive timetable grid (mobile-first)
- [ ] Teacher login (simple code/PIN, not full auth)
- [ ] View: My timetable (based on logged-in teacher)
- [ ] View: Today's substitutions
- [ ] View: Class timetables (select class)

### Mobile Optimizations
- [ ] Touch-friendly large tap targets
- [ ] Swipe between days
- [ ] Pull-to-refresh
- [ ] Offline support (PWA service worker)
- [ ] Add to home screen prompt

### QR Code Sharing
- [ ] Generate QR code for web view URL
- [ ] QR code for specific teacher's timetable
- [ ] Print QR codes for notice board

### Testing
- [ ] Test on iOS Safari
- [ ] Test on Android Chrome
- [ ] Test offline functionality
- [ ] Test various screen sizes
- [ ] Manual: Real device testing

### Documentation
- [ ] Create `docs/iterations/ITER-14-MOBILE-WEB.md`
- [ ] User guide: Accessing timetable on phone

**Success**: ✅ Teachers can view their timetables on phones, works offline

---

## Iteration 15: Calendar Integration & Export (v1.2 - 1 week)

**Branch**: `feat/iter-15-calendar`

**Goal**: Export timetables to calendar apps

### iCal Export
- [ ] Create `src/renderer/services/calendarExport.ts`
- [ ] Generate .ics file for teacher's schedule
- [ ] Generate .ics file for class schedule
- [ ] Include: Subject, Venue, (Teacher for class view)
- [ ] Recurring events for weekly schedule
- [ ] Handle Week A/Week B with RRULE

### Google Calendar Integration
- [ ] Export URL format for Google Calendar import
- [ ] Instructions for one-click add

### Substitution Calendar Updates
- [ ] Export substitutions as calendar events
- [ ] "Cover: Math 1A, Room 5" format
- [ ] Different color/category for cover lessons

### Testing
- [ ] Test .ics import in Apple Calendar
- [ ] Test .ics import in Google Calendar
- [ ] Test .ics import in Outlook
- [ ] Verify recurring events work correctly

### Documentation
- [ ] Create `docs/iterations/ITER-15-CALENDAR.md`
- [ ] User guide: Syncing timetable with phone calendar

**Success**: ✅ Teachers can sync timetable to any calendar app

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

### Substitution Management (v1.1)
- [ ] Substitute suggestion accuracy: 80%+ (first suggestion is acceptable)
- [ ] Time to assign substitute: < 2 minutes
- [ ] Daily coverage rate: 95%+ lessons covered
- [ ] Admin time saved: 70%+ vs manual process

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

### v1.1 - Daily Operations (Iterations 10-12)
- **Substitution Management** (Iter 10-11): Absence registration, smart substitute suggestions, daily substitution board, coverage reports
- **Teacher Availability UI** (Iter 12): Visual availability editor, workload dashboard, constraint violation alerts
- Multiple terms per year
- User authentication and roles (basic)

### v1.2 - Advanced Scheduling (Iterations 13-15)
- **Multi-Week Schedules** (Iter 13): Week A/Week B, custom cycles, cycle calendar
- **Mobile Web View** (Iter 14): Read-only timetable access on phones, PWA support
- **Calendar Integration** (Iter 15): iCal export, Google Calendar sync

### v2.0 - Enterprise Features
- Multi-school support (school groups/chains)
- Cloud backup and sync
- Real-time collaboration (multiple admins)
- Advanced analytics dashboard
- REST API for integrations
- Student enrollment and individual timetables
- Exam scheduling module

---

## Notes

- Use `npm install` for dependencies (not Bun — Electron native modules require consistent Node version)
- Use `npm run dev` to start development
- Use `better-sqlite3` (Node.js/Electron-compatible; run scripts with `tsx`)
- Use `vitest` for testing
- `postinstall` script auto-rebuilds native modules for Electron
- `npm run seed` rebuilds for Node first, then seeds
- Each iteration is 1-2 weeks
- Test thoroughly before merging to main
- Document everything
