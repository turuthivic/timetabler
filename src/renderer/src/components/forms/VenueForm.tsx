import { useState, useEffect } from 'react';
import type { Venue, CreateVenue, VenueType } from '../../../../shared/types';

const VENUE_TYPES: { value: VenueType; label: string }[] = [
  { value: 'classroom', label: 'Classroom' },
  { value: 'biology_lab', label: 'Biology Lab' },
  { value: 'chemistry_lab', label: 'Chemistry Lab' },
  { value: 'physics_lab', label: 'Physics Lab' },
  { value: 'computer_lab', label: 'Computer Lab' },
  { value: 'hall', label: 'Hall' },
  { value: 'field', label: 'Field' },
];

interface VenueFormProps {
  initialData?: Venue;
  onSubmit: (data: CreateVenue) => Promise<void>;
  onCancel: () => void;
}

export function VenueForm({ initialData, onSubmit, onCancel }: VenueFormProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [type, setType] = useState<VenueType>(
    initialData?.type ?? 'classroom'
  );
  const [capacity, setCapacity] = useState(initialData?.capacity ?? 40);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setType(initialData.type);
      setCapacity(initialData.capacity);
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        type,
        capacity,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Venue Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Room 101"
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as VenueType)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {VENUE_TYPES.map((vt) => (
            <option key={vt.value} value={vt.value}>
              {vt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Capacity
        </label>
        <input
          type="number"
          value={capacity}
          onChange={(e) => setCapacity(Number(e.target.value))}
          required
          min={1}
          max={500}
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
              ? 'Update Venue'
              : 'Create Venue'}
        </button>
      </div>
    </form>
  );
}
