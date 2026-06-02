import type { Effort, Impact, PriorityLabel, TaskStatus } from '../types/task';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Заплановано',
  inprogress: 'В роботі',
  review: 'На перевірці',
  done: 'Виконано',
};

export const IMPACT_LABELS: Record<Impact, string> = {
  critical: 'Критичний',
  high: 'Високий',
  medium: 'Середній',
  low: 'Низький',
};

export const EFFORT_LABELS: Record<Effort, string> = {
  XS: 'XS — мінімальна складність',
  S: 'S — низька',
  M: 'M — середня',
  L: 'L — висока',
  XL: 'XL — максимальна',
};

export const PRIORITY_LABELS: Record<PriorityLabel, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
  critical: 'Критичний',
};
