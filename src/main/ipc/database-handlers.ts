/**
 * IPC handlers for database operations.
 * Exposes CRUD operations to the renderer process via Electron IPC.
 */

import { ipcMain } from 'electron';
import {
  classes,
  subjects,
  teachers,
  venues,
  allocations,
  timetables,
  entries,
} from '../database/index.js';
import type {
  CreateSchoolClass,
  UpdateSchoolClass,
  CreateSubject,
  UpdateSubject,
  CreateTeacher,
  UpdateTeacher,
  CreateVenue,
  UpdateVenue,
  CreateSubjectAllocation,
  UpdateSubjectAllocation,
  CreateTimetable,
  UpdateTimetable,
  CreateTimetableEntry,
  UpdateTimetableEntry,
} from '../../shared/types.js';

export function registerDatabaseHandlers(): void {
  // ── Classes ──
  ipcMain.handle('db:classes:create', (_e, data: CreateSchoolClass) =>
    classes.create(data)
  );
  ipcMain.handle('db:classes:getById', (_e, id: string) =>
    classes.getById(id)
  );
  ipcMain.handle('db:classes:getAll', () => classes.getAll());
  ipcMain.handle(
    'db:classes:update',
    (_e, id: string, data: UpdateSchoolClass) => classes.update(id, data)
  );
  ipcMain.handle('db:classes:delete', (_e, id: string) =>
    classes.delete(id)
  );

  // ── Subjects ──
  ipcMain.handle('db:subjects:create', (_e, data: CreateSubject) =>
    subjects.create(data)
  );
  ipcMain.handle('db:subjects:getById', (_e, id: string) =>
    subjects.getById(id)
  );
  ipcMain.handle('db:subjects:getAll', () => subjects.getAll());
  ipcMain.handle('db:subjects:getByCode', (_e, code: string) =>
    subjects.getByCode(code)
  );
  ipcMain.handle(
    'db:subjects:update',
    (_e, id: string, data: UpdateSubject) => subjects.update(id, data)
  );
  ipcMain.handle('db:subjects:delete', (_e, id: string) =>
    subjects.delete(id)
  );

  // ── Teachers ──
  ipcMain.handle('db:teachers:create', (_e, data: CreateTeacher) =>
    teachers.create(data)
  );
  ipcMain.handle('db:teachers:getById', (_e, id: string) =>
    teachers.getById(id)
  );
  ipcMain.handle('db:teachers:getAll', () => teachers.getAll());
  ipcMain.handle(
    'db:teachers:update',
    (_e, id: string, data: UpdateTeacher) => teachers.update(id, data)
  );
  ipcMain.handle('db:teachers:delete', (_e, id: string) =>
    teachers.delete(id)
  );
  ipcMain.handle(
    'db:teachers:addSubject',
    (_e, teacherId: string, subjectId: string) =>
      teachers.addSubject(teacherId, subjectId)
  );
  ipcMain.handle(
    'db:teachers:removeSubject',
    (_e, teacherId: string, subjectId: string) =>
      teachers.removeSubject(teacherId, subjectId)
  );
  ipcMain.handle('db:teachers:getSubjects', (_e, teacherId: string) =>
    teachers.getSubjects(teacherId)
  );

  // ── Venues ──
  ipcMain.handle('db:venues:create', (_e, data: CreateVenue) =>
    venues.create(data)
  );
  ipcMain.handle('db:venues:getById', (_e, id: string) =>
    venues.getById(id)
  );
  ipcMain.handle('db:venues:getAll', () => venues.getAll());
  ipcMain.handle('db:venues:getByType', (_e, type: string) =>
    venues.getByType(type)
  );
  ipcMain.handle(
    'db:venues:update',
    (_e, id: string, data: UpdateVenue) => venues.update(id, data)
  );
  ipcMain.handle('db:venues:delete', (_e, id: string) =>
    venues.delete(id)
  );

  // ── Subject Allocations ──
  ipcMain.handle(
    'db:allocations:create',
    (_e, data: CreateSubjectAllocation) => allocations.create(data)
  );
  ipcMain.handle('db:allocations:getById', (_e, id: string) =>
    allocations.getById(id)
  );
  ipcMain.handle('db:allocations:getAll', () => allocations.getAll());
  ipcMain.handle('db:allocations:getByClass', (_e, classId: string) =>
    allocations.getByClass(classId)
  );
  ipcMain.handle('db:allocations:getByTeacher', (_e, teacherId: string) =>
    allocations.getByTeacher(teacherId)
  );
  ipcMain.handle('db:allocations:getAllWithDetails', () =>
    allocations.getAllWithDetails()
  );
  ipcMain.handle(
    'db:allocations:update',
    (_e, id: string, data: UpdateSubjectAllocation) =>
      allocations.update(id, data)
  );
  ipcMain.handle('db:allocations:delete', (_e, id: string) =>
    allocations.delete(id)
  );

  // ── Timetables ──
  ipcMain.handle('db:timetables:create', (_e, data: CreateTimetable) =>
    timetables.create(data)
  );
  ipcMain.handle('db:timetables:getById', (_e, id: string) =>
    timetables.getById(id)
  );
  ipcMain.handle('db:timetables:getAll', () => timetables.getAll());
  ipcMain.handle('db:timetables:getActive', () => timetables.getActive());
  ipcMain.handle(
    'db:timetables:update',
    (_e, id: string, data: UpdateTimetable) => timetables.update(id, data)
  );
  ipcMain.handle('db:timetables:delete', (_e, id: string) =>
    timetables.delete(id)
  );

  // ── Timetable Entries ──
  ipcMain.handle(
    'db:entries:create',
    (_e, data: CreateTimetableEntry) => entries.create(data)
  );
  ipcMain.handle('db:entries:getById', (_e, id: string) =>
    entries.getById(id)
  );
  ipcMain.handle(
    'db:entries:getByTimetable',
    (_e, timetableId: string) => entries.getByTimetable(timetableId)
  );
  ipcMain.handle(
    'db:entries:getByTimetableWithDetails',
    (_e, timetableId: string) =>
      entries.getByTimetableWithDetails(timetableId)
  );
  ipcMain.handle(
    'db:entries:update',
    (_e, id: string, data: UpdateTimetableEntry) =>
      entries.update(id, data)
  );
  ipcMain.handle('db:entries:delete', (_e, id: string) =>
    entries.delete(id)
  );
  ipcMain.handle(
    'db:entries:deleteByTimetable',
    (_e, timetableId: string) => entries.deleteByTimetable(timetableId)
  );
  ipcMain.handle(
    'db:entries:bulkCreate',
    (_e, data: CreateTimetableEntry[]) => entries.bulkCreate(data)
  );
}
