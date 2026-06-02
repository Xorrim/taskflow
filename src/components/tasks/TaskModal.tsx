import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';
import { MessageSquare, Trash2, X } from 'lucide-react';
import type { Task } from '../../types/task';
import type { TaskInput } from '../../types/task';
import { getUserById } from '../../data/users';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../hooks/useTasks';
import { EFFORT_LABELS, IMPACT_LABELS } from '../../utils/labels';
import { priorityScore } from '../../utils/priorityScore';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/PriorityBadge';
import { StatusBadge } from '../ui/StatusBadge';
import { TaskForm } from './TaskForm';

interface Props {
  task: Task;
  onClose: () => void;
}

export function TaskModal({ task, onClose }: Props) {
  const { user: currentUser, allUsers } = useAuth();
  const { tasks, updateTask, deleteTask, addComment } = useTasks();
  const [editing, setEditing] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState(currentUser?.id ?? '');

  useEffect(() => {
    if (currentUser) setCommentAuthor(currentUser.id);
  }, [currentUser, task.id]);

  const current = tasks.find((t) => t.id === task.id) ?? task;
  const priority = priorityScore(current, tasks);

  const handleUpdate = (input: TaskInput) => {
    updateTask(current.id, input);
    setEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Видалити цю задачу?')) {
      deleteTask(current.id);
      onClose();
    }
  };

  const handleAddComment = () => {
    if (!commentText.trim() || !commentAuthor) return;
    addComment(current.id, commentAuthor, commentText.trim());
    setCommentText('');
  };

  if (editing) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Редагування</h2>
            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
          <TaskForm
            task={current}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{current.title}</h2>
            <div className="modal-meta">
              <StatusBadge status={current.status} />
              <PriorityBadge label={priority.label} score={priority.score} />
            </div>
          </div>
          <div className="modal-header-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(true)}
            >
              Редагувати
            </button>
            <button type="button" className="icon-btn danger" onClick={handleDelete}>
              <Trash2 size={16} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <p className="task-description">{current.description || '—'}</p>

          <div className="detail-grid">
            <div>
              <span className="detail-label">Виконавець</span>
              <div className="detail-value assignee-row">
                <Avatar userId={current.assigneeId} size="md" />
                {getUserById(current.assigneeId)?.name ?? 'Не призначено'}
              </div>
            </div>
            <div>
              <span className="detail-label">Дедлайн</span>
              <span className="detail-value">
                {current.deadline
                  ? format(parseISO(current.deadline), 'd MMM yyyy', { locale: uk })
                  : '—'}
              </span>
            </div>
            <div>
              <span className="detail-label">Вплив / складність</span>
              <span className="detail-value">
                {IMPACT_LABELS[current.impact]} · {EFFORT_LABELS[current.effort]}
              </span>
            </div>
          </div>

          {(current.blockedBy.length > 0 || current.blocks.length > 0) && (
            <div className="blocking-info">
              {current.blockedBy.length > 0 && (
                <p>
                  <strong>Блокується:</strong>{' '}
                  {current.blockedBy
                    .map((id) => tasks.find((t) => t.id === id)?.title ?? id)
                    .join(', ')}
                </p>
              )}
              {current.blocks.length > 0 && (
                <p>
                  <strong>Блокує:</strong>{' '}
                  {current.blocks
                    .map((id) => tasks.find((t) => t.id === id)?.title ?? id)
                    .join(', ')}
                </p>
              )}
            </div>
          )}

          <section className="comments-section">
            <h3>
              <MessageSquare size={16} /> Коментарі ({current.comments.length})
            </h3>
            <ul className="comments-list">
              {current.comments.map((c) => (
                <li key={c.id}>
                  <Avatar userId={c.authorId} />
                  <div>
                    <span className="comment-author">
                      {getUserById(c.authorId)?.name}
                    </span>
                    <p>{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="comment-form">
              <select
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Додати коментар..."
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleAddComment}
              >
                Надіслати
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
