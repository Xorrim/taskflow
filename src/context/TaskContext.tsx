import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { taskApi } from '../api';
import type { Task, TaskInput, TaskStatus } from '../types/task';
import { getInitialTasks } from '../utils/storage';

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

  const createTask = useCallback((input: TaskInput) => {
    void taskApi.create(input).then((task) => {
      setTasks((prev) => [task, ...prev]);
    });
  }, []);

  const updateTask = useCallback((id: string, input: Partial<TaskInput>) => {
    void taskApi.update(id, input).then((updated) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    void taskApi.delete(id).then(() => {
      setTasks((prev) =>
        prev
          .filter((t) => t.id !== id)
          .map((t) => ({
            ...t,
            blockedBy: t.blockedBy.filter((b) => b !== id),
            blocks: t.blocks.filter((b) => b !== id),
          })),
      );
    });
  }, []);

  const moveTask = useCallback((id: string, status: TaskStatus) => {
    void taskApi.move(id, status).then((updated) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  }, []);

  const addComment = useCallback(
    (taskId: string, authorId: string, text: string) => {
      void taskApi.addComment(taskId, authorId, text).then((comment) => {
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
      });
    },
    [],
  );

  const resetTasksToSeed = useCallback(() => {
    void taskApi.resetToSeed().then(setTasks);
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
