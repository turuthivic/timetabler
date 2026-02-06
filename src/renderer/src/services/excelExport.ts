/**
 * Excel export service for timetables.
 * Exports class and teacher timetables to .xlsx format.
 */

import * as XLSX from 'xlsx';
import type { TimetableEntryView, Day, Period } from '../../../shared/types';
import { DAYS, PERIODS, PERIOD_TIMES } from '../../../shared/types';

/** Cell data with optional styling info */
interface CellData {
  value: string;
  subject?: string;
  teacher?: string;
  venue?: string;
}

/**
 * Build a timetable grid from entries.
 * Returns a 2D array: rows = periods, cols = days.
 */
function buildTimetableGrid(
  entries: TimetableEntryView[],
  filterFn: (entry: TimetableEntryView) => boolean
): Map<string, CellData> {
  const grid = new Map<string, CellData>();

  for (const entry of entries) {
    if (!filterFn(entry)) continue;

    const key = `${entry.day}-${entry.period}`;
    grid.set(key, {
      value: `${entry.subject_code}\n${entry.teacher_name}\n${entry.venue_name}`,
      subject: entry.subject_code,
      teacher: entry.teacher_name,
      venue: entry.venue_name,
    });
  }

  return grid;
}

/**
 * Create worksheet data for a single timetable.
 */
function createTimetableSheet(
  title: string,
  entries: TimetableEntryView[],
  filterFn: (entry: TimetableEntryView) => boolean
): (string | null)[][] {
  const grid = buildTimetableGrid(entries, filterFn);
  const data: (string | null)[][] = [];

  // Title row
  data.push([title]);
  data.push([]); // Empty row

  // Header row: Period | Time | Monday | Tuesday | ...
  const header = ['Period', 'Time', ...DAYS];
  data.push(header);

  // Data rows
  for (const period of PERIODS) {
    const time = PERIOD_TIMES[period];
    const row: (string | null)[] = [
      `Period ${period}`,
      `${time.start} - ${time.end}`,
    ];

    for (const day of DAYS) {
      const cell = grid.get(`${day}-${period}`);
      row.push(cell ? cell.value : '');
    }

    data.push(row);

    // Add break/lunch rows
    if (period === 4) {
      data.push(['BREAK', '10:40 - 11:00', '', '', '', '', '']);
    } else if (period === 6) {
      data.push(['LUNCH', '12:20 - 1:20', '', '', '', '', '']);
    }
  }

  return data;
}

/**
 * Apply basic styling to worksheet.
 */
function styleWorksheet(ws: XLSX.WorkSheet, rowCount: number): void {
  // Set column widths
  ws['!cols'] = [
    { wch: 10 }, // Period
    { wch: 14 }, // Time
    { wch: 18 }, // Monday
    { wch: 18 }, // Tuesday
    { wch: 18 }, // Wednesday
    { wch: 18 }, // Thursday
    { wch: 18 }, // Friday
  ];

  // Set row heights for data rows (taller for multi-line cells)
  ws['!rows'] = [];
  for (let i = 0; i < rowCount; i++) {
    if (i >= 3) {
      // Data rows
      ws['!rows'][i] = { hpt: 45 }; // Height in points
    }
  }
}

/**
 * Export a single class timetable to Excel.
 */
export function exportClassTimetable(
  entries: TimetableEntryView[],
  classId: string,
  className: string
): void {
  const wb = XLSX.utils.book_new();

  const sheetData = createTimetableSheet(
    `Timetable: ${className}`,
    entries,
    (e) => e.class_id === classId
  );

  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  styleWorksheet(ws, sheetData.length);

  // Merge title cell across all columns
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];

  XLSX.utils.book_append_sheet(wb, ws, className.slice(0, 31)); // Sheet name max 31 chars

  // Download
  XLSX.writeFile(wb, `Timetable_${className.replace(/\s+/g, '_')}.xlsx`);
}

/**
 * Export a single teacher timetable to Excel.
 */
export function exportTeacherTimetable(
  entries: TimetableEntryView[],
  teacherId: string,
  teacherName: string
): void {
  const wb = XLSX.utils.book_new();

  const sheetData = createTimetableSheet(
    `Timetable: ${teacherName}`,
    entries,
    (e) => e.teacher_id === teacherId
  );

  // For teacher view, show class instead of teacher
  const grid = new Map<string, string>();
  for (const entry of entries) {
    if (entry.teacher_id !== teacherId) continue;
    const key = `${entry.day}-${entry.period}`;
    grid.set(key, `${entry.subject_code}\nForm ${entry.class_form}${entry.class_stream}\n${entry.venue_name}`);
  }

  // Rebuild sheet data with class info
  const data: (string | null)[][] = [];
  data.push([`Timetable: ${teacherName}`]);
  data.push([]);
  data.push(['Period', 'Time', ...DAYS]);

  for (const period of PERIODS) {
    const time = PERIOD_TIMES[period];
    const row: (string | null)[] = [`Period ${period}`, `${time.start} - ${time.end}`];

    for (const day of DAYS) {
      const cell = grid.get(`${day}-${period}`);
      row.push(cell ?? '');
    }

    data.push(row);

    if (period === 4) {
      data.push(['BREAK', '10:40 - 11:00', '', '', '', '', '']);
    } else if (period === 6) {
      data.push(['LUNCH', '12:20 - 1:20', '', '', '', '', '']);
    }
  }

  const ws = XLSX.utils.aoa_to_sheet(data);
  styleWorksheet(ws, data.length);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];

  XLSX.utils.book_append_sheet(wb, ws, teacherName.slice(0, 31));

  XLSX.writeFile(wb, `Timetable_${teacherName.replace(/\s+/g, '_')}.xlsx`);
}

/**
 * Export all class timetables to a single Excel workbook.
 */
export function exportAllClassTimetables(
  entries: TimetableEntryView[],
  classes: { id: string; form: number; stream: string }[]
): void {
  const wb = XLSX.utils.book_new();

  for (const cls of classes) {
    const className = `Form ${cls.form}${cls.stream}`;
    const sheetData = createTimetableSheet(
      `Timetable: ${className}`,
      entries,
      (e) => e.class_id === cls.id
    );

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    styleWorksheet(ws, sheetData.length);
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];

    XLSX.utils.book_append_sheet(wb, ws, className);
  }

  XLSX.writeFile(wb, `All_Class_Timetables.xlsx`);
}

/**
 * Export all teacher timetables to a single Excel workbook.
 */
export function exportAllTeacherTimetables(
  entries: TimetableEntryView[],
  teachers: { id: string; name: string }[]
): void {
  const wb = XLSX.utils.book_new();

  for (const teacher of teachers) {
    const grid = new Map<string, string>();
    for (const entry of entries) {
      if (entry.teacher_id !== teacher.id) continue;
      const key = `${entry.day}-${entry.period}`;
      grid.set(key, `${entry.subject_code}\nForm ${entry.class_form}${entry.class_stream}\n${entry.venue_name}`);
    }

    const data: (string | null)[][] = [];
    data.push([`Timetable: ${teacher.name}`]);
    data.push([]);
    data.push(['Period', 'Time', ...DAYS]);

    for (const period of PERIODS) {
      const time = PERIOD_TIMES[period];
      const row: (string | null)[] = [`Period ${period}`, `${time.start} - ${time.end}`];

      for (const day of DAYS) {
        const cell = grid.get(`${day}-${period}`);
        row.push(cell ?? '');
      }

      data.push(row);

      if (period === 4) {
        data.push(['BREAK', '10:40 - 11:00', '', '', '', '', '']);
      } else if (period === 6) {
        data.push(['LUNCH', '12:20 - 1:20', '', '', '', '', '']);
      }
    }

    const ws = XLSX.utils.aoa_to_sheet(data);
    styleWorksheet(ws, data.length);
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];

    // Truncate teacher name for sheet name (max 31 chars)
    const sheetName = teacher.name.slice(0, 31).replace(/[\\/*?[\]]/g, '');
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  XLSX.writeFile(wb, `All_Teacher_Timetables.xlsx`);
}

/**
 * Export master timetable (all entries) to Excel.
 */
export function exportMasterTimetable(entries: TimetableEntryView[]): void {
  const wb = XLSX.utils.book_new();

  // Create a flat table with all entries
  const headers = [
    'Day',
    'Period',
    'Time',
    'Class',
    'Subject',
    'Teacher',
    'Venue',
  ];

  const data: (string | number)[][] = [headers];

  // Sort entries by day, period
  const dayOrder: Record<Day, number> = {
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
  };

  const sorted = [...entries].sort((a, b) => {
    const dayDiff = dayOrder[a.day] - dayOrder[b.day];
    if (dayDiff !== 0) return dayDiff;
    return a.period - b.period;
  });

  for (const entry of sorted) {
    const time = PERIOD_TIMES[entry.period];
    data.push([
      entry.day,
      entry.period,
      `${time.start} - ${time.end}`,
      `Form ${entry.class_form}${entry.class_stream}`,
      `${entry.subject_name} (${entry.subject_code})`,
      entry.teacher_name,
      entry.venue_name,
    ]);
  }

  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths
  ws['!cols'] = [
    { wch: 12 }, // Day
    { wch: 8 },  // Period
    { wch: 14 }, // Time
    { wch: 12 }, // Class
    { wch: 25 }, // Subject
    { wch: 20 }, // Teacher
    { wch: 15 }, // Venue
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Master Timetable');

  XLSX.writeFile(wb, `Master_Timetable.xlsx`);
}
