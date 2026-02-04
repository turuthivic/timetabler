import { test, expect, describe, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'fs';
import path from 'path';
import os from 'os';
import {
  initDatabaseDirect,
  closeDatabase,
} from '../../src/main/database/connection';
import {
  classes,
  subjects,
  teachers,
  venues,
  allocations,
  timetables,
  entries,
} from '../../src/main/database/operations';
import { seedDatabase } from '../../scripts/seed-database';

let tmpDir: string;
let dbPath: string;

beforeEach(() => {
  tmpDir = mkdtempSync(path.join(os.tmpdir(), 'timetabler-test-'));
  dbPath = path.join(tmpDir, 'test.db');
  initDatabaseDirect(dbPath);
});

afterEach(() => {
  closeDatabase();
  rmSync(tmpDir, { recursive: true, force: true });
});

// ──────────────────────────────────────────────
// Schema Tests
// ──────────────────────────────────────────────

describe('Schema', () => {
  test('creates all tables', () => {
    const db = initDatabaseDirect(dbPath);
    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
      )
      .all() as { name: string }[];
    const tableNames = tables.map((t) => t.name);

    expect(tableNames).toContain('classes');
    expect(tableNames).toContain('subjects');
    expect(tableNames).toContain('teachers');
    expect(tableNames).toContain('teacher_subjects');
    expect(tableNames).toContain('venues');
    expect(tableNames).toContain('subject_allocations');
    expect(tableNames).toContain('timetables');
    expect(tableNames).toContain('timetable_entries');
  });

  test('foreign keys are enabled', () => {
    const db = initDatabaseDirect(dbPath);
    const result = db.prepare('PRAGMA foreign_keys').get() as {
      foreign_keys: number;
    };
    expect(result.foreign_keys).toBe(1);
  });
});

// ──────────────────────────────────────────────
// Classes CRUD Tests
// ──────────────────────────────────────────────

describe('Classes', () => {
  test('creates a class', () => {
    const cls = classes.create({
      form: 1,
      stream: 'A',
      students_count: 40,
      class_teacher_id: null,
    });

    expect(cls).toBeDefined();
    expect(cls.id).toBeDefined();
    expect(cls.form).toBe(1);
    expect(cls.stream).toBe('A');
    expect(cls.students_count).toBe(40);
    expect(cls.created_at).toBeDefined();
  });

  test('gets a class by ID', () => {
    const created = classes.create({
      form: 2,
      stream: 'B',
      students_count: 35,
      class_teacher_id: null,
    });

    const fetched = classes.getById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.id).toBe(created.id);
    expect(fetched!.form).toBe(2);
    expect(fetched!.stream).toBe('B');
  });

  test('returns null for non-existent class', () => {
    const result = classes.getById('non-existent');
    expect(result).toBeNull();
  });

  test('gets all classes ordered by form and stream', () => {
    classes.create({ form: 2, stream: 'A', students_count: 40, class_teacher_id: null });
    classes.create({ form: 1, stream: 'B', students_count: 40, class_teacher_id: null });
    classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });

    const all = classes.getAll();
    expect(all).toHaveLength(3);
    expect(all[0]!.form).toBe(1);
    expect(all[0]!.stream).toBe('A');
    expect(all[1]!.form).toBe(1);
    expect(all[1]!.stream).toBe('B');
    expect(all[2]!.form).toBe(2);
  });

  test('updates a class', () => {
    const cls = classes.create({
      form: 1,
      stream: 'A',
      students_count: 40,
      class_teacher_id: null,
    });

    const updated = classes.update(cls.id, { students_count: 45 });
    expect(updated).not.toBeNull();
    expect(updated!.students_count).toBe(45);
    expect(updated!.form).toBe(1); // unchanged
  });

  test('deletes a class', () => {
    const cls = classes.create({
      form: 1,
      stream: 'A',
      students_count: 40,
      class_teacher_id: null,
    });

    const deleted = classes.delete(cls.id);
    expect(deleted).toBe(true);

    const fetched = classes.getById(cls.id);
    expect(fetched).toBeNull();
  });

  test('enforces unique form+stream constraint', () => {
    classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    expect(() =>
      classes.create({ form: 1, stream: 'A', students_count: 35, class_teacher_id: null })
    ).toThrow();
  });

  test('gets class by form and stream', () => {
    classes.create({ form: 3, stream: 'B', students_count: 38, class_teacher_id: null });
    const found = classes.getByFormAndStream(3, 'B');
    expect(found).not.toBeNull();
    expect(found!.form).toBe(3);
    expect(found!.stream).toBe('B');
  });
});

// ──────────────────────────────────────────────
// Subjects CRUD Tests
// ──────────────────────────────────────────────

describe('Subjects', () => {
  test('creates a subject', () => {
    const subj = subjects.create({
      name: 'Mathematics',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    expect(subj.name).toBe('Mathematics');
    expect(subj.code).toBe('MAT');
    expect(subj.default_lessons_per_week).toBe(7);
    expect(subj.requires_lab).toBe(false);
    expect(subj.can_double_period).toBe(true);
  });

  test('creates a lab subject', () => {
    const subj = subjects.create({
      name: 'Biology',
      code: 'BIO',
      default_lessons_per_week: 5,
      requires_lab: true,
      lab_type: 'biology',
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    expect(subj.requires_lab).toBe(true);
    expect(subj.lab_type).toBe('biology');
  });

  test('creates a PIMU subject', () => {
    const subj = subjects.create({
      name: 'CRE',
      code: 'CRE',
      default_lessons_per_week: 2,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: true,
      pimu_group_id: 'religious-ed',
    });

    expect(subj.is_pimu).toBe(true);
    expect(subj.pimu_group_id).toBe('religious-ed');
  });

  test('gets subject by code', () => {
    subjects.create({
      name: 'English',
      code: 'ENG',
      default_lessons_per_week: 5,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    });

    const found = subjects.getByCode('ENG');
    expect(found).not.toBeNull();
    expect(found!.name).toBe('English');
  });

  test('enforces unique code constraint', () => {
    subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    expect(() =>
      subjects.create({
        name: 'Math 2',
        code: 'MAT',
        default_lessons_per_week: 5,
        requires_lab: false,
        lab_type: null,
        can_double_period: false,
        is_pimu: false,
        pimu_group_id: null,
      })
    ).toThrow();
  });

  test('updates a subject', () => {
    const subj = subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    const updated = subjects.update(subj.id, { default_lessons_per_week: 6 });
    expect(updated!.default_lessons_per_week).toBe(6);
    expect(updated!.name).toBe('Math'); // unchanged
  });
});

// ──────────────────────────────────────────────
// Teachers CRUD Tests
// ──────────────────────────────────────────────

describe('Teachers', () => {
  test('creates a teacher', () => {
    const teacher = teachers.create({
      name: 'Mr. Kamau',
      email: 'kamau@school.co.ke',
      max_lessons_per_week: 28,
    });

    expect(teacher.name).toBe('Mr. Kamau');
    expect(teacher.email).toBe('kamau@school.co.ke');
    expect(teacher.max_lessons_per_week).toBe(28);
  });

  test('links teacher to subjects', () => {
    const teacher = teachers.create({
      name: 'Dr. Mwangi',
      email: null,
      max_lessons_per_week: 30,
    });

    const bio = subjects.create({
      name: 'Biology',
      code: 'BIO',
      default_lessons_per_week: 5,
      requires_lab: true,
      lab_type: 'biology',
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    const chem = subjects.create({
      name: 'Chemistry',
      code: 'CHE',
      default_lessons_per_week: 5,
      requires_lab: true,
      lab_type: 'chemistry',
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    teachers.addSubject(teacher.id, bio.id);
    teachers.addSubject(teacher.id, chem.id);

    const teacherSubjects = teachers.getSubjects(teacher.id);
    expect(teacherSubjects).toHaveLength(2);
    const codes = teacherSubjects.map((s) => s.code);
    expect(codes).toContain('BIO');
    expect(codes).toContain('CHE');
  });

  test('gets teachers by subject', () => {
    const t1 = teachers.create({ name: 'T1', email: null, max_lessons_per_week: 28 });
    const t2 = teachers.create({ name: 'T2', email: null, max_lessons_per_week: 28 });
    const subj = subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    teachers.addSubject(t1.id, subj.id);
    teachers.addSubject(t2.id, subj.id);

    const result = teachers.getTeachersBySubject(subj.id);
    expect(result).toHaveLength(2);
  });

  test('removes teacher-subject link', () => {
    const teacher = teachers.create({ name: 'T1', email: null, max_lessons_per_week: 28 });
    const subj = subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });

    teachers.addSubject(teacher.id, subj.id);
    expect(teachers.getSubjects(teacher.id)).toHaveLength(1);

    teachers.removeSubject(teacher.id, subj.id);
    expect(teachers.getSubjects(teacher.id)).toHaveLength(0);
  });
});

// ──────────────────────────────────────────────
// Venues CRUD Tests
// ──────────────────────────────────────────────

describe('Venues', () => {
  test('creates a venue', () => {
    const venue = venues.create({
      name: 'Biology Lab',
      type: 'biology_lab',
      capacity: 40,
    });

    expect(venue.name).toBe('Biology Lab');
    expect(venue.type).toBe('biology_lab');
    expect(venue.capacity).toBe(40);
  });

  test('gets venues by type', () => {
    venues.create({ name: 'Room 1A', type: 'classroom', capacity: 45 });
    venues.create({ name: 'Room 1B', type: 'classroom', capacity: 45 });
    venues.create({ name: 'Bio Lab', type: 'biology_lab', capacity: 40 });

    const classrooms = venues.getByType('classroom');
    expect(classrooms).toHaveLength(2);

    const labs = venues.getByType('biology_lab');
    expect(labs).toHaveLength(1);
  });

  test('enforces valid venue type', () => {
    expect(() =>
      venues.create({
        name: 'Invalid',
        type: 'swimming_pool' as 'classroom',
        capacity: 50,
      })
    ).toThrow();
  });
});

// ──────────────────────────────────────────────
// Subject Allocations Tests
// ──────────────────────────────────────────────

describe('Subject Allocations', () => {
  test('creates an allocation', () => {
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    const subj = subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });
    const teacher = teachers.create({ name: 'Mr. K', email: null, max_lessons_per_week: 28 });

    const alloc = allocations.create({
      class_id: cls.id,
      subject_id: subj.id,
      teacher_id: teacher.id,
      lessons_per_week: 7,
    });

    expect(alloc.class_id).toBe(cls.id);
    expect(alloc.subject_id).toBe(subj.id);
    expect(alloc.teacher_id).toBe(teacher.id);
    expect(alloc.lessons_per_week).toBe(7);
  });

  test('enforces unique class+subject constraint', () => {
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    const subj = subjects.create({
      name: 'Math',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    });
    const t1 = teachers.create({ name: 'T1', email: null, max_lessons_per_week: 28 });
    const t2 = teachers.create({ name: 'T2', email: null, max_lessons_per_week: 28 });

    allocations.create({
      class_id: cls.id,
      subject_id: subj.id,
      teacher_id: t1.id,
      lessons_per_week: 7,
    });

    expect(() =>
      allocations.create({
        class_id: cls.id,
        subject_id: subj.id,
        teacher_id: t2.id,
        lessons_per_week: 5,
      })
    ).toThrow();
  });

  test('gets allocations by class', () => {
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    const s1 = subjects.create({
      name: 'Math', code: 'MAT', default_lessons_per_week: 7,
      requires_lab: false, lab_type: null, can_double_period: true, is_pimu: false, pimu_group_id: null,
    });
    const s2 = subjects.create({
      name: 'Eng', code: 'ENG', default_lessons_per_week: 5,
      requires_lab: false, lab_type: null, can_double_period: false, is_pimu: false, pimu_group_id: null,
    });
    const teacher = teachers.create({ name: 'T', email: null, max_lessons_per_week: 28 });

    allocations.create({ class_id: cls.id, subject_id: s1.id, teacher_id: teacher.id, lessons_per_week: 7 });
    allocations.create({ class_id: cls.id, subject_id: s2.id, teacher_id: teacher.id, lessons_per_week: 5 });

    const result = allocations.getByClass(cls.id);
    expect(result).toHaveLength(2);
  });

  test('gets allocations with details (joined view)', () => {
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    const subj = subjects.create({
      name: 'Mathematics', code: 'MAT', default_lessons_per_week: 7,
      requires_lab: false, lab_type: null, can_double_period: true, is_pimu: false, pimu_group_id: null,
    });
    const teacher = teachers.create({ name: 'Mr. Kamau', email: null, max_lessons_per_week: 28 });

    allocations.create({ class_id: cls.id, subject_id: subj.id, teacher_id: teacher.id, lessons_per_week: 7 });

    const details = allocations.getAllWithDetails();
    expect(details).toHaveLength(1);
    expect(details[0]!.class_form).toBe(1);
    expect(details[0]!.class_stream).toBe('A');
    expect(details[0]!.subject_name).toBe('Mathematics');
    expect(details[0]!.subject_code).toBe('MAT');
    expect(details[0]!.teacher_name).toBe('Mr. Kamau');
  });

  test('cascade deletes allocations when class is deleted', () => {
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    const subj = subjects.create({
      name: 'Math', code: 'MAT', default_lessons_per_week: 7,
      requires_lab: false, lab_type: null, can_double_period: true, is_pimu: false, pimu_group_id: null,
    });
    const teacher = teachers.create({ name: 'T', email: null, max_lessons_per_week: 28 });
    allocations.create({ class_id: cls.id, subject_id: subj.id, teacher_id: teacher.id, lessons_per_week: 7 });

    classes.delete(cls.id);
    expect(allocations.getAll()).toHaveLength(0);
  });
});

// ──────────────────────────────────────────────
// Timetables Tests
// ──────────────────────────────────────────────

describe('Timetables', () => {
  test('creates a timetable', () => {
    const tt = timetables.create({
      name: 'Term 1 2026',
      term: 1,
      year: 2026,
      is_active: true,
    });

    expect(tt.name).toBe('Term 1 2026');
    expect(tt.term).toBe(1);
    expect(tt.year).toBe(2026);
    expect(tt.is_active).toBe(true);
    expect(tt.generated_at).toBeNull();
  });

  test('gets active timetable', () => {
    timetables.create({ name: 'T1', term: 1, year: 2026, is_active: false });
    timetables.create({ name: 'T2', term: 2, year: 2026, is_active: true });

    const active = timetables.getActive();
    expect(active).not.toBeNull();
    expect(active!.name).toBe('T2');
    expect(active!.is_active).toBe(true);
  });

  test('returns null when no active timetable', () => {
    timetables.create({ name: 'T1', term: 1, year: 2026, is_active: false });
    const active = timetables.getActive();
    expect(active).toBeNull();
  });
});

// ──────────────────────────────────────────────
// Timetable Entries Tests
// ──────────────────────────────────────────────

describe('Timetable Entries', () => {
  let ttId: string;
  let clsId: string;
  let subjId: string;
  let teacherId: string;
  let venueId: string;

  beforeEach(() => {
    const tt = timetables.create({ name: 'Test', term: 1, year: 2026, is_active: true });
    ttId = tt.id;
    const cls = classes.create({ form: 1, stream: 'A', students_count: 40, class_teacher_id: null });
    clsId = cls.id;
    const subj = subjects.create({
      name: 'Math', code: 'MAT', default_lessons_per_week: 7,
      requires_lab: false, lab_type: null, can_double_period: true, is_pimu: false, pimu_group_id: null,
    });
    subjId = subj.id;
    const teacher = teachers.create({ name: 'T', email: null, max_lessons_per_week: 28 });
    teacherId = teacher.id;
    const venue = venues.create({ name: 'R1', type: 'classroom', capacity: 45 });
    venueId = venue.id;
  });

  test('creates an entry', () => {
    const entry = entries.create({
      timetable_id: ttId,
      class_id: clsId,
      subject_id: subjId,
      teacher_id: teacherId,
      venue_id: venueId,
      day: 'Monday',
      period: 1,
      is_double_period: false,
      is_locked: false,
    });

    expect(entry.day).toBe('Monday');
    expect(entry.period).toBe(1);
    expect(entry.is_double_period).toBe(false);
    expect(entry.is_locked).toBe(false);
  });

  test('gets entries by timetable', () => {
    entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Monday', period: 1, is_double_period: false, is_locked: false,
    });
    entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Tuesday', period: 2, is_double_period: false, is_locked: false,
    });

    const result = entries.getByTimetable(ttId);
    expect(result).toHaveLength(2);
  });

  test('bulk creates entries', () => {
    const toInsert = [
      { timetable_id: ttId, class_id: clsId, subject_id: subjId, teacher_id: teacherId, venue_id: venueId, day: 'Monday' as const, period: 1 as const, is_double_period: false, is_locked: false },
      { timetable_id: ttId, class_id: clsId, subject_id: subjId, teacher_id: teacherId, venue_id: venueId, day: 'Monday' as const, period: 2 as const, is_double_period: false, is_locked: false },
      { timetable_id: ttId, class_id: clsId, subject_id: subjId, teacher_id: teacherId, venue_id: venueId, day: 'Tuesday' as const, period: 1 as const, is_double_period: false, is_locked: false },
    ];

    const count = entries.bulkCreate(toInsert);
    expect(count).toBe(3);
    expect(entries.getByTimetable(ttId)).toHaveLength(3);
  });

  test('deletes all entries by timetable', () => {
    entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Monday', period: 1, is_double_period: false, is_locked: false,
    });
    entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Tuesday', period: 2, is_double_period: false, is_locked: false,
    });

    const deleted = entries.deleteByTimetable(ttId);
    expect(deleted).toBe(2);
    expect(entries.getByTimetable(ttId)).toHaveLength(0);
  });

  test('gets entries with details (joined view)', () => {
    entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Monday', period: 1, is_double_period: false, is_locked: false,
    });

    const details = entries.getByTimetableWithDetails(ttId);
    expect(details).toHaveLength(1);
    expect(details[0]!.class_form).toBe(1);
    expect(details[0]!.class_stream).toBe('A');
    expect(details[0]!.subject_code).toBe('MAT');
    expect(details[0]!.venue_name).toBe('R1');
    expect(details[0]!.venue_type).toBe('classroom');
  });

  test('updates entry lock status', () => {
    const entry = entries.create({
      timetable_id: ttId, class_id: clsId, subject_id: subjId,
      teacher_id: teacherId, venue_id: venueId,
      day: 'Monday', period: 1, is_double_period: false, is_locked: false,
    });

    const updated = entries.update(entry.id, { is_locked: true });
    expect(updated!.is_locked).toBe(true);
    expect(updated!.day).toBe('Monday'); // unchanged
  });
});

// ──────────────────────────────────────────────
// Seed Data Tests
// ──────────────────────────────────────────────

describe('Seed Data', () => {
  test('seeds Maplewood Secondary School data', () => {
    // Close existing connection and create fresh one for seed
    closeDatabase();
    const seedPath = path.join(tmpDir, 'seed-test.db');
    const result = seedDatabase(seedPath);

    expect(result.classes).toHaveLength(8);
    expect(result.subjects).toHaveLength(12);
    expect(result.teachers).toHaveLength(15);
    expect(result.venues).toHaveLength(11);
    expect(result.allocationCount).toBe(86);
  });

  test('seed classes have correct forms and streams', () => {
    closeDatabase();
    const seedPath = path.join(tmpDir, 'seed-test2.db');
    const result = seedDatabase(seedPath);

    const forms = result.classes.map((c) => `${c.form}${c.stream}`);
    expect(forms).toContain('1A');
    expect(forms).toContain('1B');
    expect(forms).toContain('2A');
    expect(forms).toContain('2B');
    expect(forms).toContain('3A');
    expect(forms).toContain('3B');
    expect(forms).toContain('4A');
    expect(forms).toContain('4B');
  });

  test('seed allocations fit within 40 slots per class', () => {
    closeDatabase();
    const seedPath = path.join(tmpDir, 'seed-test3.db');
    const result = seedDatabase(seedPath);

    for (const cls of result.classes) {
      const classAllocs = allocations.getByClass(cls.id);
      const total = classAllocs.reduce((sum, a) => sum + a.lessons_per_week, 0);
      expect(total).toBeLessThanOrEqual(40);
    }
  });

  test('all teachers have at least one subject', () => {
    closeDatabase();
    const seedPath = path.join(tmpDir, 'seed-test4.db');
    const result = seedDatabase(seedPath);

    for (const teacher of result.teachers) {
      const teacherSubjects = teachers.getSubjects(teacher.id);
      expect(teacherSubjects.length).toBeGreaterThanOrEqual(1);
    }
  });
});
