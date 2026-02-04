/**
 * Timetable generation engine — random assignment baseline.
 * Assigns each allocation's lessons to random available time slots.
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
    },
  };
}
