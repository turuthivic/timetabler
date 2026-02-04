import { useState, useEffect } from 'react';
import type {
  SchoolClass,
  CreateSchoolClass,
  Form,
  Teacher,
} from '../../../../shared/types';

interface ClassFormProps {
  initialData?: SchoolClass;
  teachers: Teacher[];
  onSubmit: (data: CreateSchoolClass) => Promise<void>;
  onCancel: () => void;
}

export function ClassForm({
  initialData,
  teachers,
  onSubmit,
  onCancel,
}: ClassFormProps) {
  const [form, setForm] = useState<Form>(initialData?.form ?? 1);
  const [stream, setStream] = useState(initialData?.stream ?? '');
  const [studentsCount, setStudentsCount] = useState(
    initialData?.students_count ?? 40
  );
  const [classTeacherId, setClassTeacherId] = useState(
    initialData?.class_teacher_id ?? ''
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm(initialData.form);
      setStream(initialData.stream);
      setStudentsCount(initialData.students_count);
      setClassTeacherId(initialData.class_teacher_id ?? '');
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        form,
        stream: stream.trim(),
        students_count: studentsCount,
        class_teacher_id: classTeacherId || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Form
        </label>
        <select
          value={form}
          onChange={(e) => setForm(Number(e.target.value) as Form)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value={1}>Form 1</option>
          <option value={2}>Form 2</option>
          <option value={3}>Form 3</option>
          <option value={4}>Form 4</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Stream
        </label>
        <input
          type="text"
          value={stream}
          onChange={(e) => setStream(e.target.value)}
          required
          placeholder="e.g. A, B, East"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Number of Students
        </label>
        <input
          type="number"
          value={studentsCount}
          onChange={(e) => setStudentsCount(Number(e.target.value))}
          required
          min={1}
          max={200}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Class Teacher
        </label>
        <select
          value={classTeacherId}
          onChange={(e) => setClassTeacherId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">None</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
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
              ? 'Update Class'
              : 'Create Class'}
        </button>
      </div>
    </form>
  );
}
