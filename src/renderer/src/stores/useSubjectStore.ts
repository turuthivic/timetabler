import { create } from 'zustand';
import type {
  Subject,
  CreateSubject,
  UpdateSubject,
} from '../../../shared/types';

interface SubjectStore {
  items: Subject[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: CreateSubject) => Promise<Subject>;
  update: (id: string, data: UpdateSubject) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const api = () => window.electronAPI?.subjects;

export const useSubjectStore = create<SubjectStore>((set) => ({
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
}));
