import { differenceInMilliseconds, parseISO } from 'date-fns';
import type { Task, User } from '../types/task';

/** Тривалість виконання: від createdAt до updatedAt (для status === done). */
export function taskCompletionMs(task: Task): number {
  const start = parseISO(task.createdAt);
  const end = parseISO(task.updatedAt);
  return Math.max(0, differenceInMilliseconds(end, start));
}

export function formatDurationUk(ms: number): string {
  const hours = ms / (1000 * 60 * 60);
  if (hours < 1) {
    const mins = Math.round(ms / (1000 * 60));
    return mins <= 1 ? 'менше 1 хв' : `${mins} хв`;
  }
  if (hours < 24) {
    const h = Math.round(hours);
    return `${h} ${pluralUk(h, 'година', 'години', 'годин')}`;
  }
  const days = hours / 24;
  if (days < 14) {
    const d = Math.round(days * 10) / 10;
    const rounded = d < 2 ? Math.round(days * 10) / 10 : Math.round(days);
    return `${rounded} ${pluralUk(Math.round(days), 'день', 'дні', 'днів')}`;
  }
  const weeks = days / 7;
  const w = Math.round(weeks * 10) / 10;
  return `${w} ${pluralUk(Math.round(weeks), 'тиждень', 'тижні', 'тижнів')}`;
}

function pluralUk(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

export interface CompletionTimeMetrics {
  /** Середній час у мс; null якщо немає виконаних задач */
  averageMs: number | null;
  completedCount: number;
  /** По користувачах (лише з ≥1 виконаною задачею) */
  byUser: {
    user: User;
    averageMs: number;
    count: number;
  }[];
}

export function computeCompletionTimeMetrics(
  tasks: Task[],
  users: User[],
): CompletionTimeMetrics {
  const done = tasks.filter((t) => t.status === 'done');
  if (done.length === 0) {
    return { averageMs: null, completedCount: 0, byUser: [] };
  }

  const durations = done.map(taskCompletionMs);
  const averageMs =
    durations.reduce((sum, d) => sum + d, 0) / durations.length;

  const byUser = users
    .map((user) => {
      const userDone = done.filter((t) => t.assigneeId === user.id);
      if (userDone.length === 0) return null;
      const total = userDone.reduce((sum, t) => sum + taskCompletionMs(t), 0);
      return {
        user,
        averageMs: total / userDone.length,
        count: userDone.length,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    averageMs,
    completedCount: done.length,
    byUser,
  };
}
