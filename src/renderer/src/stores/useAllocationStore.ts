import { create } from 'zustand';
import type {
  SubjectAllocation,
  SubjectAllocationView,
  CreateSubjectAllocation,
  UpdateSubjectAllocation,
} from '../../../shared/types';

interface AllocationStore {
  items: SubjectAllocationView[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  create: (data: CreateSubjectAllocation) => Promise<SubjectAllocation>;
  update: (id: string, data: UpdateSubjectAllocation) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

const api = () => window.electronAPI?.allocations;

export const useAllocationStore = create<AllocationStore>((set) => ({
  items: [],
  loading: false,
  error: null,

  fetchAll: async () => {
    if (!api()) return;
    set({ loading: true, error: null });
    try {
      const items = await api()!.getAllWithDetails();
      set({ items, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  create: async (data) => {
    const result = await api()!.create(data);
    // Re-fetch to get the joined view data
    const items = await api()!.getAllWithDetails();
    set({ items });
    return result;
  },

  update: async (id, data) => {
    await api()!.update(id, data);
    // Re-fetch to get updated joined view data
    const items = await api()!.getAllWithDetails();
    set({ items });
  },

  remove: async (id) => {
    await api()!.delete(id);
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },
}));
