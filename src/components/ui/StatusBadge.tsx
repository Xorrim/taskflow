import type { TaskStatus } from '../../types/task';
import { STATUS_LABELS } from '../../utils/taskHelpers';

const STYLES: Record<TaskStatus, string> = {
  todo: 'badge-status status-todo',
  inprogress: 'badge-status status-inprogress',
  review: 'badge-status status-review',
  done: 'badge-status status-done',
};

interface Props {
  status: TaskStatus;
}

export function StatusBadge({ status }: Props) {
  return <span className={STYLES[status]}>{STATUS_LABELS[status]}</span>;
}
