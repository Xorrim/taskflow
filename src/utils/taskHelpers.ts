import type { Task, TaskStatus } from '../types/task';

export { STATUS_LABELS } from './labels';

export const STATUS_ORDER: TaskStatus[] = ['todo', 'inprogress', 'review', 'done'];

export function isTaskBlocked(task: Task, tasksById: Map<string, Task>): boolean {
  return task.blockedBy.some((id) => {
    const blocker = tasksById.get(id);
    return blocker && blocker.status !== 'done';
  });
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}
