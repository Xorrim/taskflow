import { useMemo } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { priorityScore } from '../utils/priorityScore';
import { isTaskBlocked } from '../utils/taskHelpers';

export function useTasks() {
  const ctx = useTaskContext();

  const tasksWithPriority = useMemo(
    () =>
      ctx.tasks.map((task) => ({
        task,
        priority: priorityScore(task, ctx.tasks),
        blocked: isTaskBlocked(
          task,
          new Map(ctx.tasks.map((t) => [t.id, t])),
        ),
      })),
    [ctx.tasks],
  );

  const tasksByStatus = useMemo(() => {
    const map = {
      todo: [] as typeof tasksWithPriority,
      inprogress: [] as typeof tasksWithPriority,
      review: [] as typeof tasksWithPriority,
      done: [] as typeof tasksWithPriority,
    };
    tasksWithPriority.forEach((item) => {
      map[item.task.status].push(item);
    });
    map.todo.sort((a, b) => b.priority.score - a.priority.score);
    map.inprogress.sort((a, b) => b.priority.score - a.priority.score);
    map.review.sort((a, b) => b.priority.score - a.priority.score);
    return map;
  }, [tasksWithPriority]);

  return { ...ctx, tasksWithPriority, tasksByStatus };
}
