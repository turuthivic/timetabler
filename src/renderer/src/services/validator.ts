/**
 * Timetable conflict detection and validation.
 */

import type {
  TimetableEntryView,
  Day,
  Period,
} from '../../../shared/types';

export interface Conflict {
  type: 'teacher' | 'class' | 'venue' | 'venue_mismatch';
  message: string;
  entries: TimetableEntryView[];
  day: Day;
  period: Period;
}

/** Detect teacher double-bookings: same teacher, same slot. */
export function detectTeacherConflicts(
  entries: TimetableEntryView[]
): Conflict[] {
  const conflicts: Conflict[] = [];
  const slotMap = new Map<string, TimetableEntryView[]>();

  for (const entry of entries) {
    const key = `${entry.teacher_id}-${entry.day}-${entry.period}`;
    const group = slotMap.get(key) ?? [];
    group.push(entry);
    slotMap.set(key, group);
  }

  for (const [, group] of slotMap) {
    if (group.length > 1) {
      const first = group[0]!;
      conflicts.push({
        type: 'teacher',
        message: `${first.teacher_name} is assigned to ${group.length} classes on ${first.day} Period ${first.period}`,
        entries: group,
        day: first.day,
        period: first.period,
      });
    }
  }

  return conflicts;
}

/** Detect class double-bookings: same class, same slot. */
export function detectClassConflicts(
  entries: TimetableEntryView[]
): Conflict[] {
  const conflicts: Conflict[] = [];
  const slotMap = new Map<string, TimetableEntryView[]>();

  for (const entry of entries) {
    const key = `${entry.class_id}-${entry.day}-${entry.period}`;
    const group = slotMap.get(key) ?? [];
    group.push(entry);
    slotMap.set(key, group);
  }

  for (const [, group] of slotMap) {
    if (group.length > 1) {
      const first = group[0]!;
      conflicts.push({
        type: 'class',
        message: `Form ${first.class_form} ${first.class_stream} has ${group.length} subjects on ${first.day} Period ${first.period}`,
        entries: group,
        day: first.day,
        period: first.period,
      });
    }
  }

  return conflicts;
}

/** Detect venue double-bookings: same venue, same slot. */
export function detectVenueConflicts(
  entries: TimetableEntryView[]
): Conflict[] {
  const conflicts: Conflict[] = [];
  const slotMap = new Map<string, TimetableEntryView[]>();

  for (const entry of entries) {
    const key = `${entry.venue_id}-${entry.day}-${entry.period}`;
    const group = slotMap.get(key) ?? [];
    group.push(entry);
    slotMap.set(key, group);
  }

  for (const [, group] of slotMap) {
    if (group.length > 1) {
      const first = group[0]!;
      conflicts.push({
        type: 'venue',
        message: `${first.venue_name} is used by ${group.length} classes on ${first.day} Period ${first.period}`,
        entries: group,
        day: first.day,
        period: first.period,
      });
    }
  }

  return conflicts;
}

/** Detect venue type mismatches: lab subjects in non-lab venues. */
export function detectVenueMismatches(
  entries: TimetableEntryView[],
  subjectLabMap: Map<string, { requires_lab: boolean; lab_type: string | null }>
): Conflict[] {
  const conflicts: Conflict[] = [];

  for (const entry of entries) {
    const subject = subjectLabMap.get(entry.subject_id);
    if (!subject?.requires_lab || !subject.lab_type) continue;

    const expectedVenueType = `${subject.lab_type}_lab`;
    if (entry.venue_type !== expectedVenueType) {
      conflicts.push({
        type: 'venue_mismatch',
        message: `${entry.subject_name} requires ${subject.lab_type} lab but is in ${entry.venue_name} (${entry.venue_type})`,
        entries: [entry],
        day: entry.day,
        period: entry.period,
      });
    }
  }

  return conflicts;
}

/** Run all conflict checks and return a combined report. */
export function validateTimetable(
  entries: TimetableEntryView[],
  subjectLabMap: Map<string, { requires_lab: boolean; lab_type: string | null }>
): {
  conflicts: Conflict[];
  summary: {
    teacherConflicts: number;
    classConflicts: number;
    venueConflicts: number;
    venueMismatches: number;
    total: number;
  };
} {
  const teacherConflicts = detectTeacherConflicts(entries);
  const classConflicts = detectClassConflicts(entries);
  const venueConflicts = detectVenueConflicts(entries);
  const venueMismatches = detectVenueMismatches(entries, subjectLabMap);

  const conflicts = [
    ...teacherConflicts,
    ...classConflicts,
    ...venueConflicts,
    ...venueMismatches,
  ];

  return {
    conflicts,
    summary: {
      teacherConflicts: teacherConflicts.length,
      classConflicts: classConflicts.length,
      venueConflicts: venueConflicts.length,
      venueMismatches: venueMismatches.length,
      total: conflicts.length,
    },
  };
}
