import { useEffect, useState } from 'react';
import type { SubjectAllocationView } from '../../../shared/types';
import { useAllocationStore } from '../stores/useAllocationStore';
import { useClassStore } from '../stores/useClassStore';
import { useSubjectStore } from '../stores/useSubjectStore';
import { useTeacherStore } from '../stores/useTeacherStore';
import { useToastStore } from '../stores/useToastStore';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { AllocationForm } from '../components/forms/AllocationForm';

const columns: Column<SubjectAllocationView & Record<string, unknown>>[] = [
  {
    key: 'class_form',
    header: 'Class',
    render: (item) =>
      `Form ${item.class_form} ${item.class_stream}`,
  },
  { key: 'subject_name', header: 'Subject' },
  { key: 'teacher_name', header: 'Teacher' },
  { key: 'lessons_per_week', header: 'Lessons/Week' },
];

export function AllocationsPage() {
  const { items, loading, fetchAll, create, update, remove } =
    useAllocationStore();
  const classes = useClassStore();
  const subjects = useSubjectStore();
  const teachers = useTeacherStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectAllocationView | undefined>();
  const [deleteTarget, setDeleteTarget] =
    useState<SubjectAllocationView | null>(null);

  useEffect(() => {
    fetchAll();
    classes.fetchAll();
    subjects.fetchAll();
    teachers.fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: SubjectAllocationView) => {
    setEditing(item);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Parameters<typeof create>[0]) => {
    try {
      if (editing) {
        await update(editing.id, data);
        addToast('Allocation updated successfully');
      } else {
        await create(data);
        addToast('Allocation created successfully');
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
      addToast('Allocation deleted successfully');
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Allocations</h1>
          <p className="text-sm text-gray-500 mt-1">
            Assign subjects and teachers to classes
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Allocation
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={
            items as (SubjectAllocationView & Record<string, unknown>)[]
          }
          onRowClick={(item) =>
            openEdit(item as SubjectAllocationView)
          }
          searchPlaceholder="Search allocations..."
          searchKeys={[
            'subject_name',
            'teacher_name',
            'class_stream',
          ]}
          emptyTitle="No allocations yet"
          emptyMessage="Add your first allocation to get started."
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
                Delete {item.subject_name} - Form {item.class_form}{' '}
                {item.class_stream}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Allocation' : 'Add Allocation'}
      >
        <AllocationForm
          initialData={editing}
          classes={classes.items}
          subjects={subjects.items}
          teachers={teachers.items}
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
            ? `Are you sure you want to delete the allocation of "${deleteTarget.subject_name}" to Form ${deleteTarget.class_form} ${deleteTarget.class_stream}? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
