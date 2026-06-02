import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Comment, Task, TaskInput, TaskStatus } from '../types/task';
import { generateId } from '../utils/taskHelpers';
import { getInitialTasks, resetToSeedTasks, saveTasks } from '../utils/storage';

export type { TaskInput };

interface TaskContextValue {
  tasks: Task[];
  createTask: (input: TaskInput) => void;
  updateTask: (id: string, input: Partial<TaskInput>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  addComment: (taskId: string, authorId: string, text: string) => void;
  resetTasksToSeed: () => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(getInitialTasks);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const createTask = useCallback((input: TaskInput) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId('t'),
      ...input,
      comments: [],
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [task, ...prev]);
  }, []);

  const updateTask = useCallback((id: string, input: Partial<TaskInput>) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, ...input, updatedAt: new Date().toISOString() }
          : t,
      ),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev
        .filter((t) => t.id !== id)
        .map((t) => ({
          ...t,
          blockedBy: t.blockedBy.filter((b) => b !== id),
          blocks: t.blocks.filter((b) => b !== id),
        })),
    );
  }, []);

  const moveTask = useCallback((id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status, updatedAt: new Date().toISOString() }
          : t,
      ),
    );
  }, []);

  const addComment = useCallback(
    (taskId: string, authorId: string, text: string) => {
      const comment: Comment = {
        id: generateId('c'),
        authorId,
        text,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [...t.comments, comment],
                updatedAt: new Date().toISOString(),
              }
            : t,
        ),
      );
    },
    [],
  );

  const resetTasksToSeed = useCallback(() => {
    setTasks(resetToSeedTasks());
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      createTask,
      updateTask,
      deleteTask,
      moveTask,
      addComment,
      resetTasksToSeed,
    }),
    [
      tasks,
      createTask,
      updateTask,
      deleteTask,
      moveTask,
      addComment,
      resetTasksToSeed,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within TaskProvider');
  return ctx;
}
