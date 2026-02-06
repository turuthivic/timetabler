/**
 * Timetable generation engine — random and greedy assignment algorithms.
 * Assigns each allocation's lessons to time slots using different strategies.
 */

import type {
  SubjectAllocation,
  SchoolClass,
  Venue,
  Day,
  Period,
  CreateTimetableEntry,
} from '../../../shared/types';
import { DAYS, PERIODS } from '../../../shared/types';

export type Algorithm = 'random' | 'greedy';

export interface TimeSlot {
  day: Day;
  period: Period;
}

export interface GenerationResult {
  entries: CreateTimetableEntry[];
  unassigned: { allocation: SubjectAllocation; remaining: number }[];
  stats: {
    totalLessons: number;
    assignedLessons: number;
    unassignedLessons: number;
    durationMs: number;
    algorithm: Algorithm;
  };
}

/** Subject info needed for generation */
export interface SubjectInfo {
  id: string;
  name: string;
  requires_lab: boolean;
  lab_type: string | null;
}

/** Tracks slot occupancy during generation */
export interface GenerationContext {
  usedClassSlots: Set<string>; // "classId-day-period"
  usedTeacherSlots: Set<string>; // "teacherId-day-period"
  usedVenueSlots: Set<string>; // "venueId-day-period"
  // Track how many lessons each entity has per day (for spread scoring)
  classLessonsPerDay: Map<string, Map<Day, number>>; // classId -> day -> count
  teacherLessonsPerDay: Map<string, Map<Day, number>>; // teacherId -> day -> count
  subjectLessonsPerDay: Map<string, Map<Day, number>>; // "classId-subjectId" -> day -> count
}

/** Score breakdown for allocation prioritization (MCV heuristic) */
export interface AllocationConstraintScore {
  allocation: SubjectAllocation;
  score: number;
  details: {
    labBonus: number;
    lessonsBonus: number;
    teacherBusyBonus: number;
    venueScarcityBonus: number;
  };
}

/** Score breakdown for slot ranking */
export interface SlotScore {
  slot: TimeSlot;
  score: number;
  details: {
    daySpreadScore: number;
    subjectSpreadScore: number;
    morningBonus: number;
    randomFactor: number;
  };
}

/** Generate all 40 time slots (Mon-Fri x Periods 1-8). */
export function generateTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (const day of DAYS) {
    for (const period of PERIODS) {
      slots.push({ day, period });
    }
  }
  return slots;
}

/** Shuffle an array in place (Fisher-Yates). */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/**
 * Find a suitable venue for a given class/subject in a slot.
 * Checks that the venue is not already used in that slot.
 */
function findVenue(
  _classData: SchoolClass,
  allocation: SubjectAllocation,
  slot: TimeSlot,
  venues: Venue[],
  usedVenueSlots: Set<string>,
  subjectMap: Map<string, { requires_lab: boolean; lab_type: string | null }>
): Venue | null {
  const subject = subjectMap.get(allocation.subject_id);
  const slotKey = `${slot.day}-${slot.period}`;

  // If subject requires a lab, try to find a matching lab first
  if (subject?.requires_lab && subject.lab_type) {
    const labType = `${subject.lab_type}_lab`;
    for (const venue of venues) {
      if (venue.type === labType && !usedVenueSlots.has(`${venue.id}-${slotKey}`)) {
        return venue;
      }
    }
  }

  // Otherwise, find any available classroom
  for (const venue of venues) {
    if (
      venue.type === 'classroom' &&
      !usedVenueSlots.has(`${venue.id}-${slotKey}`)
    ) {
      return venue;
    }
  }

  // Fall back to any venue that's free
  for (const venue of venues) {
    if (!usedVenueSlots.has(`${venue.id}-${slotKey}`)) {
      return venue;
    }
  }

  return null;
}

/**
 * Random assignment algorithm.
 * For each allocation, randomly assigns lessons to available slots.
 */
export function generateRandomTimetable(
  timetableId: string,
  allocations: SubjectAllocation[],
  classes: SchoolClass[],
  venues: Venue[],
  subjects: { id: string; requires_lab: boolean; lab_type: string | null }[]
): GenerationResult {
  const start = performance.now();

  // Build lookup maps
  const classMap = new Map(classes.map((c) => [c.id, c]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Track occupied slots
  const usedClassSlots = new Set<string>(); // "classId-day-period"
  const usedTeacherSlots = new Set<string>(); // "teacherId-day-period"
  const usedVenueSlots = new Set<string>(); // "venueId-day-period"

  const entries: CreateTimetableEntry[] = [];
  const unassigned: { allocation: SubjectAllocation; remaining: number }[] = [];

  // Shuffle allocations for randomness
  const shuffledAllocations = shuffle([...allocations]);

  let totalLessons = 0;

  for (const allocation of shuffledAllocations) {
    const classData = classMap.get(allocation.class_id);
    if (!classData) continue;

    let remaining = allocation.lessons_per_week;
    totalLessons += remaining;

    // Get shuffled time slots
    const slots = shuffle(generateTimeSlots());

    for (const slot of slots) {
      if (remaining <= 0) break;

      const slotKey = `${slot.day}-${slot.period}`;
      const classSlotKey = `${allocation.class_id}-${slotKey}`;
      const teacherSlotKey = `${allocation.teacher_id}-${slotKey}`;

      // Check class and teacher availability
      if (usedClassSlots.has(classSlotKey)) continue;
      if (usedTeacherSlots.has(teacherSlotKey)) continue;

      // Find a venue
      const venue = findVenue(
        classData,
        allocation,
        slot,
        venues,
        usedVenueSlots,
        subjectMap
      );
      if (!venue) continue;

      // Assign the lesson
      const venueSlotKey = `${venue.id}-${slotKey}`;
      usedClassSlots.add(classSlotKey);
      usedTeacherSlots.add(teacherSlotKey);
      usedVenueSlots.add(venueSlotKey);

      entries.push({
        timetable_id: timetableId,
        class_id: allocation.class_id,
        subject_id: allocation.subject_id,
        teacher_id: allocation.teacher_id,
        venue_id: venue.id,
        day: slot.day,
        period: slot.period,
        is_double_period: false,
        is_locked: false,
      });

      remaining--;
    }

    if (remaining > 0) {
      unassigned.push({ allocation, remaining });
    }
  }

  const durationMs = performance.now() - start;

  return {
    entries,
    unassigned,
    stats: {
      totalLessons,
      assignedLessons: entries.length,
      unassignedLessons: totalLessons - entries.length,
      durationMs,
      algorithm: 'random' as const,
    },
  };
}

// ──────────────────────────────────────────────
// Greedy Algorithm Helpers
// ──────────────────────────────────────────────

/** Create a fresh generation context for tracking slot usage */
export function createGenerationContext(): GenerationContext {
  return {
    usedClassSlots: new Set(),
    usedTeacherSlots: new Set(),
    usedVenueSlots: new Set(),
    classLessonsPerDay: new Map(),
    teacherLessonsPerDay: new Map(),
    subjectLessonsPerDay: new Map(),
  };
}

/** Build a slot key string for lookups */
function slotKey(day: Day, period: Period): string {
  return `${day}-${period}`;
}

/**
 * Check if a slot is valid for an allocation.
 * Returns true if class, teacher, and a suitable venue are all available.
 */
export function isSlotValid(
  slot: TimeSlot,
  allocation: SubjectAllocation,
  context: GenerationContext,
  venues: Venue[],
  subjectMap: Map<string, SubjectInfo>
): boolean {
  const key = slotKey(slot.day, slot.period);

  // Check class availability
  if (context.usedClassSlots.has(`${allocation.class_id}-${key}`)) {
    return false;
  }

  // Check teacher availability
  if (context.usedTeacherSlots.has(`${allocation.teacher_id}-${key}`)) {
    return false;
  }

  // Check if a suitable venue is available
  const subject = subjectMap.get(allocation.subject_id);

  if (subject?.requires_lab && subject.lab_type) {
    // Lab subject - must have matching lab available
    const labType = `${subject.lab_type}_lab`;
    const hasAvailableLab = venues.some(
      (v) => v.type === labType && !context.usedVenueSlots.has(`${v.id}-${key}`)
    );
    return hasAvailableLab;
  }

  // Non-lab subject - any classroom or fallback venue works
  const hasAvailableVenue = venues.some(
    (v) => !context.usedVenueSlots.has(`${v.id}-${key}`)
  );
  return hasAvailableVenue;
}

/**
 * Find and return a suitable venue for the allocation in the given slot.
 * Assumes isSlotValid has already been checked.
 */
function findVenueForSlot(
  slot: TimeSlot,
  allocation: SubjectAllocation,
  context: GenerationContext,
  venues: Venue[],
  subjectMap: Map<string, SubjectInfo>
): Venue | null {
  const key = slotKey(slot.day, slot.period);
  const subject = subjectMap.get(allocation.subject_id);

  // Lab subjects get matching lab
  if (subject?.requires_lab && subject.lab_type) {
    const labType = `${subject.lab_type}_lab`;
    for (const venue of venues) {
      if (venue.type === labType && !context.usedVenueSlots.has(`${venue.id}-${key}`)) {
        return venue;
      }
    }
    return null; // No lab available (shouldn't happen if isSlotValid passed)
  }

  // Prefer classrooms for non-lab subjects
  for (const venue of venues) {
    if (venue.type === 'classroom' && !context.usedVenueSlots.has(`${venue.id}-${key}`)) {
      return venue;
    }
  }

  // Fallback to any available venue
  for (const venue of venues) {
    if (!context.usedVenueSlots.has(`${venue.id}-${key}`)) {
      return venue;
    }
  }

  return null;
}

/**
 * Score allocations by constraint level (MCV heuristic).
 * Higher score = more constrained = process first.
 */
export function sortAllocationsByConstraint(
  allocations: SubjectAllocation[],
  subjectMap: Map<string, SubjectInfo>,
  venues: Venue[],
  teacherAllocationCounts: Map<string, number>
): AllocationConstraintScore[] {
  // Count available venues by type
  const labCounts = new Map<string, number>();
  const classroomCount = venues.filter((v) => v.type === 'classroom').length;

  for (const venue of venues) {
    if (venue.type.endsWith('_lab')) {
      const current = labCounts.get(venue.type) ?? 0;
      labCounts.set(venue.type, current + 1);
    }
  }

  const scored: AllocationConstraintScore[] = allocations.map((allocation) => {
    const subject = subjectMap.get(allocation.subject_id);
    const teacherCount = teacherAllocationCounts.get(allocation.teacher_id) ?? 0;

    // Lab subjects are more constrained (+20 points)
    const labBonus = subject?.requires_lab ? 20 : 0;

    // More lessons per week = harder to fit (+2 per lesson)
    const lessonsBonus = allocation.lessons_per_week * 2;

    // Busier teachers are more constrained (+1 per allocation they have)
    const teacherBusyBonus = teacherCount;

    // Single venue type available = very constrained (+5)
    let venueScarcityBonus = 0;
    if (subject?.requires_lab && subject.lab_type) {
      const labType = `${subject.lab_type}_lab`;
      const availableLabs = labCounts.get(labType) ?? 0;
      if (availableLabs === 1) {
        venueScarcityBonus = 5;
      } else if (availableLabs === 0) {
        venueScarcityBonus = 50; // Critical - no labs at all!
      }
    } else if (classroomCount <= 2) {
      venueScarcityBonus = 3;
    }

    const score = labBonus + lessonsBonus + teacherBusyBonus + venueScarcityBonus;

    return {
      allocation,
      score,
      details: {
        labBonus,
        lessonsBonus,
        teacherBusyBonus,
        venueScarcityBonus,
      },
    };
  });

  // Sort descending by score (most constrained first)
  scored.sort((a, b) => b.score - a.score);

  return scored;
}

// Heavy subjects that benefit from morning slots
const HEAVY_SUBJECTS = new Set([
  'mathematics',
  'math',
  'maths',
  'physics',
  'chemistry',
  'biology',
  'english',
  'kiswahili',
]);

/**
 * Score a slot for a given allocation.
 * Higher score = more preferred slot.
 */
export function scoreSlot(
  slot: TimeSlot,
  allocation: SubjectAllocation,
  context: GenerationContext,
  subjectMap: Map<string, SubjectInfo>
): SlotScore {
  const subjectKey = `${allocation.class_id}-${allocation.subject_id}`;
  const subject = subjectMap.get(allocation.subject_id);

  // Prefer days with fewer lessons for this class (even distribution)
  const classDay = context.classLessonsPerDay.get(allocation.class_id);
  const classLessonsToday = classDay?.get(slot.day) ?? 0;
  // Score inversely: 0 lessons = +10, 8 lessons = +2
  const daySpreadScore = Math.max(0, 10 - classLessonsToday);

  // Penalize same subject on same day (spread subjects across week)
  const subjectDay = context.subjectLessonsPerDay.get(subjectKey);
  const subjectLessonsToday = subjectDay?.get(slot.day) ?? 0;
  // Strong penalty for multiple same-subject lessons on one day
  const subjectSpreadScore = subjectLessonsToday === 0 ? 5 : -3 * subjectLessonsToday;

  // Morning bonus for heavy subjects (periods 1-4)
  let morningBonus = 0;
  if (subject) {
    const subjectName = subject.name.toLowerCase();
    const isHeavy = HEAVY_SUBJECTS.has(subjectName) || subject.requires_lab;
    if (isHeavy && slot.period <= 4) {
      morningBonus = 3;
    }
  }

  // Small random factor to vary results (0-2)
  const randomFactor = Math.random() * 2;

  const score = daySpreadScore + subjectSpreadScore + morningBonus + randomFactor;

  return {
    slot,
    score,
    details: {
      daySpreadScore,
      subjectSpreadScore,
      morningBonus,
      randomFactor,
    },
  };
}

/**
 * Update the generation context after assigning a slot.
 */
function updateContext(
  context: GenerationContext,
  slot: TimeSlot,
  allocation: SubjectAllocation,
  venueId: string
): void {
  const key = slotKey(slot.day, slot.period);

  // Mark slots as used
  context.usedClassSlots.add(`${allocation.class_id}-${key}`);
  context.usedTeacherSlots.add(`${allocation.teacher_id}-${key}`);
  context.usedVenueSlots.add(`${venueId}-${key}`);

  // Update lessons-per-day tracking
  const classDay = context.classLessonsPerDay.get(allocation.class_id) ?? new Map();
  classDay.set(slot.day, (classDay.get(slot.day) ?? 0) + 1);
  context.classLessonsPerDay.set(allocation.class_id, classDay);

  const teacherDay = context.teacherLessonsPerDay.get(allocation.teacher_id) ?? new Map();
  teacherDay.set(slot.day, (teacherDay.get(slot.day) ?? 0) + 1);
  context.teacherLessonsPerDay.set(allocation.teacher_id, teacherDay);

  const subjectKey = `${allocation.class_id}-${allocation.subject_id}`;
  const subjectDay = context.subjectLessonsPerDay.get(subjectKey) ?? new Map();
  subjectDay.set(slot.day, (subjectDay.get(slot.day) ?? 0) + 1);
  context.subjectLessonsPerDay.set(subjectKey, subjectDay);
}

// ──────────────────────────────────────────────
// Greedy Timetable Generation
// ──────────────────────────────────────────────

/**
 * Greedy assignment algorithm.
 * Processes most constrained allocations first (MCV heuristic),
 * assigns each lesson to the best available slot (scored by preference).
 */
export function generateGreedyTimetable(
  timetableId: string,
  allocations: SubjectAllocation[],
  _classes: SchoolClass[],
  venues: Venue[],
  subjects: SubjectInfo[]
): GenerationResult {
  const start = performance.now();

  // Build subject lookup map
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Count allocations per teacher (for constraint scoring)
  const teacherAllocationCounts = new Map<string, number>();
  for (const alloc of allocations) {
    const count = teacherAllocationCounts.get(alloc.teacher_id) ?? 0;
    teacherAllocationCounts.set(alloc.teacher_id, count + 1);
  }

  // Sort allocations by constraint score (most constrained first)
  const sortedAllocations = sortAllocationsByConstraint(
    allocations,
    subjectMap,
    venues,
    teacherAllocationCounts
  );

  // Initialize tracking context
  const context = createGenerationContext();

  // Generate all time slots once
  const allSlots = generateTimeSlots();

  const entries: CreateTimetableEntry[] = [];
  const unassigned: { allocation: SubjectAllocation; remaining: number }[] = [];
  let totalLessons = 0;

  // Process each allocation in constraint order
  for (const { allocation } of sortedAllocations) {
    let remaining = allocation.lessons_per_week;
    totalLessons += remaining;

    // Assign each lesson needed
    while (remaining > 0) {
      // Find all valid slots for this allocation
      const validSlots = allSlots.filter((slot) =>
        isSlotValid(slot, allocation, context, venues, subjectMap)
      );

      if (validSlots.length === 0) {
        break; // No more valid slots available
      }

      // Score each valid slot and pick the best
      const scoredSlots = validSlots
        .map((slot) => scoreSlot(slot, allocation, context, subjectMap))
        .sort((a, b) => b.score - a.score);

      const bestSlot = scoredSlots[0]!.slot;

      // Find a venue for the slot
      const venue = findVenueForSlot(bestSlot, allocation, context, venues, subjectMap);
      if (!venue) {
        break; // No venue available (shouldn't happen if isSlotValid passed)
      }

      // Assign the lesson
      entries.push({
        timetable_id: timetableId,
        class_id: allocation.class_id,
        subject_id: allocation.subject_id,
        teacher_id: allocation.teacher_id,
        venue_id: venue.id,
        day: bestSlot.day,
        period: bestSlot.period,
        is_double_period: false,
        is_locked: false,
      });

      // Update context with the new assignment
      updateContext(context, bestSlot, allocation, venue.id);
      remaining--;
    }

    if (remaining > 0) {
      unassigned.push({ allocation, remaining });
    }
  }

  const durationMs = performance.now() - start;

  return {
    entries,
    unassigned,
    stats: {
      totalLessons,
      assignedLessons: entries.length,
      unassignedLessons: totalLessons - entries.length,
      durationMs,
      algorithm: 'greedy' as const,
    },
  };
}
