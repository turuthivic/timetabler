import { create } from 'zustand';
import type {
  Teacher,
  CreateTeacher,
  UpdateTeacher,
  Subject,
} from '../../../shared/types';

interface TeacherStore {
  items: Teacher[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: CreateTeacher) => Promise<Teacher>;
  update: (id: string, data: UpdateTeacher) => Promise<void>;
  remove: (id: string) => Promise<void>;
  getSubjects: (teacherId: string) => Promise<Subject[]>;
  addSubject: (teacherId: string, subjectId: string) => Promise<void>;
  removeSubject: (teacherId: string, subjectId: string) => Promise<void>;
}

const api = () => window.electronAPI?.teachers;

export const useTeacherStore = create<TeacherStore>((set) => ({
  items: [],
  loading: false,
  error: null,

  fetchAll: async () => {
    if (!api()) return;
    set({ loading: true, error: null });
    try {
      const items = await api()!.getAll();
      set({ items, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  create: async (data) => {
    const result = await api()!.create(data);
    set((state) => ({ items: [...state.items, result] }));
    return result;
  },

  update: async (id, data) => {
    const updated = await api()!.update(id, data);
    if (updated) {
      set((state) => ({
        items: state.items.map((item) => (item.id === id ? updated : item)),
      }));
    }
  },

  remove: async (id) => {
    await api()!.delete(id);
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },

  getSubjects: async (teacherId) => {
    return api()!.getSubjects(teacherId);
  },

  addSubject: async (teacherId, subjectId) => {
    await api()!.addSubject(teacherId, subjectId);
  },

  removeSubject: async (teacherId, subjectId) => {
    await api()!.removeSubject(teacherId, subjectId);
  },
}));
