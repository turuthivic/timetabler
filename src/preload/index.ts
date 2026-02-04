/**
 * Electron Preload Script
 * Exposes safe, typed IPC APIs to the renderer process.
 */

import { contextBridge, ipcRenderer } from 'electron';
import type {
  SchoolClass,
  CreateSchoolClass,
  UpdateSchoolClass,
  Subject,
  CreateSubject,
  UpdateSubject,
  Teacher,
  CreateTeacher,
  UpdateTeacher,
  Venue,
  CreateVenue,
  UpdateVenue,
  SubjectAllocation,
  CreateSubjectAllocation,
  UpdateSubjectAllocation,
  SubjectAllocationView,
  Timetable,
  CreateTimetable,
  UpdateTimetable,
  TimetableEntry,
  CreateTimetableEntry,
  UpdateTimetableEntry,
  TimetableEntryView,
} from '../shared/types.js';

const electronAPI = {
  // ── Classes ──
  classes: {
    create: (data: CreateSchoolClass): Promise<SchoolClass> =>
      ipcRenderer.invoke('db:classes:create', data),
    getById: (id: string): Promise<SchoolClass | null> =>
      ipcRenderer.invoke('db:classes:getById', id),
    getAll: (): Promise<SchoolClass[]> =>
      ipcRenderer.invoke('db:classes:getAll'),
    update: (id: string, data: UpdateSchoolClass): Promise<SchoolClass | null> =>
      ipcRenderer.invoke('db:classes:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:classes:delete', id),
  },

  // ── Subjects ──
  subjects: {
    create: (data: CreateSubject): Promise<Subject> =>
      ipcRenderer.invoke('db:subjects:create', data),
    getById: (id: string): Promise<Subject | null> =>
      ipcRenderer.invoke('db:subjects:getById', id),
    getAll: (): Promise<Subject[]> =>
      ipcRenderer.invoke('db:subjects:getAll'),
    getByCode: (code: string): Promise<Subject | null> =>
      ipcRenderer.invoke('db:subjects:getByCode', code),
    update: (id: string, data: UpdateSubject): Promise<Subject | null> =>
      ipcRenderer.invoke('db:subjects:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:subjects:delete', id),
  },

  // ── Teachers ──
  teachers: {
    create: (data: CreateTeacher): Promise<Teacher> =>
      ipcRenderer.invoke('db:teachers:create', data),
    getById: (id: string): Promise<Teacher | null> =>
      ipcRenderer.invoke('db:teachers:getById', id),
    getAll: (): Promise<Teacher[]> =>
      ipcRenderer.invoke('db:teachers:getAll'),
    update: (id: string, data: UpdateTeacher): Promise<Teacher | null> =>
      ipcRenderer.invoke('db:teachers:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:teachers:delete', id),
    addSubject: (teacherId: string, subjectId: string): Promise<void> =>
      ipcRenderer.invoke('db:teachers:addSubject', teacherId, subjectId),
    removeSubject: (teacherId: string, subjectId: string): Promise<void> =>
      ipcRenderer.invoke('db:teachers:removeSubject', teacherId, subjectId),
    getSubjects: (teacherId: string): Promise<Subject[]> =>
      ipcRenderer.invoke('db:teachers:getSubjects', teacherId),
  },

  // ── Venues ──
  venues: {
    create: (data: CreateVenue): Promise<Venue> =>
      ipcRenderer.invoke('db:venues:create', data),
    getById: (id: string): Promise<Venue | null> =>
      ipcRenderer.invoke('db:venues:getById', id),
    getAll: (): Promise<Venue[]> =>
      ipcRenderer.invoke('db:venues:getAll'),
    getByType: (type: string): Promise<Venue[]> =>
      ipcRenderer.invoke('db:venues:getByType', type),
    update: (id: string, data: UpdateVenue): Promise<Venue | null> =>
      ipcRenderer.invoke('db:venues:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:venues:delete', id),
  },

  // ── Subject Allocations ──
  allocations: {
    create: (data: CreateSubjectAllocation): Promise<SubjectAllocation> =>
      ipcRenderer.invoke('db:allocations:create', data),
    getById: (id: string): Promise<SubjectAllocation | null> =>
      ipcRenderer.invoke('db:allocations:getById', id),
    getAll: (): Promise<SubjectAllocation[]> =>
      ipcRenderer.invoke('db:allocations:getAll'),
    getByClass: (classId: string): Promise<SubjectAllocation[]> =>
      ipcRenderer.invoke('db:allocations:getByClass', classId),
    getByTeacher: (teacherId: string): Promise<SubjectAllocation[]> =>
      ipcRenderer.invoke('db:allocations:getByTeacher', teacherId),
    getAllWithDetails: (): Promise<SubjectAllocationView[]> =>
      ipcRenderer.invoke('db:allocations:getAllWithDetails'),
    update: (id: string, data: UpdateSubjectAllocation): Promise<SubjectAllocation | null> =>
      ipcRenderer.invoke('db:allocations:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:allocations:delete', id),
  },

  // ── Timetables ──
  timetables: {
    create: (data: CreateTimetable): Promise<Timetable> =>
      ipcRenderer.invoke('db:timetables:create', data),
    getById: (id: string): Promise<Timetable | null> =>
      ipcRenderer.invoke('db:timetables:getById', id),
    getAll: (): Promise<Timetable[]> =>
      ipcRenderer.invoke('db:timetables:getAll'),
    getActive: (): Promise<Timetable | null> =>
      ipcRenderer.invoke('db:timetables:getActive'),
    update: (id: string, data: UpdateTimetable): Promise<Timetable | null> =>
      ipcRenderer.invoke('db:timetables:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:timetables:delete', id),
  },

  // ── Timetable Entries ──
  entries: {
    create: (data: CreateTimetableEntry): Promise<TimetableEntry> =>
      ipcRenderer.invoke('db:entries:create', data),
    getById: (id: string): Promise<TimetableEntry | null> =>
      ipcRenderer.invoke('db:entries:getById', id),
    getByTimetable: (timetableId: string): Promise<TimetableEntry[]> =>
      ipcRenderer.invoke('db:entries:getByTimetable', timetableId),
    getByTimetableWithDetails: (timetableId: string): Promise<TimetableEntryView[]> =>
      ipcRenderer.invoke('db:entries:getByTimetableWithDetails', timetableId),
    update: (id: string, data: UpdateTimetableEntry): Promise<TimetableEntry | null> =>
      ipcRenderer.invoke('db:entries:update', id, data),
    delete: (id: string): Promise<boolean> =>
      ipcRenderer.invoke('db:entries:delete', id),
    deleteByTimetable: (timetableId: string): Promise<number> =>
      ipcRenderer.invoke('db:entries:deleteByTimetable', timetableId),
    bulkCreate: (data: CreateTimetableEntry[]): Promise<number> =>
      ipcRenderer.invoke('db:entries:bulkCreate', data),
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

export type ElectronAPI = typeof electronAPI;

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
