import { useState, useEffect } from 'react';
import type {
  Subject,
  CreateSubject,
  LabType,
} from '../../../../shared/types';

interface SubjectFormProps {
  initialData?: Subject;
  onSubmit: (data: CreateSubject) => Promise<void>;
  onCancel: () => void;
}

export function SubjectForm({
  initialData,
  onSubmit,
  onCancel,
}: SubjectFormProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [code, setCode] = useState(initialData?.code ?? '');
  const [lessonsPerWeek, setLessonsPerWeek] = useState(
    initialData?.default_lessons_per_week ?? 5
  );
  const [requiresLab, setRequiresLab] = useState(
    initialData?.requires_lab ?? false
  );
  const [labType, setLabType] = useState<LabType | ''>(
    initialData?.lab_type ?? ''
  );
  const [canDoublePeriod, setCanDoublePeriod] = useState(
    initialData?.can_double_period ?? false
  );
  const [isPimu, setIsPimu] = useState(initialData?.is_pimu ?? false);
  const [pimuGroupId, setPimuGroupId] = useState(
    initialData?.pimu_group_id ?? ''
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCode(initialData.code);
      setLessonsPerWeek(initialData.default_lessons_per_week);
      setRequiresLab(initialData.requires_lab);
      setLabType(initialData.lab_type ?? '');
      setCanDoublePeriod(initialData.can_double_period);
      setIsPimu(initialData.is_pimu);
      setPimuGroupId(initialData.pimu_group_id ?? '');
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        default_lessons_per_week: lessonsPerWeek,
        requires_lab: requiresLab,
        lab_type: requiresLab && labType ? labType : null,
        can_double_period: canDoublePeriod,
        is_pimu: isPimu,
        pimu_group_id: isPimu && pimuGroupId ? pimuGroupId.trim() : null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Mathematics"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject Code
        </label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
          placeholder="e.g. MATH"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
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

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={requiresLab}
            onChange={(e) => {
              setRequiresLab(e.target.checked);
              if (!e.target.checked) setLabType('');
            }}
            className="rounded border-gray-300"
          />
          Requires Lab
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={canDoublePeriod}
            onChange={(e) => setCanDoublePeriod(e.target.checked)}
            className="rounded border-gray-300"
          />
          Can Double Period
        </label>
      </div>

      {requiresLab && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lab Type
          </label>
          <select
            value={labType}
            onChange={(e) => setLabType(e.target.value as LabType)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select lab type</option>
            <option value="biology">Biology</option>
            <option value="chemistry">Chemistry</option>
            <option value="physics">Physics</option>
            <option value="computer">Computer</option>
          </select>
        </div>
      )}

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={isPimu}
            onChange={(e) => {
              setIsPimu(e.target.checked);
              if (!e.target.checked) setPimuGroupId('');
            }}
            className="rounded border-gray-300"
          />
          PIMU (Mutually Exclusive Group)
        </label>
      </div>

      {isPimu && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            PIMU Group ID
          </label>
          <input
            type="text"
            value={pimuGroupId}
            onChange={(e) => setPimuGroupId(e.target.value)}
            placeholder="e.g. religious-studies"
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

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
              ? 'Update Subject'
              : 'Create Subject'}
        </button>
      </div>
    </form>
  );
}
