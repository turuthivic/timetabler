/**
 * Timetable grid component.
 * Displays a weekly timetable as a table (Rows: Periods, Cols: Days).
 */

import type {
  TimetableEntryView,
  Day,
  Period,
} from '../../../shared/types';
import { DAYS, PERIODS, PERIOD_TIMES } from '../../../shared/types';

// Subject color palette for visual distinction
const SUBJECT_COLORS: Record<string, string> = {};
const PALETTE = [
  'bg-blue-100 text-blue-800',
  'bg-green-100 text-green-800',
  'bg-yellow-100 text-yellow-800',
  'bg-purple-100 text-purple-800',
  'bg-pink-100 text-pink-800',
  'bg-indigo-100 text-indigo-800',
  'bg-red-100 text-red-800',
  'bg-orange-100 text-orange-800',
  'bg-teal-100 text-teal-800',
  'bg-cyan-100 text-cyan-800',
  'bg-lime-100 text-lime-800',
  'bg-amber-100 text-amber-800',
];
let colorIndex = 0;

function getSubjectColor(subjectId: string): string {
  if (!SUBJECT_COLORS[subjectId]) {
    SUBJECT_COLORS[subjectId] = PALETTE[colorIndex % PALETTE.length]!;
    colorIndex++;
  }
  return SUBJECT_COLORS[subjectId]!;
}

interface TimetableGridProps {
  entries: TimetableEntryView[];
  viewMode: 'class' | 'teacher' | 'master';
  filterId?: string; // class_id or teacher_id depending on viewMode
  conflictSlots?: Set<string>; // "day-period" keys that have conflicts
}

interface CellData {
  entries: TimetableEntryView[];
}

function buildGrid(
  entries: TimetableEntryView[]
): Map<string, CellData> {
  const grid = new Map<string, CellData>();
  for (const entry of entries) {
    const key = `${entry.day}-${entry.period}`;
    const cell = grid.get(key) ?? { entries: [] };
    cell.entries.push(entry);
    grid.set(key, cell);
  }
  return grid;
}

function CellContent({
  cell,
  viewMode,
  hasConflict,
}: {
  cell: CellData | undefined;
  viewMode: 'class' | 'teacher' | 'master';
  hasConflict: boolean;
}) {
  if (!cell || cell.entries.length === 0) {
    return <div className="h-full min-h-[60px]" />;
  }

  return (
    <div
      className={`min-h-[60px] space-y-1 ${hasConflict ? 'ring-2 ring-red-500 rounded' : ''}`}
    >
      {cell.entries.map((entry, i) => {
        const color = getSubjectColor(entry.subject_id);
        return (
          <div
            key={`${entry.id}-${i}`}
            className={`${color} rounded px-1.5 py-1 text-xs`}
          >
            <div className="font-semibold truncate">{entry.subject_code}</div>
            {viewMode === 'class' && (
              <div className="truncate opacity-75">{entry.teacher_name}</div>
            )}
            {viewMode === 'teacher' && (
              <div className="truncate opacity-75">
                F{entry.class_form} {entry.class_stream}
              </div>
            )}
            {viewMode === 'master' && (
              <>
                <div className="truncate opacity-75">
                  F{entry.class_form} {entry.class_stream}
                </div>
                <div className="truncate opacity-75">{entry.teacher_name}</div>
              </>
            )}
            <div className="truncate opacity-60">{entry.venue_name}</div>
          </div>
        );
      })}
    </div>
  );
}

export function TimetableGrid({
  entries,
  viewMode,
  filterId,
  conflictSlots,
}: TimetableGridProps) {
  // Filter entries based on view mode
  let filtered = entries;
  if (filterId) {
    if (viewMode === 'class') {
      filtered = entries.filter((e) => e.class_id === filterId);
    } else if (viewMode === 'teacher') {
      filtered = entries.filter((e) => e.teacher_id === filterId);
    }
  }

  const grid = buildGrid(filtered);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 px-2 py-2 text-left w-20">
              Period
            </th>
            {DAYS.map((day) => (
              <th
                key={day}
                className="border border-gray-300 px-2 py-2 text-center"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERIODS.map((period) => {
            const time = PERIOD_TIMES[period];
            const isBreakAfter = period === 4;
            const isLunchAfter = period === 6;

            return (
              <>
                <tr key={period} className="align-top">
                  <td className="border border-gray-300 px-2 py-1 bg-gray-50 text-xs">
                    <div className="font-medium">P{period}</div>
                    <div className="text-gray-400">
                      {time.start}-{time.end}
                    </div>
                  </td>
                  {DAYS.map((day) => {
                    const key = `${day}-${period}`;
                    const cell = grid.get(key);
                    const hasConflict = conflictSlots?.has(key) ?? false;

                    return (
                      <td
                        key={key}
                        className="border border-gray-300 px-1 py-1"
                      >
                        <CellContent
                          cell={cell}
                          viewMode={viewMode}
                          hasConflict={hasConflict}
                        />
                      </td>
                    );
                  })}
                </tr>
                {isBreakAfter && (
                  <tr key="break" className="bg-amber-50">
                    <td
                      colSpan={6}
                      className="border border-gray-300 px-2 py-1 text-center text-xs text-amber-600 font-medium"
                    >
                      Break (10:40 - 11:00)
                    </td>
                  </tr>
                )}
                {isLunchAfter && (
                  <tr key="lunch" className="bg-amber-50">
                    <td
                      colSpan={6}
                      className="border border-gray-300 px-2 py-1 text-center text-xs text-amber-600 font-medium"
                    >
                      Lunch (12:20 - 1:20)
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
