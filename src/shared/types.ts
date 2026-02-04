/**
 * Shared TypeScript types for the Timetabler application.
 * These types are used by both the Electron main process and the React renderer.
 */

// ──────────────────────────────────────────────
// Enums & Literal Types
// ──────────────────────────────────────────────

export type Form = 1 | 2 | 3 | 4;

export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export type Period = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Term = 1 | 2 | 3;

export type VenueType =
  | 'classroom'
  | 'biology_lab'
  | 'chemistry_lab'
  | 'physics_lab'
  | 'computer_lab'
  | 'hall'
  | 'field';

export type LabType = 'biology' | 'chemistry' | 'physics' | 'computer';

// ──────────────────────────────────────────────
// Core Entities
// ──────────────────────────────────────────────

export interface SchoolClass {
  id: string;
  form: Form;
  stream: string;
  students_count: number;
  class_teacher_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  default_lessons_per_week: number;
  requires_lab: boolean;
  lab_type: LabType | null;
  can_double_period: boolean;
  is_pimu: boolean; // Mutually exclusive simultaneous group (e.g. CRE/IRE)
  pimu_group_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string | null;
  max_lessons_per_week: number;
  created_at: string;
  updated_at: string;
}

export interface TeacherSubject {
  teacher_id: string;
  subject_id: string;
}

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  capacity: number;
  created_at: string;
  updated_at: string;
}

export interface SubjectAllocation {
  id: string;
  class_id: string;
  subject_id: string;
  teacher_id: string;
  lessons_per_week: number;
  created_at: string;
  updated_at: string;
}

// ──────────────────────────────────────────────
// Timetable Entities
// ──────────────────────────────────────────────

export interface TimeSlot {
  day: Day;
  period: Period;
}

export interface Timetable {
  id: string;
  name: string;
  term: Term;
  year: number;
  is_active: boolean;
  generated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TimetableEntry {
  id: string;
  timetable_id: string;
  class_id: string;
  subject_id: string;
  teacher_id: string;
  venue_id: string;
  day: Day;
  period: Period;
  is_double_period: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

// ──────────────────────────────────────────────
// Input types (for creation - omit auto fields)
// ──────────────────────────────────────────────

export type CreateSchoolClass = Omit<
  SchoolClass,
  'id' | 'created_at' | 'updated_at'
>;
export type CreateSubject = Omit<Subject, 'id' | 'created_at' | 'updated_at'>;
export type CreateTeacher = Omit<Teacher, 'id' | 'created_at' | 'updated_at'>;
export type CreateVenue = Omit<Venue, 'id' | 'created_at' | 'updated_at'>;
export type CreateSubjectAllocation = Omit<
  SubjectAllocation,
  'id' | 'created_at' | 'updated_at'
>;
export type CreateTimetable = Omit<
  Timetable,
  'id' | 'generated_at' | 'created_at' | 'updated_at'
>;
export type CreateTimetableEntry = Omit<
  TimetableEntry,
  'id' | 'created_at' | 'updated_at'
>;

// ──────────────────────────────────────────────
// Update types (all fields optional except id)
// ──────────────────────────────────────────────

export type UpdateSchoolClass = Partial<CreateSchoolClass>;
export type UpdateSubject = Partial<CreateSubject>;
export type UpdateTeacher = Partial<CreateTeacher>;
export type UpdateVenue = Partial<CreateVenue>;
export type UpdateSubjectAllocation = Partial<CreateSubjectAllocation>;
export type UpdateTimetable = Partial<CreateTimetable>;
export type UpdateTimetableEntry = Partial<CreateTimetableEntry>;

// ──────────────────────────────────────────────
// Query / View Types (joined data)
// ──────────────────────────────────────────────

export interface SubjectAllocationView extends SubjectAllocation {
  class_form: Form;
  class_stream: string;
  subject_name: string;
  subject_code: string;
  teacher_name: string;
}

export interface TimetableEntryView extends TimetableEntry {
  class_form: Form;
  class_stream: string;
  subject_name: string;
  subject_code: string;
  teacher_name: string;
  venue_name: string;
  venue_type: VenueType;
}

// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────

export const DAYS: Day[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

export const PERIODS: Period[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const TOTAL_SLOTS_PER_WEEK = DAYS.length * PERIODS.length; // 40

export const PERIOD_TIMES: Record<Period, { start: string; end: string }> = {
  1: { start: '8:00', end: '8:40' },
  2: { start: '8:40', end: '9:20' },
  3: { start: '9:20', end: '10:00' },
  4: { start: '10:00', end: '10:40' },
  // Break: 10:40-11:00
  5: { start: '11:00', end: '11:40' },
  6: { start: '11:40', end: '12:20' },
  // Lunch: 12:20-1:20
  7: { start: '1:20', end: '2:00' },
  8: { start: '2:00', end: '2:40' },
};
