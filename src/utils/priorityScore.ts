import { differenceInCalendarDays, parseISO, isValid } from 'date-fns';
import type { Impact, Effort, PriorityLabel, PriorityResult, Task } from '../types/task';

const IMPACT_WEIGHT: Record<Impact, number> = {
  critical: 30,
  high: 22,
  medium: 14,
  low: 6,
};

/** Більша складність → вищий внесок у пріоритет (важчі задачі важливіші). */
const EFFORT_WEIGHT: Record<Effort, number> = {
  XS: 2,
  S: 5,
  M: 8,
  L: 12,
  XL: 18,
};

function deadlineScore(deadline: string | null, now = new Date()): number {
  if (!deadline) return 8;

  const date = parseISO(deadline);
  if (!isValid(date)) return 8;

  const daysLeft = differenceInCalendarDays(date, now);

  if (daysLeft < 0) return 40;
  if (daysLeft === 0) return 38;
  if (daysLeft <= 2) return 34;
  if (daysLeft <= 7) return 26;
  if (daysLeft <= 14) return 18;
  if (daysLeft <= 30) return 10;
  return 4;
}

function blockedPenalty(task: Task, tasksById: Map<string, Task>): number {
  const activeBlockers = task.blockedBy.filter((id) => {
    const blocker = tasksById.get(id);
    return blocker && blocker.status !== 'done';
  });

  if (activeBlockers.length === 0) return 0;
  return Math.min(25, 10 + activeBlockers.length * 5);
}

function unblockBoost(task: Task, tasksById: Map<string, Task>): number {
  const waiting = task.blocks.filter((id) => {
    const blocked = tasksById.get(id);
    return blocked && blocked.status !== 'done';
  });
  if (waiting.length === 0) return 0;
  return Math.min(12, waiting.length * 4);
}

export function scoreToLabel(score: number): PriorityLabel {
  if (score >= 76) return 'critical';
  if (score >= 51) return 'high';
  if (score >= 26) return 'medium';
  return 'low';
}

export function priorityScore(
  task: Task,
  allTasks: Task[] = [],
  now = new Date(),
): PriorityResult {
  const tasksById = new Map(allTasks.map((t) => [t.id, t]));

  const raw =
    deadlineScore(task.deadline, now) +
    IMPACT_WEIGHT[task.impact] +
    EFFORT_WEIGHT[task.effort] +
    unblockBoost(task, tasksById) -
    blockedPenalty(task, tasksById);

  const score = Math.max(0, Math.min(100, Math.round(raw)));

  return {
    score,
    label: scoreToLabel(score),
  };
}
