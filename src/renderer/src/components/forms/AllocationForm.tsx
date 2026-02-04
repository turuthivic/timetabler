import { useState, useEffect } from 'react';
import type {
  SubjectAllocation,
  CreateSubjectAllocation,
  SchoolClass,
  Subject,
  Teacher,
} from '../../../../shared/types';

interface AllocationFormProps {
  initialData?: SubjectAllocation;
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  onSubmit: (data: CreateSubjectAllocation) => Promise<void>;
  onCancel: () => void;
}

export function AllocationForm({
  initialData,
  classes,
  subjects,
  teachers,
  onSubmit,
  onCancel,
}: AllocationFormProps) {
  const [classId, setClassId] = useState(initialData?.class_id ?? '');
  const [subjectId, setSubjectId] = useState(initialData?.subject_id ?? '');
  const [teacherId, setTeacherId] = useState(initialData?.teacher_id ?? '');
  const [lessonsPerWeek, setLessonsPerWeek] = useState(
    initialData?.lessons_per_week ?? 5
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setClassId(initialData.class_id);
      setSubjectId(initialData.subject_id);
      setTeacherId(initialData.teacher_id);
      setLessonsPerWeek(initialData.lessons_per_week);
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        class_id: classId,
        subject_id: subjectId,
        teacher_id: teacherId,
        lessons_per_week: lessonsPerWeek,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Class
        </label>
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a class</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              Form {c.form} {c.stream}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject
        </label>
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Teacher
        </label>
        <select
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a teacher</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Lessons per Week
        </label>
        <input
          type="number"
          value={lessonsPerWeek}
          onChange={(e) => setLessonsPerWeek(Number(e.target.value))}
          required
          min={1}
          max={15}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting
            ? 'Saving...'
            : initialData
              ? 'Update Allocation'
              : 'Create Allocation'}
        </button>
      </div>
    </form>
  );
}
