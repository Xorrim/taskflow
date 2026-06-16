import type { Comment, Task, TaskInput, TaskStatus } from '../../types/task';
import { httpClient } from '../httpClient';
import type { TaskRepository } from '../types';

export const httpTaskRepository: TaskRepository = {
  getAll: () => httpClient<Task[]>('/api/tasks'),

  create: (input: TaskInput) =>
    httpClient<Task>('/api/tasks', { method: 'POST', body: input }),

  update: (id: string, input: Partial<TaskInput>) =>
    httpClient<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: input }),

  delete: (id: string) =>
    httpClient<void>(`/api/tasks/${id}`, { method: 'DELETE' }),

  move: (id: string, status: TaskStatus) =>
    httpClient<Task>(`/api/tasks/${id}/move`, { method: 'POST', body: { status } }),

  addComment: (taskId: string, authorId: string, text: string) =>
    httpClient<Comment>(`/api/tasks/${taskId}/comments`, {
      method: 'POST',
      body: { authorId, text },
    }),

  resetToSeed: () =>
    httpClient<Task[]>('/api/tasks/reset', { method: 'POST' }),
};
