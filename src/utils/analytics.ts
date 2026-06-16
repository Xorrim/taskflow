import { isBefore, parseISO, startOfDay } from 'date-fns';
import type { Task, User } from '../types/task';
import {
  computeCompletionTimeMetrics,
  type CompletionTimeMetrics,
} from './completionMetrics';
import { priorityScore } from './priorityScore';

export interface AnalyticsSnapshot {
  completionRate: number;
  statusCounts: Record<Task['status'], number>;
  criticalTasks: Task[];
  overdueTasks: Task[];
  userProductivity: { user: User; done: number; inProgress: number; total: number }[];
  averagePriorityScore: number;
  completionTime: CompletionTimeMetrics;
}

export function computeAnalytics(tasks: Task[], users: User[]): AnalyticsSnapshot {
  const today = startOfDay(new Date());
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const statusCounts: AnalyticsSnapshot['statusCounts'] = {
    todo: 0,
    inprogress: 0,
    review: 0,
    done: 0,
  };

  tasks.forEach((t) => {
    statusCounts[t.status]++;
  });

  const scored = tasks.map((t) => ({
    task: t,
    ...priorityScore(t, tasks),
  }));

  const criticalTasks = scored
    .filter((s) => s.label === 'critical' && s.task.status !== 'done')
    .sort((a, b) => b.score - a.score)
    .map((s) => s.task);

  const overdueTasks = tasks.filter((t) => {
    if (!t.deadline || t.status === 'done') return false;
    const d = parseISO(t.deadline);
    return isBefore(d, today);
  });

  const userProductivity = users.map((user) => {
    const userTasks = tasks.filter((t) => t.assigneeId === user.id);
    return {
      user,
      done: userTasks.filter((t) => t.status === 'done').length,
      inProgress: userTasks.filter((t) => t.status === 'inprogress').length,
      total: userTasks.length,
    };
  });

  const activeTasks = scored.filter((s) => s.task.status !== 'done');
  const averagePriorityScore =
    activeTasks.length > 0
      ? Math.round(
          activeTasks.reduce((sum, s) => sum + s.score, 0) / activeTasks.length,
        )
      : 0;

  return {
    completionRate: total > 0 ? Math.round((doneCount / total) * 100) : 0,
    statusCounts,
    criticalTasks,
    overdueTasks,
    userProductivity,
    averagePriorityScore,
    completionTime: computeCompletionTimeMetrics(tasks, users),
  };
}
