/**
 * CRUD operations for all database entities.
 * Uses bun:sqlite with prepared statements for performance.
 */

import { randomUUID } from 'crypto';
import { Database } from 'bun:sqlite';
import { getDatabase } from './connection.js';
import type {
  SchoolClass,
  CreateSchoolClass,
  UpdateSchoolClass,
  Subject,
  CreateSubject,
  UpdateSubject,
  Teacher,
  CreateTeacher,
  UpdateTeacher,
  Venue,
  CreateVenue,
  UpdateVenue,
  SubjectAllocation,
  CreateSubjectAllocation,
  UpdateSubjectAllocation,
  Timetable,
  CreateTimetable,
  UpdateTimetable,
  TimetableEntry,
  CreateTimetableEntry,
  UpdateTimetableEntry,
  SubjectAllocationView,
  TimetableEntryView,
} from '../../shared/types.js';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function now(): string {
  return new Date().toISOString();
}

function uuid(): string {
  return randomUUID();
}

/**
 * Build and execute a dynamic UPDATE query from provided fields.
 */
function buildUpdateQuery(
  table: string,
  id: string,
  data: Record<string, unknown>,
  db: Database
): void {
  const fields = Object.entries(data).filter(([, v]) => v !== undefined);
  if (fields.length === 0) return;

  const setClauses = fields.map(([key]) => `${key} = $${key}`);
  setClauses.push('updated_at = $updated_at');

  const sql = `UPDATE ${table} SET ${setClauses.join(', ')} WHERE id = $id`;
  const params: Record<string, unknown> = { $id: id, $updated_at: now() };
  for (const [key, value] of fields) {
    params[`$${key}`] = value;
  }

  db.query(sql).run(params);
}

// ──────────────────────────────────────────────
// Classes
// ──────────────────────────────────────────────

export const classOps = {
  create(data: CreateSchoolClass, db?: Database): SchoolClass {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO classes (id, form, stream, students_count, class_teacher_id, created_at, updated_at)
         VALUES ($id, $form, $stream, $students_count, $class_teacher_id, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $form: data.form,
        $stream: data.stream,
        $students_count: data.students_count,
        $class_teacher_id: data.class_teacher_id,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): SchoolClass | null {
    const conn = db ?? getDatabase();
    return (conn.query('SELECT * FROM classes WHERE id = $id').get({ $id: id }) as SchoolClass | null) ?? null;
  },

  getAll(db?: Database): SchoolClass[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM classes ORDER BY form, stream').all() as SchoolClass[];
  },

  update(id: string, data: UpdateSchoolClass, db?: Database): SchoolClass | null {
    const conn = db ?? getDatabase();
    buildUpdateQuery('classes', id, data as Record<string, unknown>, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM classes WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },

  getByFormAndStream(form: number, stream: string, db?: Database): SchoolClass | null {
    const conn = db ?? getDatabase();
    return (
      (conn
        .query('SELECT * FROM classes WHERE form = $form AND stream = $stream')
        .get({ $form: form, $stream: stream }) as SchoolClass | null) ?? null
    );
  },
};

// ──────────────────────────────────────────────
// Subjects
// ──────────────────────────────────────────────

function rowToSubject(row: Record<string, unknown>): Subject {
  return {
    ...row,
    requires_lab: Boolean(row.requires_lab),
    can_double_period: Boolean(row.can_double_period),
    is_pimu: Boolean(row.is_pimu),
  } as Subject;
}

export const subjectOps = {
  create(data: CreateSubject, db?: Database): Subject {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO subjects (id, name, code, default_lessons_per_week, requires_lab, lab_type,
         can_double_period, is_pimu, pimu_group_id, created_at, updated_at)
         VALUES ($id, $name, $code, $default_lessons_per_week, $requires_lab, $lab_type,
         $can_double_period, $is_pimu, $pimu_group_id, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $name: data.name,
        $code: data.code,
        $default_lessons_per_week: data.default_lessons_per_week,
        $requires_lab: data.requires_lab ? 1 : 0,
        $lab_type: data.lab_type,
        $can_double_period: data.can_double_period ? 1 : 0,
        $is_pimu: data.is_pimu ? 1 : 0,
        $pimu_group_id: data.pimu_group_id,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): Subject | null {
    const conn = db ?? getDatabase();
    const row = conn.query('SELECT * FROM subjects WHERE id = $id').get({ $id: id }) as Record<string, unknown> | null;
    if (!row) return null;
    return rowToSubject(row);
  },

  getAll(db?: Database): Subject[] {
    const conn = db ?? getDatabase();
    const rows = conn.query('SELECT * FROM subjects ORDER BY name').all() as Record<string, unknown>[];
    return rows.map(rowToSubject);
  },

  getByCode(code: string, db?: Database): Subject | null {
    const conn = db ?? getDatabase();
    const row = conn.query('SELECT * FROM subjects WHERE code = $code').get({ $code: code }) as Record<string, unknown> | null;
    if (!row) return null;
    return rowToSubject(row);
  },

  update(id: string, data: UpdateSubject, db?: Database): Subject | null {
    const conn = db ?? getDatabase();
    const dbData: Record<string, unknown> = {};
    if (data.name !== undefined) dbData.name = data.name;
    if (data.code !== undefined) dbData.code = data.code;
    if (data.default_lessons_per_week !== undefined) dbData.default_lessons_per_week = data.default_lessons_per_week;
    if (data.requires_lab !== undefined) dbData.requires_lab = data.requires_lab ? 1 : 0;
    if (data.lab_type !== undefined) dbData.lab_type = data.lab_type;
    if (data.can_double_period !== undefined) dbData.can_double_period = data.can_double_period ? 1 : 0;
    if (data.is_pimu !== undefined) dbData.is_pimu = data.is_pimu ? 1 : 0;
    if (data.pimu_group_id !== undefined) dbData.pimu_group_id = data.pimu_group_id;
    buildUpdateQuery('subjects', id, dbData, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM subjects WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },
};

// ──────────────────────────────────────────────
// Teachers
// ──────────────────────────────────────────────

export const teacherOps = {
  create(data: CreateTeacher, db?: Database): Teacher {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO teachers (id, name, email, max_lessons_per_week, created_at, updated_at)
         VALUES ($id, $name, $email, $max_lessons_per_week, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $name: data.name,
        $email: data.email,
        $max_lessons_per_week: data.max_lessons_per_week,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): Teacher | null {
    const conn = db ?? getDatabase();
    return (conn.query('SELECT * FROM teachers WHERE id = $id').get({ $id: id }) as Teacher | null) ?? null;
  },

  getAll(db?: Database): Teacher[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM teachers ORDER BY name').all() as Teacher[];
  },

  update(id: string, data: UpdateTeacher, db?: Database): Teacher | null {
    const conn = db ?? getDatabase();
    buildUpdateQuery('teachers', id, data as Record<string, unknown>, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM teachers WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },

  addSubject(teacherId: string, subjectId: string, db?: Database): void {
    const conn = db ?? getDatabase();
    conn
      .query('INSERT OR IGNORE INTO teacher_subjects (teacher_id, subject_id) VALUES ($tid, $sid)')
      .run({ $tid: teacherId, $sid: subjectId });
  },

  removeSubject(teacherId: string, subjectId: string, db?: Database): void {
    const conn = db ?? getDatabase();
    conn
      .query('DELETE FROM teacher_subjects WHERE teacher_id = $tid AND subject_id = $sid')
      .run({ $tid: teacherId, $sid: subjectId });
  },

  getSubjects(teacherId: string, db?: Database): Subject[] {
    const conn = db ?? getDatabase();
    const rows = conn
      .query(
        `SELECT s.* FROM subjects s
         JOIN teacher_subjects ts ON s.id = ts.subject_id
         WHERE ts.teacher_id = $tid
         ORDER BY s.name`
      )
      .all({ $tid: teacherId }) as Record<string, unknown>[];
    return rows.map(rowToSubject);
  },

  getTeachersBySubject(subjectId: string, db?: Database): Teacher[] {
    const conn = db ?? getDatabase();
    return conn
      .query(
        `SELECT t.* FROM teachers t
         JOIN teacher_subjects ts ON t.id = ts.teacher_id
         WHERE ts.subject_id = $sid
         ORDER BY t.name`
      )
      .all({ $sid: subjectId }) as Teacher[];
  },
};

// ──────────────────────────────────────────────
// Venues
// ──────────────────────────────────────────────

export const venueOps = {
  create(data: CreateVenue, db?: Database): Venue {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO venues (id, name, type, capacity, created_at, updated_at)
         VALUES ($id, $name, $type, $capacity, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $name: data.name,
        $type: data.type,
        $capacity: data.capacity,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): Venue | null {
    const conn = db ?? getDatabase();
    return (conn.query('SELECT * FROM venues WHERE id = $id').get({ $id: id }) as Venue | null) ?? null;
  },

  getAll(db?: Database): Venue[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM venues ORDER BY name').all() as Venue[];
  },

  getByType(type: string, db?: Database): Venue[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM venues WHERE type = $type ORDER BY name').all({ $type: type }) as Venue[];
  },

  update(id: string, data: UpdateVenue, db?: Database): Venue | null {
    const conn = db ?? getDatabase();
    buildUpdateQuery('venues', id, data as Record<string, unknown>, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM venues WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },
};

// ──────────────────────────────────────────────
// Subject Allocations
// ──────────────────────────────────────────────

export const allocationOps = {
  create(data: CreateSubjectAllocation, db?: Database): SubjectAllocation {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO subject_allocations (id, class_id, subject_id, teacher_id, lessons_per_week, created_at, updated_at)
         VALUES ($id, $class_id, $subject_id, $teacher_id, $lessons_per_week, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $class_id: data.class_id,
        $subject_id: data.subject_id,
        $teacher_id: data.teacher_id,
        $lessons_per_week: data.lessons_per_week,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): SubjectAllocation | null {
    const conn = db ?? getDatabase();
    return (
      (conn.query('SELECT * FROM subject_allocations WHERE id = $id').get({ $id: id }) as SubjectAllocation | null) ?? null
    );
  },

  getAll(db?: Database): SubjectAllocation[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM subject_allocations ORDER BY class_id, subject_id').all() as SubjectAllocation[];
  },

  getByClass(classId: string, db?: Database): SubjectAllocation[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM subject_allocations WHERE class_id = $cid').all({ $cid: classId }) as SubjectAllocation[];
  },

  getByTeacher(teacherId: string, db?: Database): SubjectAllocation[] {
    const conn = db ?? getDatabase();
    return conn.query('SELECT * FROM subject_allocations WHERE teacher_id = $tid').all({ $tid: teacherId }) as SubjectAllocation[];
  },

  getAllWithDetails(db?: Database): SubjectAllocationView[] {
    const conn = db ?? getDatabase();
    return conn
      .query(
        `SELECT sa.*,
                c.form AS class_form, c.stream AS class_stream,
                s.name AS subject_name, s.code AS subject_code,
                t.name AS teacher_name
         FROM subject_allocations sa
         JOIN classes c ON sa.class_id = c.id
         JOIN subjects s ON sa.subject_id = s.id
         JOIN teachers t ON sa.teacher_id = t.id
         ORDER BY c.form, c.stream, s.name`
      )
      .all() as SubjectAllocationView[];
  },

  update(id: string, data: UpdateSubjectAllocation, db?: Database): SubjectAllocation | null {
    const conn = db ?? getDatabase();
    buildUpdateQuery('subject_allocations', id, data as Record<string, unknown>, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM subject_allocations WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },
};

// ──────────────────────────────────────────────
// Timetables
// ──────────────────────────────────────────────

function rowToTimetable(row: Record<string, unknown>): Timetable {
  return { ...row, is_active: Boolean(row.is_active) } as Timetable;
}

export const timetableOps = {
  create(data: CreateTimetable, db?: Database): Timetable {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO timetables (id, name, term, year, is_active, created_at, updated_at)
         VALUES ($id, $name, $term, $year, $is_active, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $name: data.name,
        $term: data.term,
        $year: data.year,
        $is_active: data.is_active ? 1 : 0,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): Timetable | null {
    const conn = db ?? getDatabase();
    const row = conn.query('SELECT * FROM timetables WHERE id = $id').get({ $id: id }) as Record<string, unknown> | null;
    if (!row) return null;
    return rowToTimetable(row);
  },

  getAll(db?: Database): Timetable[] {
    const conn = db ?? getDatabase();
    const rows = conn.query('SELECT * FROM timetables ORDER BY year DESC, term DESC').all() as Record<string, unknown>[];
    return rows.map(rowToTimetable);
  },

  getActive(db?: Database): Timetable | null {
    const conn = db ?? getDatabase();
    const row = conn.query('SELECT * FROM timetables WHERE is_active = 1').get() as Record<string, unknown> | null;
    if (!row) return null;
    return rowToTimetable(row);
  },

  update(id: string, data: UpdateTimetable, db?: Database): Timetable | null {
    const conn = db ?? getDatabase();
    const dbData: Record<string, unknown> = {};
    if (data.name !== undefined) dbData.name = data.name;
    if (data.term !== undefined) dbData.term = data.term;
    if (data.year !== undefined) dbData.year = data.year;
    if (data.is_active !== undefined) dbData.is_active = data.is_active ? 1 : 0;
    buildUpdateQuery('timetables', id, dbData, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM timetables WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },
};

// ──────────────────────────────────────────────
// Timetable Entries
// ──────────────────────────────────────────────

function rowToEntry(row: Record<string, unknown>): TimetableEntry {
  return {
    ...row,
    is_double_period: Boolean(row.is_double_period),
    is_locked: Boolean(row.is_locked),
  } as TimetableEntry;
}

function rowToEntryView(row: Record<string, unknown>): TimetableEntryView {
  return {
    ...row,
    is_double_period: Boolean(row.is_double_period),
    is_locked: Boolean(row.is_locked),
  } as TimetableEntryView;
}

export const entryOps = {
  create(data: CreateTimetableEntry, db?: Database): TimetableEntry {
    const conn = db ?? getDatabase();
    const id = uuid();
    const timestamp = now();
    conn
      .query(
        `INSERT INTO timetable_entries (id, timetable_id, class_id, subject_id, teacher_id, venue_id,
         day, period, is_double_period, is_locked, created_at, updated_at)
         VALUES ($id, $timetable_id, $class_id, $subject_id, $teacher_id, $venue_id,
         $day, $period, $is_double_period, $is_locked, $created_at, $updated_at)`
      )
      .run({
        $id: id,
        $timetable_id: data.timetable_id,
        $class_id: data.class_id,
        $subject_id: data.subject_id,
        $teacher_id: data.teacher_id,
        $venue_id: data.venue_id,
        $day: data.day,
        $period: data.period,
        $is_double_period: data.is_double_period ? 1 : 0,
        $is_locked: data.is_locked ? 1 : 0,
        $created_at: timestamp,
        $updated_at: timestamp,
      });
    return this.getById(id, conn)!;
  },

  getById(id: string, db?: Database): TimetableEntry | null {
    const conn = db ?? getDatabase();
    const row = conn.query('SELECT * FROM timetable_entries WHERE id = $id').get({ $id: id }) as Record<string, unknown> | null;
    if (!row) return null;
    return rowToEntry(row);
  },

  getByTimetable(timetableId: string, db?: Database): TimetableEntry[] {
    const conn = db ?? getDatabase();
    const rows = conn
      .query('SELECT * FROM timetable_entries WHERE timetable_id = $tid ORDER BY day, period')
      .all({ $tid: timetableId }) as Record<string, unknown>[];
    return rows.map(rowToEntry);
  },

  getByTimetableWithDetails(timetableId: string, db?: Database): TimetableEntryView[] {
    const conn = db ?? getDatabase();
    const rows = conn
      .query(
        `SELECT te.*,
                c.form AS class_form, c.stream AS class_stream,
                s.name AS subject_name, s.code AS subject_code,
                t.name AS teacher_name,
                v.name AS venue_name, v.type AS venue_type
         FROM timetable_entries te
         JOIN classes c ON te.class_id = c.id
         JOIN subjects s ON te.subject_id = s.id
         JOIN teachers t ON te.teacher_id = t.id
         JOIN venues v ON te.venue_id = v.id
         WHERE te.timetable_id = $tid
         ORDER BY te.day, te.period, c.form, c.stream`
      )
      .all({ $tid: timetableId }) as Record<string, unknown>[];
    return rows.map(rowToEntryView);
  },

  getByClassAndTimetable(classId: string, timetableId: string, db?: Database): TimetableEntry[] {
    const conn = db ?? getDatabase();
    const rows = conn
      .query('SELECT * FROM timetable_entries WHERE class_id = $cid AND timetable_id = $tid ORDER BY day, period')
      .all({ $cid: classId, $tid: timetableId }) as Record<string, unknown>[];
    return rows.map(rowToEntry);
  },

  update(id: string, data: UpdateTimetableEntry, db?: Database): TimetableEntry | null {
    const conn = db ?? getDatabase();
    const dbData: Record<string, unknown> = {};
    if (data.timetable_id !== undefined) dbData.timetable_id = data.timetable_id;
    if (data.class_id !== undefined) dbData.class_id = data.class_id;
    if (data.subject_id !== undefined) dbData.subject_id = data.subject_id;
    if (data.teacher_id !== undefined) dbData.teacher_id = data.teacher_id;
    if (data.venue_id !== undefined) dbData.venue_id = data.venue_id;
    if (data.day !== undefined) dbData.day = data.day;
    if (data.period !== undefined) dbData.period = data.period;
    if (data.is_double_period !== undefined) dbData.is_double_period = data.is_double_period ? 1 : 0;
    if (data.is_locked !== undefined) dbData.is_locked = data.is_locked ? 1 : 0;
    buildUpdateQuery('timetable_entries', id, dbData, conn);
    return this.getById(id, conn);
  },

  delete(id: string, db?: Database): boolean {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM timetable_entries WHERE id = $id').run({ $id: id });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c > 0;
  },

  deleteByTimetable(timetableId: string, db?: Database): number {
    const conn = db ?? getDatabase();
    conn.query('DELETE FROM timetable_entries WHERE timetable_id = $tid').run({ $tid: timetableId });
    const result = conn.query('SELECT changes() as c').get() as { c: number };
    return result.c;
  },

  bulkCreate(entries: CreateTimetableEntry[], db?: Database): number {
    const conn = db ?? getDatabase();
    const stmt = conn.query(
      `INSERT INTO timetable_entries (id, timetable_id, class_id, subject_id, teacher_id, venue_id,
       day, period, is_double_period, is_locked, created_at, updated_at)
       VALUES ($id, $timetable_id, $class_id, $subject_id, $teacher_id, $venue_id,
       $day, $period, $is_double_period, $is_locked, $created_at, $updated_at)`
    );

    const insertAll = conn.transaction((items: CreateTimetableEntry[]) => {
      let count = 0;
      for (const data of items) {
        const timestamp = now();
        stmt.run({
          $id: uuid(),
          $timetable_id: data.timetable_id,
          $class_id: data.class_id,
          $subject_id: data.subject_id,
          $teacher_id: data.teacher_id,
          $venue_id: data.venue_id,
          $day: data.day,
          $period: data.period,
          $is_double_period: data.is_double_period ? 1 : 0,
          $is_locked: data.is_locked ? 1 : 0,
          $created_at: timestamp,
          $updated_at: timestamp,
        });
        count++;
      }
      return count;
    });

    return insertAll(entries);
  },
};

// ──────────────────────────────────────────────
// Barrel export
// ──────────────────────────────────────────────

export {
  classOps as classes,
  subjectOps as subjects,
  teacherOps as teachers,
  venueOps as venues,
  allocationOps as allocations,
  timetableOps as timetables,
  entryOps as entries,
};
