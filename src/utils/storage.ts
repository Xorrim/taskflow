import { initialTasks } from '../data/seed';
import type { Task, TaskStatus, Impact, Effort } from '../types/task';

const STORAGE_KEY = 'taskflow_tasks_v1';

const STATUSES: TaskStatus[] = ['todo', 'inprogress', 'review', 'done'];
const IMPACTS: Impact[] = ['critical', 'high', 'medium', 'low'];
const EFFORTS: Effort[] = ['XS', 'S', 'M', 'L', 'XL'];

function isTaskShape(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.description === 'string' &&
    STATUSES.includes(t.status as TaskStatus) &&
    IMPACTS.includes(t.impact as Impact) &&
    EFFORTS.includes(t.effort as Effort) &&
    (t.deadline === null || typeof t.deadline === 'string') &&
    (t.assigneeId === null || typeof t.assigneeId === 'string') &&
    Array.isArray(t.blockedBy) &&
    Array.isArray(t.blocks) &&
    Array.isArray(t.comments) &&
    typeof t.createdAt === 'string' &&
    typeof t.updatedAt === 'string'
  );
}

/** Нормалізує задачу (ігнорує застаріле поле tags у localStorage). */
function normalizeTask(value: unknown): Task | null {
  if (!isTaskShape(value)) return null;
  const t = value as Task;
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    impact: t.impact,
    effort: t.effort,
    deadline: t.deadline,
    assigneeId: t.assigneeId,
    blockedBy: t.blockedBy,
    blocks: t.blocks,
    comments: t.comments,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

/** Завантажує задачі з localStorage або null, якщо збережень ще не було. */
export function loadTasks(): Task[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const tasks = parsed
      .map(normalizeTask)
      .filter((t): t is Task => t !== null);
    return tasks;
  } catch {
    return null;
  }
}

/** Зберігає поточний список задач у localStorage. */
export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('TaskFlow: не вдалося зберегти дані в localStorage', error);
  }
}

/** Скидає збереження та повертає початкові demo-задачі. */
export function clearStoredTasks(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function getInitialTasks(): Task[] {
  const stored = loadTasks();
  if (stored !== null) return stored;
  return initialTasks;
}

export function resetToSeedTasks(): Task[] {
  clearStoredTasks();
  return [...initialTasks];
}
