/**
 * SQLite Database Schema
 * Defines all tables, indexes, and constraints for the timetabling application.
 */

export const SCHEMA_SQL = `
-- Enable foreign key support
PRAGMA foreign_keys = ON;

-- ──────────────────────────────────────────────
-- Core Tables
-- ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  form INTEGER NOT NULL CHECK (form BETWEEN 1 AND 4),
  stream TEXT NOT NULL,
  students_count INTEGER NOT NULL DEFAULT 0,
  class_teacher_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (form, stream)
);

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  default_lessons_per_week INTEGER NOT NULL CHECK (default_lessons_per_week BETWEEN 1 AND 10),
  requires_lab INTEGER NOT NULL DEFAULT 0,
  lab_type TEXT CHECK (lab_type IN ('biology', 'chemistry', 'physics', 'computer') OR lab_type IS NULL),
  can_double_period INTEGER NOT NULL DEFAULT 0,
  is_pimu INTEGER NOT NULL DEFAULT 0,
  pimu_group_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS teachers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  max_lessons_per_week INTEGER NOT NULL DEFAULT 30 CHECK (max_lessons_per_week BETWEEN 1 AND 40),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS teacher_subjects (
  teacher_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  PRIMARY KEY (teacher_id, subject_id),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS venues (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('classroom', 'biology_lab', 'chemistry_lab', 'physics_lab', 'computer_lab', 'hall', 'field')),
  capacity INTEGER NOT NULL DEFAULT 40,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ──────────────────────────────────────────────
-- Allocation & Timetable Tables
-- ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS subject_allocations (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  lessons_per_week INTEGER NOT NULL CHECK (lessons_per_week BETWEEN 1 AND 10),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (class_id, subject_id),
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS timetables (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  term INTEGER NOT NULL CHECK (term BETWEEN 1 AND 3),
  year INTEGER NOT NULL CHECK (year BETWEEN 2000 AND 2100),
  is_active INTEGER NOT NULL DEFAULT 0,
  generated_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS timetable_entries (
  id TEXT PRIMARY KEY,
  timetable_id TEXT NOT NULL,
  class_id TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  venue_id TEXT NOT NULL,
  day TEXT NOT NULL CHECK (day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday')),
  period INTEGER NOT NULL CHECK (period BETWEEN 1 AND 8),
  is_double_period INTEGER NOT NULL DEFAULT 0,
  is_locked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (timetable_id) REFERENCES timetables(id) ON DELETE CASCADE,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);

-- ──────────────────────────────────────────────
-- Indexes
-- ──────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_classes_form ON classes(form);
CREATE INDEX IF NOT EXISTS idx_subjects_code ON subjects(code);
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_teacher ON teacher_subjects(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_subjects_subject ON teacher_subjects(subject_id);
CREATE INDEX IF NOT EXISTS idx_subject_allocations_class ON subject_allocations(class_id);
CREATE INDEX IF NOT EXISTS idx_subject_allocations_teacher ON subject_allocations(teacher_id);
CREATE INDEX IF NOT EXISTS idx_subject_allocations_subject ON subject_allocations(subject_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_timetable ON timetable_entries(timetable_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_class ON timetable_entries(class_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_teacher ON timetable_entries(teacher_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_venue ON timetable_entries(venue_id);
CREATE INDEX IF NOT EXISTS idx_timetable_entries_slot ON timetable_entries(timetable_id, day, period);
`;
