import { useDraggable } from '@dnd-kit/core';
import { format, parseISO, isBefore, startOfDay } from 'date-fns';
import { Lock, MessageSquare } from 'lucide-react';
import type { Task } from '../../types/task';
import type { PriorityResult } from '../../types/task';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/PriorityBadge';

interface Props {
  task: Task;
  priority: PriorityResult;
  blocked: boolean;
  onClick: () => void;
}

export function TaskCard({ task, priority, blocked, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  const overdue =
    task.deadline &&
    task.status !== 'done' &&
    isBefore(parseISO(task.deadline), startOfDay(new Date()));

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`task-card${isDragging ? ' task-card-dragging' : ''}${overdue ? ' task-card-overdue' : ''}`}
      onClick={onClick}
      {...listeners}
      {...attributes}
    >
      <div className="task-card-top">
        <PriorityBadge label={priority.label} score={priority.score} />
        {blocked && (
          <span className="blocked-indicator" title="Заблоковано">
            <Lock size={12} />
          </span>
        )}
      </div>
      <h4>{task.title}</h4>
      <footer className="task-card-footer">
        <Avatar userId={task.assigneeId} />
        <div className="task-card-meta">
          {task.deadline && (
            <span className={overdue ? 'deadline overdue' : 'deadline'}>
              {format(parseISO(task.deadline), 'dd.MM')}
            </span>
          )}
          {task.comments.length > 0 && (
            <span className="comment-count">
              <MessageSquare size={12} /> {task.comments.length}
            </span>
          )}
        </div>
      </footer>
    </article>
  );
}
