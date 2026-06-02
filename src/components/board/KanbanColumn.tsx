import { useDroppable } from '@dnd-kit/core';
import type { PriorityResult, Task, TaskStatus } from '../../types/task';
import { STATUS_LABELS } from '../../utils/taskHelpers';
import { TaskCard } from './TaskCard';

interface TaskItem {
  task: Task;
  priority: PriorityResult;
  blocked: boolean;
}

interface Props {
  status: TaskStatus;
  items: TaskItem[];
  onTaskClick: (task: Task) => void;
}

export function KanbanColumn({ status, items, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column${isOver ? ' kanban-column-over' : ''}`}
    >
      <header className="kanban-column-header">
        <h3>{STATUS_LABELS[status]}</h3>
        <span className="column-count">{items.length}</span>
      </header>
      <div className="kanban-column-body">
        {items.map(({ task, priority, blocked }) => (
          <TaskCard
            key={task.id}
            task={task}
            priority={priority}
            blocked={blocked}
            onClick={() => onTaskClick(task)}
          />
        ))}
      </div>
    </section>
  );
}
