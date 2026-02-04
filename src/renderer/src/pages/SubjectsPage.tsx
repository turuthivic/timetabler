import { useEffect, useState } from 'react';
import type { Subject } from '../../../shared/types';
import { useSubjectStore } from '../stores/useSubjectStore';
import { useToastStore } from '../stores/useToastStore';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { SubjectForm } from '../components/forms/SubjectForm';

const columns: Column<Subject & Record<string, unknown>>[] = [
  { key: 'name', header: 'Name' },
  { key: 'code', header: 'Code' },
  { key: 'default_lessons_per_week', header: 'Lessons/Week' },
  {
    key: 'requires_lab',
    header: 'Lab',
    render: (item) => (item.requires_lab ? item.lab_type ?? 'Yes' : '\u2014'),
  },
  {
    key: 'can_double_period',
    header: 'Double Period',
    render: (item) => (item.can_double_period ? 'Yes' : '\u2014'),
  },
  {
    key: 'is_pimu',
    header: 'PIMU',
    render: (item) => (item.is_pimu ? item.pimu_group_id ?? 'Yes' : '\u2014'),
  },
];

export function SubjectsPage() {
  const { items, loading, fetchAll, create, update, remove } =
    useSubjectStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  useEffect(() => {
    fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: Subject) => {
    setEditing(item);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Parameters<typeof create>[0]) => {
    try {
      if (editing) {
        await update(editing.id, data);
        addToast('Subject updated successfully');
      } else {
        await create(data);
        addToast('Subject created successfully');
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
      addToast('Subject deleted successfully');
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Subjects</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage school subjects and their properties
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Subject
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={items as (Subject & Record<string, unknown>)[]}
          onRowClick={(item) => openEdit(item as Subject)}
          searchPlaceholder="Search subjects..."
          searchKeys={['name', 'code']}
          emptyTitle="No subjects yet"
          emptyMessage="Add your first subject to get started."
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
        title={editing ? 'Edit Subject' : 'Add Subject'}
      >
        <SubjectForm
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
