import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '../../types/task';
import { getUserById } from '../../data/users';
import { useTasks } from '../../hooks/useTasks';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/PriorityBadge';
import { StatusBadge } from '../ui/StatusBadge';
import { TaskModal } from '../tasks/TaskModal';

type SortKey = 'priority' | 'deadline' | 'title' | 'status';

export function BacklogTable() {
  const { tasksWithPriority, deleteTask } = useTasks();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('priority');
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = useMemo(() => {
    const copy = [...tasksWithPriority];
    copy.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'priority':
          cmp = b.priority.score - a.priority.score;
          break;
        case 'deadline': {
          const da = a.task.deadline ?? '9999-12-31';
          const db = b.task.deadline ?? '9999-12-31';
          cmp = da.localeCompare(db);
          break;
        }
        case 'title':
          cmp = a.task.title.localeCompare(b.task.title);
          break;
        case 'status':
          cmp = a.task.status.localeCompare(b.task.status);
          break;
      }
      return sortAsc ? -cmp : cmp;
    });
    return copy;
  }, [tasksWithPriority, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      sortAsc ? (
        <ArrowUp size={14} />
      ) : (
        <ArrowDown size={14} />
      )
    ) : null;

  return (
    <>
      <div className="table-wrap">
        <table className="backlog-table">
          <thead>
            <tr>
              <th onClick={() => toggleSort('title')}>
                Задача <SortIcon col="title" />
              </th>
              <th onClick={() => toggleSort('status')}>
                Статус <SortIcon col="status" />
              </th>
              <th onClick={() => toggleSort('priority')}>
                Пріоритет <SortIcon col="priority" />
              </th>
              <th>Виконавець</th>
              <th onClick={() => toggleSort('deadline')}>
                Дедлайн <SortIcon col="deadline" />
              </th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ task, priority, blocked }) => (
              <tr
                key={task.id}
                className={blocked ? 'row-blocked' : undefined}
                onClick={() => setSelectedTask(task)}
              >
                <td className="cell-title">
                  {task.title}
                  {blocked && <span className="blocked-pill">заблоковано</span>}
                </td>
                <td>
                  <StatusBadge status={task.status} />
                </td>
                <td>
                  <PriorityBadge label={priority.label} score={priority.score} />
                </td>
                <td>
                  <div className="assignee-cell">
                    <Avatar userId={task.assigneeId} />
                    {getUserById(task.assigneeId)?.name ?? '—'}
                  </div>
                </td>
                <td>
                  {task.deadline
                    ? format(parseISO(task.deadline), 'dd.MM.yyyy')
                    : '—'}
                </td>
                <td className="cell-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setSelectedTask(task)}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => {
                      if (confirm('Видалити?')) deleteTask(task.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </>
  );
}
