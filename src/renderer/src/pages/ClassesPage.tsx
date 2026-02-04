import { useEffect, useState } from 'react';
import type { SchoolClass } from '../../../shared/types';
import { useClassStore } from '../stores/useClassStore';
import { useTeacherStore } from '../stores/useTeacherStore';
import { useToastStore } from '../stores/useToastStore';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ClassForm } from '../components/forms/ClassForm';

const columns: Column<SchoolClass & Record<string, unknown>>[] = [
  {
    key: 'form',
    header: 'Form',
    render: (item) => `Form ${item.form}`,
  },
  { key: 'stream', header: 'Stream' },
  { key: 'students_count', header: 'Students' },
  {
    key: 'class_teacher_id',
    header: 'Class Teacher',
    render: (item) => (item.class_teacher_id ? 'Assigned' : '\u2014'),
  },
];

export function ClassesPage() {
  const { items, loading, fetchAll, create, update, remove } = useClassStore();
  const teachers = useTeacherStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null);

  useEffect(() => {
    fetchAll();
    teachers.fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: SchoolClass) => {
    setEditing(item);
    setModalOpen(true);
  };

  const handleSubmit = async (data: Parameters<typeof create>[0]) => {
    try {
      if (editing) {
        await update(editing.id, data);
        addToast('Class updated successfully');
      } else {
        await create(data);
        addToast('Class created successfully');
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
      addToast('Class deleted successfully');
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Classes</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage school classes and streams
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Class
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={items as (SchoolClass & Record<string, unknown>)[]}
          onRowClick={(item) => openEdit(item as SchoolClass)}
          searchPlaceholder="Search classes..."
          searchKeys={['form', 'stream']}
          emptyTitle="No classes yet"
          emptyMessage="Add your first class to get started."
        />
      )}

      {/* Action buttons for each row */}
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
                Delete Form {item.form} {item.stream}
              </button>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Class' : 'Add Class'}
      >
        <ClassForm
          initialData={editing}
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
            ? `Are you sure you want to delete Form ${deleteTarget.form} ${deleteTarget.stream}? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
