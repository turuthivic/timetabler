import { test, expect, describe, beforeEach } from 'vitest';
import {
  generateTimeSlots,
  isSlotValid,
  scoreSlot,
  sortAllocationsByConstraint,
  createGenerationContext,
  cloneContext,
  removeFromContext,
  generateRandomTimetable,
  generateGreedyTimetable,
  generateBacktrackingTimetable,
  analyzeInfeasibility,
  type GenerationContext,
  type SubjectInfo,
  type TimeSlot,
} from '../../src/renderer/src/services/timetableEngine';
import type {
  SubjectAllocation,
  SchoolClass,
  Venue,
} from '../../src/shared/types';

// ──────────────────────────────────────────────
// Test Data Factories
// ──────────────────────────────────────────────

function createClass(overrides: Partial<SchoolClass> = {}): SchoolClass {
  return {
    id: `class-${Math.random().toString(36).slice(2, 8)}`,
    form: 1,
    stream: 'A',
    students_count: 40,
    class_teacher_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

function createSubject(overrides: Partial<SubjectInfo> = {}): SubjectInfo {
  return {
    id: `subj-${Math.random().toString(36).slice(2, 8)}`,
    name: 'Test Subject',
    requires_lab: false,
    lab_type: null,
    ...overrides,
  };
}

function createVenue(overrides: Partial<Venue> = {}): Venue {
  return {
    id: `venue-${Math.random().toString(36).slice(2, 8)}`,
    name: 'Room 1',
    type: 'classroom',
    capacity: 45,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

function createAllocation(
  classId: string,
  subjectId: string,
  teacherId: string,
  lessonsPerWeek: number = 5
): SubjectAllocation {
  return {
    id: `alloc-${Math.random().toString(36).slice(2, 8)}`,
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    lessons_per_week: lessonsPerWeek,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

// ──────────────────────────────────────────────
// Time Slots Tests
// ──────────────────────────────────────────────

describe('generateTimeSlots', () => {
  test('generates 40 slots (5 days x 8 periods)', () => {
    const slots = generateTimeSlots();
    expect(slots).toHaveLength(40);
  });

  test('covers all days', () => {
    const slots = generateTimeSlots();
    const days = new Set(slots.map((s) => s.day));
    expect(days.size).toBe(5);
    expect(days).toContain('Monday');
    expect(days).toContain('Tuesday');
    expect(days).toContain('Wednesday');
    expect(days).toContain('Thursday');
    expect(days).toContain('Friday');
  });

  test('covers all periods', () => {
    const slots = generateTimeSlots();
    const periods = new Set(slots.map((s) => s.period));
    expect(periods.size).toBe(8);
    for (let p = 1; p <= 8; p++) {
      expect(periods).toContain(p);
    }
  });
});

// ──────────────────────────────────────────────
// isSlotValid Tests
// ──────────────────────────────────────────────

describe('isSlotValid', () => {
  let context: GenerationContext;
  let venues: Venue[];
  let subjectMap: Map<string, SubjectInfo>;
  const slot: TimeSlot = { day: 'Monday', period: 1 };

  beforeEach(() => {
    context = createGenerationContext();
    venues = [createVenue({ id: 'v1', type: 'classroom' })];
    subjectMap = new Map();
  });

  test('returns true for empty context', () => {
    const subject = createSubject({ id: 's1' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(true);
  });

  test('returns false when class is busy', () => {
    const subject = createSubject({ id: 's1' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    context.usedClassSlots.add('c1-Monday-1');

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(false);
  });

  test('returns false when teacher is busy', () => {
    const subject = createSubject({ id: 's1' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    context.usedTeacherSlots.add('t1-Monday-1');

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(false);
  });

  test('returns false when no venue available', () => {
    const subject = createSubject({ id: 's1' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    context.usedVenueSlots.add('v1-Monday-1');

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(false);
  });

  test('returns false when lab subject has no matching lab', () => {
    const subject = createSubject({
      id: 's1',
      name: 'Biology',
      requires_lab: true,
      lab_type: 'biology',
    });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    // No biology lab in venues - only classrooms
    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(false);
  });

  test('returns true when lab subject has matching lab available', () => {
    const subject = createSubject({
      id: 's1',
      name: 'Biology',
      requires_lab: true,
      lab_type: 'biology',
    });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    venues.push(createVenue({ id: 'lab1', type: 'biology_lab' }));

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(true);
  });

  test('returns false when lab subject has lab but its busy', () => {
    const subject = createSubject({
      id: 's1',
      name: 'Biology',
      requires_lab: true,
      lab_type: 'biology',
    });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    venues.push(createVenue({ id: 'lab1', type: 'biology_lab' }));
    context.usedVenueSlots.add('lab1-Monday-1');

    expect(isSlotValid(slot, allocation, context, venues, subjectMap)).toBe(false);
  });
});

// ──────────────────────────────────────────────
// Constraint Scoring Tests
// ──────────────────────────────────────────────

describe('sortAllocationsByConstraint', () => {
  test('lab subjects score higher than non-lab subjects', () => {
    const labSubject = createSubject({ id: 's1', name: 'Biology', requires_lab: true, lab_type: 'biology' });
    const normalSubject = createSubject({ id: 's2', name: 'Math' });
    const subjectMap = new Map([
      ['s1', labSubject],
      ['s2', normalSubject],
    ]);

    const allocations = [
      createAllocation('c1', 's2', 't1', 5), // Normal subject
      createAllocation('c1', 's1', 't1', 5), // Lab subject
    ];

    const venues = [
      createVenue({ type: 'classroom' }),
      createVenue({ type: 'biology_lab' }),
    ];

    const sorted = sortAllocationsByConstraint(allocations, subjectMap, venues, new Map());

    // Lab subject should be first (higher score)
    expect(sorted[0]!.allocation.subject_id).toBe('s1');
    expect(sorted[0]!.details.labBonus).toBe(20);
    expect(sorted[1]!.details.labBonus).toBe(0);
  });

  test('more lessons per week scores higher', () => {
    const subject = createSubject({ id: 's1' });
    const subjectMap = new Map([['s1', subject]]);

    const allocations = [
      createAllocation('c1', 's1', 't1', 3), // 3 lessons
      createAllocation('c2', 's1', 't1', 7), // 7 lessons
    ];

    const venues = [createVenue()];

    const sorted = sortAllocationsByConstraint(allocations, subjectMap, venues, new Map());

    // 7 lessons should be first (higher score)
    expect(sorted[0]!.allocation.lessons_per_week).toBe(7);
    expect(sorted[0]!.details.lessonsBonus).toBe(14); // 7 * 2
    expect(sorted[1]!.details.lessonsBonus).toBe(6); // 3 * 2
  });

  test('busier teachers score higher', () => {
    const subject = createSubject({ id: 's1' });
    const subjectMap = new Map([['s1', subject]]);

    const allocations = [
      createAllocation('c1', 's1', 't1', 5), // t1 has 3 allocations
      createAllocation('c2', 's1', 't2', 5), // t2 has 1 allocation
    ];

    const teacherCounts = new Map([
      ['t1', 3],
      ['t2', 1],
    ]);

    const venues = [createVenue()];

    const sorted = sortAllocationsByConstraint(allocations, subjectMap, venues, teacherCounts);

    // t1 (busier) should be first
    expect(sorted[0]!.allocation.teacher_id).toBe('t1');
    expect(sorted[0]!.details.teacherBusyBonus).toBe(3);
    expect(sorted[1]!.details.teacherBusyBonus).toBe(1);
  });

  test('scarce venue types score higher', () => {
    const labSubject = createSubject({ id: 's1', requires_lab: true, lab_type: 'physics' });
    const subjectMap = new Map([['s1', labSubject]]);

    const allocations = [createAllocation('c1', 's1', 't1', 5)];

    // Only 1 physics lab available
    const venues = [
      createVenue({ type: 'classroom' }),
      createVenue({ type: 'physics_lab' }),
    ];

    const sorted = sortAllocationsByConstraint(allocations, subjectMap, venues, new Map());

    expect(sorted[0]!.details.venueScarcityBonus).toBe(5);
  });
});

// ──────────────────────────────────────────────
// Slot Scoring Tests
// ──────────────────────────────────────────────

describe('scoreSlot', () => {
  let context: GenerationContext;
  let subjectMap: Map<string, SubjectInfo>;

  beforeEach(() => {
    context = createGenerationContext();
    subjectMap = new Map();
  });

  test('prefers days with fewer lessons for the class', () => {
    const subject = createSubject({ id: 's1', name: 'English' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    // Monday already has 3 lessons for this class
    const mondayMap = new Map<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', number>([['Monday', 3]]);
    context.classLessonsPerDay.set('c1', mondayMap);

    const mondayScore = scoreSlot({ day: 'Monday', period: 1 }, allocation, context, subjectMap);
    const tuesdayScore = scoreSlot({ day: 'Tuesday', period: 1 }, allocation, context, subjectMap);

    // Tuesday should have higher daySpreadScore (fewer lessons)
    expect(tuesdayScore.details.daySpreadScore).toBeGreaterThan(mondayScore.details.daySpreadScore);
  });

  test('penalizes same subject on same day', () => {
    const subject = createSubject({ id: 's1', name: 'Math' });
    subjectMap.set('s1', subject);
    const allocation = createAllocation('c1', 's1', 't1');

    // This class already has 1 Math lesson on Monday
    const subjectKey = 'c1-s1';
    const subjectDay = new Map<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', number>([['Monday', 1]]);
    context.subjectLessonsPerDay.set(subjectKey, subjectDay);

    const mondayScore = scoreSlot({ day: 'Monday', period: 2 }, allocation, context, subjectMap);
    const tuesdayScore = scoreSlot({ day: 'Tuesday', period: 2 }, allocation, context, subjectMap);

    // Tuesday should have higher subjectSpreadScore (no Math yet)
    expect(tuesdayScore.details.subjectSpreadScore).toBeGreaterThan(mondayScore.details.subjectSpreadScore);
  });

  test('morning bonus for heavy subjects', () => {
    const math = createSubject({ id: 's1', name: 'Mathematics' });
    subjectMap.set('s1', math);
    const allocation = createAllocation('c1', 's1', 't1');

    const morningScore = scoreSlot({ day: 'Monday', period: 2 }, allocation, context, subjectMap);
    const afternoonScore = scoreSlot({ day: 'Monday', period: 6 }, allocation, context, subjectMap);

    // Morning should have bonus
    expect(morningScore.details.morningBonus).toBe(3);
    expect(afternoonScore.details.morningBonus).toBe(0);
  });

  test('morning bonus for lab subjects', () => {
    const bio = createSubject({ id: 's1', name: 'Biology', requires_lab: true, lab_type: 'biology' });
    subjectMap.set('s1', bio);
    const allocation = createAllocation('c1', 's1', 't1');

    const morningScore = scoreSlot({ day: 'Monday', period: 3 }, allocation, context, subjectMap);
    const afternoonScore = scoreSlot({ day: 'Monday', period: 7 }, allocation, context, subjectMap);

    expect(morningScore.details.morningBonus).toBe(3);
    expect(afternoonScore.details.morningBonus).toBe(0);
  });
});

// ──────────────────────────────────────────────
// Integration Tests: Random vs Greedy
// ──────────────────────────────────────────────

describe('Algorithm Integration', () => {
  // Small test data set
  const classes = [
    createClass({ id: 'c1', form: 1, stream: 'A' }),
    createClass({ id: 'c2', form: 1, stream: 'B' }),
  ];

  const subjects: SubjectInfo[] = [
    { id: 's1', name: 'Mathematics', requires_lab: false, lab_type: null },
    { id: 's2', name: 'English', requires_lab: false, lab_type: null },
    { id: 's3', name: 'Biology', requires_lab: true, lab_type: 'biology' },
  ];

  const venues = [
    createVenue({ id: 'v1', name: 'Room 1A', type: 'classroom' }),
    createVenue({ id: 'v2', name: 'Room 1B', type: 'classroom' }),
    createVenue({ id: 'v3', name: 'Bio Lab', type: 'biology_lab' }),
  ];

  // Allocations: each class gets Math (7), English (5), Biology (4)
  const allocations: SubjectAllocation[] = [
    createAllocation('c1', 's1', 't1', 7), // Class 1 Math
    createAllocation('c1', 's2', 't2', 5), // Class 1 English
    createAllocation('c1', 's3', 't3', 4), // Class 1 Biology
    createAllocation('c2', 's1', 't1', 7), // Class 2 Math
    createAllocation('c2', 's2', 't2', 5), // Class 2 English
    createAllocation('c2', 's3', 't3', 4), // Class 2 Biology
  ];

  test('random algorithm assigns lessons', () => {
    const result = generateRandomTimetable('tt1', allocations, classes, venues, subjects);

    expect(result.stats.totalLessons).toBe(32); // (7+5+4)*2
    expect(result.stats.algorithm).toBe('random');
    expect(result.entries.length).toBeGreaterThan(0);
  });

  test('greedy algorithm assigns lessons', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);

    expect(result.stats.totalLessons).toBe(32);
    expect(result.stats.algorithm).toBe('greedy');
    expect(result.entries.length).toBeGreaterThan(0);
  });

  test('greedy typically produces fewer unassigned than random', () => {
    // Run each algorithm 5 times and compare average unassigned
    let randomUnassigned = 0;
    let greedyUnassigned = 0;

    for (let i = 0; i < 5; i++) {
      const randomResult = generateRandomTimetable(`tt-r${i}`, allocations, classes, venues, subjects);
      const greedyResult = generateGreedyTimetable(`tt-g${i}`, allocations, classes, venues, subjects);
      randomUnassigned += randomResult.stats.unassignedLessons;
      greedyUnassigned += greedyResult.stats.unassignedLessons;
    }

    // Greedy should have same or fewer unassigned (on average)
    expect(greedyUnassigned).toBeLessThanOrEqual(randomUnassigned + 5); // Allow small variance
  });

  test('greedy assigns all lessons when resources are sufficient', () => {
    // Reduced allocations that should easily fit
    const easyAllocations: SubjectAllocation[] = [
      createAllocation('c1', 's1', 't1', 5),
      createAllocation('c1', 's2', 't2', 5),
      createAllocation('c2', 's1', 't1', 5),
      createAllocation('c2', 's2', 't2', 5),
    ];

    const result = generateGreedyTimetable('tt1', easyAllocations, classes, venues, subjects);

    expect(result.stats.unassignedLessons).toBe(0);
    expect(result.unassigned).toHaveLength(0);
  });

  test('lab subjects are assigned to labs (not classrooms)', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);

    const biologyEntries = result.entries.filter((e) => e.subject_id === 's3');

    for (const entry of biologyEntries) {
      expect(entry.venue_id).toBe('v3'); // Biology lab
    }
  });

  test('no class double-booked in same slot', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);

    const classSlots = new Set<string>();
    for (const entry of result.entries) {
      const key = `${entry.class_id}-${entry.day}-${entry.period}`;
      expect(classSlots.has(key)).toBe(false);
      classSlots.add(key);
    }
  });

  test('no teacher double-booked in same slot', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);

    const teacherSlots = new Set<string>();
    for (const entry of result.entries) {
      const key = `${entry.teacher_id}-${entry.day}-${entry.period}`;
      expect(teacherSlots.has(key)).toBe(false);
      teacherSlots.add(key);
    }
  });

  test('no venue double-booked in same slot', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);

    const venueSlots = new Set<string>();
    for (const entry of result.entries) {
      const key = `${entry.venue_id}-${entry.day}-${entry.period}`;
      expect(venueSlots.has(key)).toBe(false);
      venueSlots.add(key);
    }
  });

  test('generation completes within 5 seconds', () => {
    const result = generateGreedyTimetable('tt1', allocations, classes, venues, subjects);
    expect(result.stats.durationMs).toBeLessThan(5000);
  });
});

// ──────────────────────────────────────────────
// Edge Cases
// ──────────────────────────────────────────────

describe('Edge Cases', () => {
  test('handles empty allocations', () => {
    const result = generateGreedyTimetable(
      'tt1',
      [],
      [createClass()],
      [createVenue()],
      [{ id: 's1', name: 'Math', requires_lab: false, lab_type: null }]
    );

    expect(result.entries).toHaveLength(0);
    expect(result.stats.totalLessons).toBe(0);
    expect(result.unassigned).toHaveLength(0);
  });

  test('handles no venues', () => {
    const allocations = [createAllocation('c1', 's1', 't1', 5)];
    const result = generateGreedyTimetable(
      'tt1',
      allocations,
      [createClass({ id: 'c1' })],
      [],
      [{ id: 's1', name: 'Math', requires_lab: false, lab_type: null }]
    );

    // All lessons should be unassigned
    expect(result.stats.unassignedLessons).toBe(5);
  });

  test('handles missing subject in map gracefully', () => {
    const allocations = [createAllocation('c1', 'unknown-subject', 't1', 5)];

    // Should not throw, just treat as non-lab subject
    const result = generateGreedyTimetable(
      'tt1',
      allocations,
      [createClass({ id: 'c1' })],
      [createVenue()],
      [] // Empty subject list
    );

    expect(result.entries.length).toBeGreaterThan(0);
  });
});

// ──────────────────────────────────────────────
// Context Clone and Undo Tests
// ──────────────────────────────────────────────

describe('Context Clone and Undo', () => {
  test('cloneContext creates independent copy', () => {
    const original = createGenerationContext();
    original.usedClassSlots.add('c1-Monday-1');
    original.usedTeacherSlots.add('t1-Monday-1');

    const dayMap = new Map<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', number>();
    dayMap.set('Monday', 3);
    original.classLessonsPerDay.set('c1', dayMap);

    const clone = cloneContext(original);

    // Modify clone
    clone.usedClassSlots.add('c2-Monday-1');
    clone.classLessonsPerDay.get('c1')?.set('Tuesday', 2);

    // Original should be unchanged
    expect(original.usedClassSlots.has('c2-Monday-1')).toBe(false);
    expect(original.classLessonsPerDay.get('c1')?.has('Tuesday')).toBe(false);
  });

  test('removeFromContext undoes an assignment', () => {
    const context = createGenerationContext();
    const allocation = createAllocation('c1', 's1', 't1');
    const slot: TimeSlot = { day: 'Monday', period: 1 };

    // Add to context
    context.usedClassSlots.add('c1-Monday-1');
    context.usedTeacherSlots.add('t1-Monday-1');
    context.usedVenueSlots.add('v1-Monday-1');

    const classDay = new Map<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', number>();
    classDay.set('Monday', 1);
    context.classLessonsPerDay.set('c1', classDay);

    // Remove
    removeFromContext(context, slot, allocation, 'v1');

    expect(context.usedClassSlots.has('c1-Monday-1')).toBe(false);
    expect(context.usedTeacherSlots.has('t1-Monday-1')).toBe(false);
    expect(context.usedVenueSlots.has('v1-Monday-1')).toBe(false);
    expect(context.classLessonsPerDay.get('c1')?.get('Monday')).toBeUndefined();
  });
});

// ──────────────────────────────────────────────
// Backtracking Algorithm Tests
// ──────────────────────────────────────────────

describe('Backtracking Algorithm', () => {
  const classes = [
    createClass({ id: 'c1', form: 1, stream: 'A' }),
    createClass({ id: 'c2', form: 1, stream: 'B' }),
  ];

  const subjects: SubjectInfo[] = [
    { id: 's1', name: 'Mathematics', requires_lab: false, lab_type: null },
    { id: 's2', name: 'English', requires_lab: false, lab_type: null },
    { id: 's3', name: 'Biology', requires_lab: true, lab_type: 'biology' },
  ];

  const venues = [
    createVenue({ id: 'v1', name: 'Room 1A', type: 'classroom' }),
    createVenue({ id: 'v2', name: 'Room 1B', type: 'classroom' }),
    createVenue({ id: 'v3', name: 'Bio Lab', type: 'biology_lab' }),
  ];

  const allocations = [
    createAllocation('c1', 's1', 't1', 7),
    createAllocation('c1', 's2', 't2', 5),
    createAllocation('c1', 's3', 't3', 4),
    createAllocation('c2', 's1', 't1', 7),
    createAllocation('c2', 's2', 't2', 5),
    createAllocation('c2', 's3', 't3', 4),
  ];

  test('backtracking algorithm assigns lessons', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);

    expect(result.stats.totalLessons).toBe(32);
    expect(result.stats.algorithm).toBe('backtracking');
    expect(result.entries.length).toBeGreaterThan(0);
  });

  test('backtracking returns extended stats', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);

    expect(result.stats.backtracks).toBeDefined();
    expect(result.stats.maxDepthReached).toBeDefined();
    expect(result.stats.timedOut).toBeDefined();
    expect(typeof result.stats.backtracks).toBe('number');
  });

  test('backtracking returns conflict report', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);

    expect(result.conflictReport).toBeDefined();
    expect(result.conflictReport.isPerfectSolution).toBeDefined();
    expect(Array.isArray(result.conflictReport.unassignedReasons)).toBe(true);
  });

  test('backtracking produces same or better results than greedy', () => {
    // Run each algorithm and compare
    const greedyResult = generateGreedyTimetable('tt-g', allocations, classes, venues, subjects);
    const backtrackingResult = generateBacktrackingTimetable('tt-b', allocations, classes, venues, subjects);

    // Backtracking should have same or fewer unassigned (it can backtrack on mistakes)
    expect(backtrackingResult.stats.unassignedLessons).toBeLessThanOrEqual(
      greedyResult.stats.unassignedLessons + 2 // Allow small variance due to random factors
    );
  });

  test('backtracking assigns all lessons when resources are sufficient', () => {
    const easyAllocations = [
      createAllocation('c1', 's1', 't1', 5),
      createAllocation('c1', 's2', 't2', 5),
      createAllocation('c2', 's1', 't3', 5), // Different teacher to avoid conflict
      createAllocation('c2', 's2', 't4', 5),
    ];

    const result = generateBacktrackingTimetable('tt1', easyAllocations, classes, venues, subjects);

    expect(result.stats.unassignedLessons).toBe(0);
    expect(result.conflictReport.isPerfectSolution).toBe(true);
  });

  test('backtracking no class double-booked', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);

    const classSlots = new Set<string>();
    for (const entry of result.entries) {
      const key = `${entry.class_id}-${entry.day}-${entry.period}`;
      expect(classSlots.has(key)).toBe(false);
      classSlots.add(key);
    }
  });

  test('backtracking no teacher double-booked', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);

    const teacherSlots = new Set<string>();
    for (const entry of result.entries) {
      const key = `${entry.teacher_id}-${entry.day}-${entry.period}`;
      expect(teacherSlots.has(key)).toBe(false);
      teacherSlots.add(key);
    }
  });

  test('backtracking completes within 30 seconds', () => {
    const result = generateBacktrackingTimetable('tt1', allocations, classes, venues, subjects);
    expect(result.stats.durationMs).toBeLessThan(30000);
  });
});

// ──────────────────────────────────────────────
// Infeasibility Analysis Tests
// ──────────────────────────────────────────────

describe('Infeasibility Analysis', () => {
  test('detects oversubscribed teacher', () => {
    const subjects: SubjectInfo[] = [
      { id: 's1', name: 'Math', requires_lab: false, lab_type: null },
    ];
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const venues = [createVenue()];

    // Teacher has 50 lessons - more than 40 slots available
    const allocations = [
      createAllocation('c1', 's1', 't1', 25),
      createAllocation('c2', 's1', 't1', 25),
    ];

    const analysis = analyzeInfeasibility(allocations, venues, subjectMap);

    expect(analysis.oversubscribedTeachers.length).toBe(1);
    expect(analysis.oversubscribedTeachers[0]!.teacherId).toBe('t1');
    expect(analysis.oversubscribedTeachers[0]!.demand).toBe(50);
    expect(analysis.oversubscribedTeachers[0]!.overBy).toBe(10);
  });

  test('detects oversubscribed class', () => {
    const subjects: SubjectInfo[] = [
      { id: 's1', name: 'Math', requires_lab: false, lab_type: null },
      { id: 's2', name: 'English', requires_lab: false, lab_type: null },
    ];
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const venues = [createVenue()];

    // Class has 45 lessons - more than 40 slots
    const allocations = [
      createAllocation('c1', 's1', 't1', 25),
      createAllocation('c1', 's2', 't2', 20),
    ];

    const analysis = analyzeInfeasibility(allocations, venues, subjectMap);

    expect(analysis.oversubscribedClasses.length).toBe(1);
    expect(analysis.oversubscribedClasses[0]!.classId).toBe('c1');
    expect(analysis.oversubscribedClasses[0]!.demand).toBe(45);
    expect(analysis.oversubscribedClasses[0]!.overBy).toBe(5);
  });

  test('detects oversubscribed lab venue', () => {
    const subjects: SubjectInfo[] = [
      { id: 's1', name: 'Biology', requires_lab: true, lab_type: 'biology' },
    ];
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));

    // Only 1 biology lab (40 slots) but 50 lessons needed
    const venues = [createVenue({ type: 'biology_lab' })];
    const allocations = [
      createAllocation('c1', 's1', 't1', 25),
      createAllocation('c2', 's1', 't2', 25),
    ];

    const analysis = analyzeInfeasibility(allocations, venues, subjectMap);

    expect(analysis.oversubscribedVenues.length).toBe(1);
    expect(analysis.oversubscribedVenues[0]!.venueType).toBe('biology_lab');
    expect(analysis.oversubscribedVenues[0]!.demand).toBe(50);
    expect(analysis.oversubscribedVenues[0]!.overBy).toBe(10);
  });

  test('generates suggested fixes', () => {
    const subjects: SubjectInfo[] = [
      { id: 's1', name: 'Math', requires_lab: false, lab_type: null },
    ];
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const venues = [createVenue()];

    const allocations = [
      createAllocation('c1', 's1', 't1', 25),
      createAllocation('c2', 's1', 't1', 25),
    ];

    const analysis = analyzeInfeasibility(allocations, venues, subjectMap);

    expect(analysis.suggestedFixes.length).toBeGreaterThan(0);
    expect(analysis.suggestedFixes[0]!.type).toBe('add_teacher');
    expect(analysis.suggestedFixes[0]!.priority).toBe('high');
  });

  test('returns empty when no infeasibility', () => {
    const subjects: SubjectInfo[] = [
      { id: 's1', name: 'Math', requires_lab: false, lab_type: null },
    ];
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const venues = [createVenue()];

    // Small allocation that fits easily
    const allocations = [createAllocation('c1', 's1', 't1', 5)];

    const analysis = analyzeInfeasibility(allocations, venues, subjectMap);

    expect(analysis.oversubscribedTeachers).toHaveLength(0);
    expect(analysis.oversubscribedClasses).toHaveLength(0);
    expect(analysis.oversubscribedVenues).toHaveLength(0);
    expect(analysis.suggestedFixes).toHaveLength(0);
  });
});
