import { useEffect, useState } from 'react';
import type { Venue } from '../../../shared/types';
import { useVenueStore } from '../stores/useVenueStore';
import { useToastStore } from '../stores/useToastStore';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { VenueForm } from '../components/forms/VenueForm';

const VENUE_TYPE_LABELS: Record<string, string> = {
  classroom: 'Classroom',
  biology_lab: 'Biology Lab',
  chemistry_lab: 'Chemistry Lab',
  physics_lab: 'Physics Lab',
  computer_lab: 'Computer Lab',
  hall: 'Hall',
  field: 'Field',
};

const columns: Column<Venue & Record<string, unknown>>[] = [
  { key: 'name', header: 'Name' },
  {
    key: 'type',
    header: 'Type',
    render: (item) =>
      VENUE_TYPE_LABELS[item.type as string] ?? (item.type as string),
  },
  { key: 'capacity', header: 'Capacity' },
];

export function VenuesPage() {
  const { items, loading, fetchAll, create, update, remove } = useVenueStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Venue | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Venue | null>(null);

  useEffect(() => {
    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: Venue) => {
    setEditing(item);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Parameters<typeof create>[0]) => {
    try {
      if (editing) {
        await update(editing.id, data);
        addToast('Venue updated successfully');
      } else {
        await create(data);
        addToast('Venue created successfully');
      }
      setModalOpen(false);
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await remove(deleteTarget.id);
      addToast('Venue deleted successfully');
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Venues</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage classrooms, labs, and other venues
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Venue
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={items as (Venue & Record<string, unknown>)[]}
          onRowClick={(item) => openEdit(item as Venue)}
          searchPlaceholder="Search venues..."
          searchKeys={['name', 'type']}
          emptyTitle="No venues yet"
          emptyMessage="Add your first venue to get started."
        />
      )}

      {items.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-gray-400">
            Click a row to edit. To delete, use the button below.
          </p>
          <div className="flex flex-wrap gap-2 mt-2">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => setDeleteTarget(item)}
                className="text-xs text-red-600 hover:text-red-800 underline"
              >
                Delete {item.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Venue' : 'Add Venue'}
      >
        <VenueForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
