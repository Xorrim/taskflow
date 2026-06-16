import type { Comment, Task } from '../../types/task';
import { generateId } from '../../utils/taskHelpers';
import {
  getInitialTasks,
  resetToSeedTasks,
  saveTasks,
} from '../../utils/storage';
import type { TaskRepository } from '../types';

function readTasks(): Task[] {
  return getInitialTasks();
}

function writeTasks(tasks: Task[]): Task[] {
  saveTasks(tasks);
  return tasks;
}

export const localTaskRepository: TaskRepository = {
  async getAll() {
    return readTasks();
  },

  async create(input) {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId('t'),
      ...input,
      comments: [],
      createdAt: now,
      updatedAt: now,
    };
    writeTasks([task, ...readTasks()]);
    return task;
  },

  async update(id, input) {
    const tasks = readTasks();
    let updated: Task | null = null;
    const next = tasks.map((t) => {
      if (t.id !== id) return t;
      updated = { ...t, ...input, updatedAt: new Date().toISOString() };
      return updated;
    });
    if (!updated) throw new Error('Задачу не знайдено');
    writeTasks(next);
    return updated;
  },

  async delete(id) {
    const next = readTasks()
      .filter((t) => t.id !== id)
      .map((t) => ({
        ...t,
        blockedBy: t.blockedBy.filter((b) => b !== id),
        blocks: t.blocks.filter((b) => b !== id),
      }));
    writeTasks(next);
  },

  async move(id, status) {
    return this.update(id, { status });
  },

  async addComment(taskId, authorId, text) {
    const comment: Comment = {
      id: generateId('c'),
      authorId,
      text,
      createdAt: new Date().toISOString(),
    };
    const tasks = readTasks();
    let saved = comment;
    const next = tasks.map((t) => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        comments: [...t.comments, comment],
        updatedAt: new Date().toISOString(),
      };
    });
    writeTasks(next);
    return saved;
  },

  async resetToSeed() {
    return writeTasks(resetToSeedTasks());
  },
};
