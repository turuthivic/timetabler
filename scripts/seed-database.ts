/**
 * Seed Database Script
 * Populates the database with Maplewood Secondary School test data.
 *
 * Usage: bun run scripts/seed-database.ts [--db-path <path>]
 *
 * If no path is provided, creates timetabler-seed.db in the current directory.
 */

import { initDatabaseDirect, closeDatabase } from '../src/main/database/connection.js';
import {
  classes,
  subjects,
  teachers,
  venues,
  allocations,
} from '../src/main/database/operations.js';
import type {
  SchoolClass,
  Subject,
  Teacher,
  Venue,
} from '../src/shared/types.js';

// ──────────────────────────────────────────────
// Seed function (exported for use in tests)
// ──────────────────────────────────────────────

export interface SeedData {
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  venues: Venue[];
  allocationCount: number;
}

export function seedDatabase(dbPath: string): SeedData {
  const db = initDatabaseDirect(dbPath);

  // ────────── Classes ──────────
  const classData = [
    { form: 1, stream: 'A' },
    { form: 1, stream: 'B' },
    { form: 2, stream: 'A' },
    { form: 2, stream: 'B' },
    { form: 3, stream: 'A' },
    { form: 3, stream: 'B' },
    { form: 4, stream: 'A' },
    { form: 4, stream: 'B' },
  ] as const;

  const createdClasses = classData.map((c) =>
    classes.create(
      {
        form: c.form,
        stream: c.stream,
        students_count: 40,
        class_teacher_id: null,
      },
      db
    )
  );

  // ────────── Subjects ──────────
  const pimuGroupId = 'religious-ed';

  const subjectData = [
    {
      name: 'Mathematics',
      code: 'MAT',
      default_lessons_per_week: 7,
      requires_lab: false,
      lab_type: null,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'English',
      code: 'ENG',
      default_lessons_per_week: 5,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Kiswahili',
      code: 'KIS',
      default_lessons_per_week: 4,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Biology',
      code: 'BIO',
      default_lessons_per_week: 5,
      requires_lab: true,
      lab_type: 'biology' as const,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Chemistry',
      code: 'CHE',
      default_lessons_per_week: 5,
      requires_lab: true,
      lab_type: 'chemistry' as const,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Physics',
      code: 'PHY',
      default_lessons_per_week: 4,
      requires_lab: true,
      lab_type: 'physics' as const,
      can_double_period: true,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'History',
      code: 'HIS',
      default_lessons_per_week: 3,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Geography',
      code: 'GEO',
      default_lessons_per_week: 3,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'CRE',
      code: 'CRE',
      default_lessons_per_week: 2,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: true,
      pimu_group_id: pimuGroupId,
    },
    {
      name: 'Business Studies',
      code: 'BUS',
      default_lessons_per_week: 3,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Computer Studies',
      code: 'COM',
      default_lessons_per_week: 2,
      requires_lab: true,
      lab_type: 'computer' as const,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
    {
      name: 'Physical Education',
      code: 'PE',
      default_lessons_per_week: 2,
      requires_lab: false,
      lab_type: null,
      can_double_period: false,
      is_pimu: false,
      pimu_group_id: null,
    },
  ];

  const createdSubjects = subjectData.map((s) => subjects.create(s, db));

  // Build a lookup for subjects by code
  const subjectByCode = new Map<string, Subject>();
  for (const s of createdSubjects) {
    subjectByCode.set(s.code, s);
  }

  // ────────── Venues ──────────
  const venueData = [
    { name: 'Classroom 1A', type: 'classroom' as const, capacity: 45 },
    { name: 'Classroom 1B', type: 'classroom' as const, capacity: 45 },
    { name: 'Classroom 2A', type: 'classroom' as const, capacity: 45 },
    { name: 'Classroom 2B', type: 'classroom' as const, capacity: 45 },
    { name: 'Classroom 3A', type: 'classroom' as const, capacity: 45 },
    { name: 'Classroom 3B', type: 'classroom' as const, capacity: 45 },
    { name: 'Biology Lab', type: 'biology_lab' as const, capacity: 40 },
    { name: 'Chemistry Lab', type: 'chemistry_lab' as const, capacity: 40 },
    { name: 'Physics Lab', type: 'physics_lab' as const, capacity: 40 },
    { name: 'Computer Lab', type: 'computer_lab' as const, capacity: 30 },
    { name: 'Sports Field', type: 'field' as const, capacity: 200 },
  ];

  const createdVenues = venueData.map((v) => venues.create(v, db));

  // ────────── Teachers ──────────
  // 15 teachers with subject specializations
  const teacherData: Array<{
    name: string;
    email: string;
    max_lessons_per_week: number;
    subjects: string[]; // subject codes
  }> = [
    {
      name: 'Mr. Kamau',
      email: 'kamau@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['MAT'],
    },
    {
      name: 'Mrs. Ochieng',
      email: 'ochieng@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['MAT'],
    },
    {
      name: 'Mr. Mutua',
      email: 'mutua@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['MAT'],
    },
    {
      name: 'Ms. Akinyi',
      email: 'akinyi@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['ENG'],
    },
    {
      name: 'Mr. Njoroge',
      email: 'njoroge@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['ENG'],
    },
    {
      name: 'Mrs. Wanjiku',
      email: 'wanjiku@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['KIS'],
    },
    {
      name: 'Dr. Mwangi',
      email: 'mwangi@maplewood.co.ke',
      max_lessons_per_week: 30,
      subjects: ['BIO', 'CHE'],
    },
    {
      name: 'Mr. Otieno',
      email: 'otieno@maplewood.co.ke',
      max_lessons_per_week: 30,
      subjects: ['CHE', 'PHY'],
    },
    {
      name: 'Mrs. Kariuki',
      email: 'kariuki@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['HIS', 'GEO'],
    },
    {
      name: 'Mr. Omondi',
      email: 'omondi@maplewood.co.ke',
      max_lessons_per_week: 20,
      subjects: ['CRE'],
    },
    {
      name: 'Mrs. Muthoni',
      email: 'muthoni@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['BUS'],
    },
    {
      name: 'Mr. Kiprop',
      email: 'kiprop@maplewood.co.ke',
      max_lessons_per_week: 20,
      subjects: ['COM'],
    },
    {
      name: 'Mr. Wafula',
      email: 'wafula@maplewood.co.ke',
      max_lessons_per_week: 20,
      subjects: ['PE'],
    },
    {
      name: 'Ms. Nyambura',
      email: 'nyambura@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['BIO', 'PHY'],
    },
    {
      name: 'Mr. Kimani',
      email: 'kimani@maplewood.co.ke',
      max_lessons_per_week: 28,
      subjects: ['HIS', 'GEO', 'BUS'],
    },
  ];

  const createdTeachers: Teacher[] = [];
  for (const t of teacherData) {
    const teacher = teachers.create(
      {
        name: t.name,
        email: t.email,
        max_lessons_per_week: t.max_lessons_per_week,
      },
      db
    );
    createdTeachers.push(teacher);

    // Link subjects
    for (const code of t.subjects) {
      const subject = subjectByCode.get(code);
      if (subject) {
        teachers.addSubject(teacher.id, subject.id, db);
      }
    }
  }

  // Build teacher lookup by subject code
  // Returns list of teachers who can teach a given subject code
  function getTeachersForSubject(code: string): Teacher[] {
    const subject = subjectByCode.get(code);
    if (!subject) return [];
    return teachers.getTeachersBySubject(subject.id, db);
  }

  // ────────── Subject Allocations ──────────
  // Defines which classes take which subjects with which teachers.
  //
  // Strategy:
  // - Form 1 & 2: All students take all core subjects
  //   Core: MAT, ENG, KIS, BIO, CHE, PHY, HIS, GEO, CRE, BUS, COM, PE
  //   But we adjust lessons to fit: total = 7+5+4+4+4+3+3+3+2+3+2+2 = 42 (fits in 40 with some adjustments)
  //
  // - Form 3 & 4: Students specialize
  //   Stream A (Sciences): MAT(7), ENG(5), KIS(4), BIO(5), CHE(5), PHY(4), CRE(2), COM(2), PE(2) = 36
  //   Stream B (Humanities): MAT(7), ENG(5), KIS(4), HIS(3), GEO(3), BUS(3), BIO(3), CRE(2), COM(2), PE(2) = 34
  //
  // We need to make sure total slots per class <= 40 (5 days * 8 periods)

  interface AllocationSpec {
    subjectCode: string;
    lessons: number;
  }

  // Form 1 & 2: Same curriculum for both streams
  const lowerFormCurriculum: AllocationSpec[] = [
    { subjectCode: 'MAT', lessons: 7 },
    { subjectCode: 'ENG', lessons: 5 },
    { subjectCode: 'KIS', lessons: 4 },
    { subjectCode: 'BIO', lessons: 4 },
    { subjectCode: 'CHE', lessons: 4 },
    { subjectCode: 'PHY', lessons: 3 },
    { subjectCode: 'HIS', lessons: 3 },
    { subjectCode: 'GEO', lessons: 3 },
    { subjectCode: 'CRE', lessons: 2 },
    { subjectCode: 'BUS', lessons: 2 },
    { subjectCode: 'COM', lessons: 1 },
    { subjectCode: 'PE', lessons: 2 },
  ]; // Total: 40

  // Form 3 & 4, Stream A (Sciences)
  const scienceCurriculum: AllocationSpec[] = [
    { subjectCode: 'MAT', lessons: 7 },
    { subjectCode: 'ENG', lessons: 5 },
    { subjectCode: 'KIS', lessons: 4 },
    { subjectCode: 'BIO', lessons: 5 },
    { subjectCode: 'CHE', lessons: 5 },
    { subjectCode: 'PHY', lessons: 4 },
    { subjectCode: 'CRE', lessons: 2 },
    { subjectCode: 'COM', lessons: 2 },
    { subjectCode: 'PE', lessons: 2 },
  ]; // Total: 36, 4 free periods

  // Form 3 & 4, Stream B (Humanities)
  const humanitiesCurriculum: AllocationSpec[] = [
    { subjectCode: 'MAT', lessons: 6 },
    { subjectCode: 'ENG', lessons: 5 },
    { subjectCode: 'KIS', lessons: 4 },
    { subjectCode: 'BIO', lessons: 3 },
    { subjectCode: 'HIS', lessons: 3 },
    { subjectCode: 'GEO', lessons: 3 },
    { subjectCode: 'BUS', lessons: 3 },
    { subjectCode: 'CRE', lessons: 2 },
    { subjectCode: 'COM', lessons: 2 },
    { subjectCode: 'PE', lessons: 2 },
  ]; // Total: 33, 7 free periods (study periods)

  // Round-robin teacher assignment index per subject
  const teacherIndex = new Map<string, number>();

  function getNextTeacher(subjectCode: string): Teacher {
    const available = getTeachersForSubject(subjectCode);
    if (available.length === 0) {
      throw new Error(`No teachers available for subject: ${subjectCode}`);
    }
    const idx = teacherIndex.get(subjectCode) ?? 0;
    const teacher = available[idx % available.length]!;
    teacherIndex.set(subjectCode, idx + 1);
    return teacher;
  }

  function getCurriculumForClass(
    form: number,
    stream: string
  ): AllocationSpec[] {
    if (form <= 2) return lowerFormCurriculum;
    if (stream === 'A') return scienceCurriculum;
    return humanitiesCurriculum;
  }

  let allocationCount = 0;
  for (const cls of createdClasses) {
    const curriculum = getCurriculumForClass(cls.form, cls.stream);
    for (const spec of curriculum) {
      const subject = subjectByCode.get(spec.subjectCode)!;
      const teacher = getNextTeacher(spec.subjectCode);
      allocations.create(
        {
          class_id: cls.id,
          subject_id: subject.id,
          teacher_id: teacher.id,
          lessons_per_week: spec.lessons,
        },
        db
      );
      allocationCount++;
    }
  }

  // Set class teachers (first few teachers)
  for (let i = 0; i < createdClasses.length; i++) {
    const teacher = createdTeachers[i % createdTeachers.length]!;
    classes.update(
      createdClasses[i]!.id,
      { class_teacher_id: teacher.id },
      db
    );
  }

  return {
    classes: createdClasses,
    subjects: createdSubjects,
    teachers: createdTeachers,
    venues: createdVenues,
    allocationCount,
  };
}

// ──────────────────────────────────────────────
// CLI entrypoint
// ──────────────────────────────────────────────

// Run when executed directly (works with both bun and tsx)
const isMain = import.meta.url === `file://${process.argv[1]}` ||
               (typeof require !== 'undefined' && require.main === module) ||
               process.argv[1]?.endsWith('seed-database.ts');

if (isMain) {
  const dbPathArg = process.argv.indexOf('--db-path');
  const dbPath =
    dbPathArg !== -1
      ? process.argv[dbPathArg + 1]!
      : './timetabler-seed.db';

  console.log(`Seeding database at: ${dbPath}`);

  try {
    const result = seedDatabase(dbPath);
    console.log('\nSeed complete!');
    console.log(`  Classes:      ${result.classes.length}`);
    console.log(`  Subjects:     ${result.subjects.length}`);
    console.log(`  Teachers:     ${result.teachers.length}`);
    console.log(`  Venues:       ${result.venues.length}`);
    console.log(`  Allocations:  ${result.allocationCount}`);

    // Show summary
    const allAllocs = allocations.getAllWithDetails();
    console.log('\n── Subject Allocations ──');
    let currentClass = '';
    for (const a of allAllocs) {
      const className = `Form ${a.class_form}${a.class_stream}`;
      if (className !== currentClass) {
        currentClass = className;
        console.log(`\n  ${className}:`);
      }
      console.log(
        `    ${a.subject_code.padEnd(4)} (${a.lessons_per_week} lessons) → ${a.teacher_name}`
      );
    }

    // Show total lessons per class
    console.log('\n── Lessons per class ──');
    for (const cls of result.classes) {
      const classAllocs = allocations.getByClass(cls.id);
      const total = classAllocs.reduce((sum, a) => sum + a.lessons_per_week, 0);
      console.log(
        `  Form ${cls.form}${cls.stream}: ${total}/40 slots used`
      );
    }
  } finally {
    closeDatabase();
  }
}
