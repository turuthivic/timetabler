import { useState, useEffect, useCallback } from 'react';
import type {
  TimetableEntryView,
  SchoolClass,
  Teacher,
} from '../../../shared/types';
import { useClassStore } from '../stores/useClassStore';
import { useSubjectStore } from '../stores/useSubjectStore';
import { useTeacherStore } from '../stores/useTeacherStore';
import { useVenueStore } from '../stores/useVenueStore';
import { useAllocationStore } from '../stores/useAllocationStore';
import { useToastStore } from '../stores/useToastStore';
import {
  generateRandomTimetable,
  generateGreedyTimetable,
  generateBacktrackingTimetable,
  type GenerationResult,
  type BacktrackingResult,
  type Algorithm,
} from '../services/timetableEngine';
import { validateTimetable, type Conflict } from '../services/validator';
import {
  exportClassTimetable,
  exportTeacherTimetable,
  exportAllClassTimetables,
  exportAllTeacherTimetables,
  exportMasterTimetable,
} from '../services/excelExport';
import { TimetableGrid } from '../components/TimetableGrid';

type ViewMode = 'class' | 'teacher' | 'master';

export function GeneratePage() {
  const classes = useClassStore();
  const subjects = useSubjectStore();
  const teachers = useTeacherStore();
  const venues = useVenueStore();
  const allocations = useAllocationStore();
  const addToast = useToastStore((s) => s.addToast);

  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [entries, setEntries] = useState<TimetableEntryView[]>([]);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [conflictSlots, setConflictSlots] = useState<Set<string>>(new Set());
  const [_timetableId, setTimetableId] = useState<string | null>(null);

  // View controls
  const [viewMode, setViewMode] = useState<ViewMode>('class');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');

  // Algorithm selection
  const [algorithm, setAlgorithm] = useState<Algorithm>('backtracking');

  useEffect(() => {
    classes.fetchAll();
    subjects.fetchAll();
    teachers.fetchAll();
    venues.fetchAll();
    allocations.fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-select first class/teacher when data loads
  useEffect(() => {
    if (classes.items.length > 0 && !selectedClassId) {
      setSelectedClassId(classes.items[0]!.id);
    }
  }, [classes.items, selectedClassId]);

  useEffect(() => {
    if (teachers.items.length > 0 && !selectedTeacherId) {
      setSelectedTeacherId(teachers.items[0]!.id);
    }
  }, [teachers.items, selectedTeacherId]);

  const handleGenerate = useCallback(async () => {
    const api = window.electronAPI;
    if (!api) {
      addToast('Electron API not available', 'error');
      return;
    }

    if (allocations.items.length === 0) {
      addToast('No allocations found. Add allocations first.', 'error');
      return;
    }

    setGenerating(true);

    try {
      // Create a new timetable record
      const timetable = await api.timetables.create({
        name: `Timetable ${new Date().toLocaleDateString()}`,
        term: 1,
        year: new Date().getFullYear(),
        is_active: true,
      });

      setTimetableId(timetable.id);

      // Get raw allocations (not the view) for the engine
      const rawAllocations = await api.allocations.getAll();

      // Prepare subjects with name for scoring
      const subjectInfos = subjects.items.map((s) => ({
        id: s.id,
        name: s.name,
        requires_lab: s.requires_lab,
        lab_type: s.lab_type,
      }));

      // Run the selected algorithm
      let genResult: GenerationResult | BacktrackingResult;
      if (algorithm === 'backtracking') {
        genResult = generateBacktrackingTimetable(
          timetable.id,
          rawAllocations,
          classes.items,
          venues.items,
          subjectInfos
        );
      } else if (algorithm === 'greedy') {
        genResult = generateGreedyTimetable(
          timetable.id,
          rawAllocations,
          classes.items,
          venues.items,
          subjectInfos
        );
      } else {
        genResult = generateRandomTimetable(
          timetable.id,
          rawAllocations,
          classes.items,
          venues.items,
          subjectInfos
        );
      }

      setResult(genResult);

      // Bulk create entries in the database
      if (genResult.entries.length > 0) {
        await api.entries.bulkCreate(genResult.entries);
      }

      // Update timetable with generated timestamp
      await api.timetables.update(timetable.id, {});

      // Fetch entries with details for display
      const detailedEntries =
        await api.entries.getByTimetableWithDetails(timetable.id);
      setEntries(detailedEntries);

      // Run validation
      const subjectLabMap = new Map(
        subjects.items.map((s) => [
          s.id,
          { requires_lab: s.requires_lab, lab_type: s.lab_type },
        ])
      );
      const validation = validateTimetable(detailedEntries, subjectLabMap);
      setConflicts(validation.conflicts);

      // Build conflict slot set for highlighting
      const slots = new Set<string>();
      for (const conflict of validation.conflicts) {
        slots.add(`${conflict.day}-${conflict.period}`);
      }
      setConflictSlots(slots);

      addToast(
        `Generated: ${genResult.stats.assignedLessons}/${genResult.stats.totalLessons} lessons assigned`
      );
    } catch (e) {
      addToast((e as Error).message, 'error');
    } finally {
      setGenerating(false);
    }
  }, [allocations.items, classes.items, venues.items, subjects.items, addToast, algorithm]);

  const filterId =
    viewMode === 'class'
      ? selectedClassId
      : viewMode === 'teacher'
        ? selectedTeacherId
        : undefined;

  const getClassLabel = (c: SchoolClass) => `Form ${c.form} ${c.stream}`;
  const getTeacherLabel = (t: Teacher) => t.name;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Generate Timetable
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Generate and view timetables
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Algorithm:</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
              disabled={generating}
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm"
            >
              <option value="backtracking">Backtracking (Best)</option>
              <option value="greedy">Greedy</option>
              <option value="random">Random</option>
            </select>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating || allocations.items.length === 0}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate Timetable'}
          </button>
        </div>
      </div>

      {/* Generation Stats */}
      {result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Algorithm</p>
              <p className="text-lg font-bold text-gray-800 capitalize">
                {result.stats.algorithm}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Total Lessons</p>
              <p className="text-2xl font-bold text-gray-800">
                {result.stats.totalLessons}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Assigned</p>
              <p className="text-2xl font-bold text-green-600">
                {result.stats.assignedLessons}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Unassigned</p>
              <p className="text-2xl font-bold text-red-600">
                {result.stats.unassignedLessons}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Conflicts</p>
              <p className="text-2xl font-bold text-amber-600">
                {conflicts.length}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-lg font-bold text-gray-800">
                {result.stats.durationMs.toFixed(0)}ms
              </p>
            </div>
          </div>

          {/* Backtracking-specific stats */}
          {result.stats.algorithm === 'backtracking' && 'backtracks' in result.stats && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs text-gray-500">Backtracks</p>
                <p className="text-lg font-bold text-purple-600">
                  {(result.stats as BacktrackingResult['stats']).backtracks}
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs text-gray-500">Max Depth</p>
                <p className="text-lg font-bold text-purple-600">
                  {(result.stats as BacktrackingResult['stats']).maxDepthReached}
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-3">
                <p className="text-xs text-gray-500">Status</p>
                <p className="text-lg font-bold text-purple-600">
                  {(result.stats as BacktrackingResult['stats']).timedOut ? 'Timed Out' : 'Complete'}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Conflict Details */}
      {conflicts.length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-red-800 mb-2">
            Conflicts ({conflicts.length})
          </h3>
          <ul className="space-y-1 max-h-40 overflow-y-auto">
            {conflicts.map((c, i) => (
              <li key={i} className="text-xs text-red-700">
                <span className="font-medium capitalize">[{c.type}]</span>{' '}
                {c.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Unassigned Lessons */}
      {result && result.unassigned.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-amber-800 mb-2">
            Unassigned Lessons ({result.stats.unassignedLessons})
          </h3>
          <ul className="space-y-1 max-h-40 overflow-y-auto">
            {result.unassigned.map((u, i) => (
              <li key={i} className="text-xs text-amber-700">
                {u.remaining} lesson(s) for allocation {u.allocation.id.slice(0, 8)}...
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggested Fixes (Backtracking only) */}
      {result &&
        'conflictReport' in result &&
        (result as BacktrackingResult).conflictReport.infeasibilityAnalysis?.suggestedFixes.length! > 0 && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">
              Suggested Fixes
            </h3>
            <ul className="space-y-2">
              {(result as BacktrackingResult).conflictReport.infeasibilityAnalysis?.suggestedFixes.map((fix, i) => (
                <li key={i} className="text-xs text-blue-700 flex items-start gap-2">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      fix.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : fix.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {fix.priority}
                  </span>
                  <span>{fix.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

      {/* View Controls */}
      {entries.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">View:</label>
                <select
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value as ViewMode)}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                >
                  <option value="class">By Class</option>
                  <option value="teacher">By Teacher</option>
                  <option value="master">Master (All)</option>
                </select>
              </div>

              {viewMode === 'class' && (
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                >
                  {classes.items.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getClassLabel(c)}
                    </option>
                  ))}
                </select>
              )}

              {viewMode === 'teacher' && (
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                >
                  {teachers.items.map((t) => (
                    <option key={t.id} value={t.id}>
                      {getTeacherLabel(t)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-2">
              {viewMode === 'class' && (
                <>
                  <button
                    onClick={() => {
                      const cls = classes.items.find((c) => c.id === selectedClassId);
                      if (cls) {
                        exportClassTimetable(entries, selectedClassId, getClassLabel(cls));
                        addToast('Exported class timetable to Excel');
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100"
                  >
                    Export This Class
                  </button>
                  <button
                    onClick={() => {
                      exportAllClassTimetables(entries, classes.items);
                      addToast('Exported all class timetables to Excel');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100"
                  >
                    Export All Classes
                  </button>
                </>
              )}

              {viewMode === 'teacher' && (
                <>
                  <button
                    onClick={() => {
                      const teacher = teachers.items.find((t) => t.id === selectedTeacherId);
                      if (teacher) {
                        exportTeacherTimetable(entries, selectedTeacherId, teacher.name);
                        addToast('Exported teacher timetable to Excel');
                      }
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100"
                  >
                    Export This Teacher
                  </button>
                  <button
                    onClick={() => {
                      exportAllTeacherTimetables(entries, teachers.items);
                      addToast('Exported all teacher timetables to Excel');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100"
                  >
                    Export All Teachers
                  </button>
                </>
              )}

              {viewMode === 'master' && (
                <button
                  onClick={() => {
                    exportMasterTimetable(entries);
                    addToast('Exported master timetable to Excel');
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-md hover:bg-green-100"
                >
                  Export Master Timetable
                </button>
              )}
            </div>
          </div>

          <TimetableGrid
            entries={entries}
            viewMode={viewMode}
            filterId={filterId}
            conflictSlots={conflictSlots}
          />
        </>
      )}

      {/* Empty state */}
      {!result && !generating && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg mb-2">No timetable generated yet</p>
          <p className="text-sm">
            {allocations.items.length === 0
              ? 'Add classes, subjects, teachers, venues, and allocations first.'
              : 'Click "Generate Timetable" to create a random assignment.'}
          </p>
        </div>
      )}
    </div>
  );
}
