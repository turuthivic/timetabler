import { useEffect, useState } from 'react';
import type { Teacher, Subject } from '../../../shared/types';
import { useTeacherStore } from '../stores/useTeacherStore';
import { useSubjectStore } from '../stores/useSubjectStore';
import { useToastStore } from '../stores/useToastStore';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TeacherForm } from '../components/forms/TeacherForm';

const columns: Column<Teacher & Record<string, unknown>>[] = [
  { key: 'name', header: 'Name' },
  {
    key: 'email',
    header: 'Email',
    render: (item) => (item.email as string) || '\u2014',
  },
  { key: 'max_lessons_per_week', header: 'Max Lessons' },
];

export function TeachersPage() {
  const {
    items,
    loading,
    fetchAll,
    create,
    update,
    remove,
    getSubjects,
    addSubject,
    removeSubject,
  } = useTeacherStore();
  const subjects = useSubjectStore();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

  // Subject assignment modal
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjectTeacher, setSubjectTeacher] = useState<Teacher | null>(null);
  const [teacherSubjects, setTeacherSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    fetchAll();
    subjects.fetchAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openCreate = () => {
    setEditing(undefined);
    setModalOpen(true);
  };

  const openEdit = (item: Teacher) => {
    setEditing(item);
    setModalOpen(true);
  };

  const openSubjects = async (teacher: Teacher) => {
    setSubjectTeacher(teacher);
    try {
      const subs = await getSubjects(teacher.id);
      setTeacherSubjects(subs);
    } catch {
      setTeacherSubjects([]);
    }
    setSubjectModalOpen(true);
  };

  const toggleSubject = async (subjectId: string, assigned: boolean) => {
    if (!subjectTeacher) return;
    try {
      if (assigned) {
        await removeSubject(subjectTeacher.id, subjectId);
        setTeacherSubjects((prev) => prev.filter((s) => s.id !== subjectId));
      } else {
        await addSubject(subjectTeacher.id, subjectId);
        const sub = subjects.items.find((s) => s.id === subjectId);
        if (sub) setTeacherSubjects((prev) => [...prev, sub]);
      }
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
  };

  const handleSubmit = async (data: Parameters<typeof create>[0]) => {
    try {
      if (editing) {
        await update(editing.id, data);
        addToast('Teacher updated successfully');
      } else {
        await create(data);
        addToast('Teacher created successfully');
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
      addToast('Teacher deleted successfully');
    } catch (e) {
      addToast((e as Error).message, 'error');
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Teachers</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage teachers and their subject assignments
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Add Teacher
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={items as (Teacher & Record<string, unknown>)[]}
          onRowClick={(item) => openEdit(item as Teacher)}
          searchPlaceholder="Search teachers..."
          searchKeys={['name', 'email']}
          emptyTitle="No teachers yet"
          emptyMessage="Add your first teacher to get started."
        />
      )}

      {items.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <button
                onClick={() => openSubjects(item)}
                className="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                Subjects: {item.name}
              </button>
              <button
                onClick={() => setDeleteTarget(item)}
                className="text-xs text-red-600 hover:text-red-800 underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Teacher' : 'Add Teacher'}
      >
        <TeacherForm
          initialData={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      {/* Subject Assignment Modal */}
      <Modal
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title={`Subjects for ${subjectTeacher?.name ?? ''}`}
      >
        <div className="space-y-2">
          {subjects.items.length === 0 ? (
            <p className="text-sm text-gray-500">
              No subjects available. Create subjects first.
            </p>
          ) : (
            subjects.items.map((sub) => {
              const assigned = teacherSubjects.some((ts) => ts.id === sub.id);
              return (
                <label
                  key={sub.id}
                  className="flex items-center gap-3 py-1.5 px-2 rounded hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={assigned}
                    onChange={() => toggleSubject(sub.id, assigned)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">
                    {sub.name}{' '}
                    <span className="text-gray-400">({sub.code})</span>
                  </span>
                </label>
              );
            })
          )}
        </div>
        <div className="flex justify-end mt-4">
          <button
            onClick={() => setSubjectModalOpen(false)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Done
          </button>
        </div>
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
