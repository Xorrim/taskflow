import { useState, type FormEvent } from 'react';
import type { Task, TaskInput } from '../../types/task';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../hooks/useTasks';
import {
  EFFORT_LABELS,
  IMPACT_LABELS,
  STATUS_LABELS,
} from '../../utils/labels';

const IMPACTS = ['critical', 'high', 'medium', 'low'] as const;
const EFFORTS = ['XS', 'S', 'M', 'L', 'XL'] as const;
const STATUSES = ['todo', 'inprogress', 'review', 'done'] as const;

interface Props {
  task?: Task;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

const buildEmptyForm = (assigneeId: string | null): TaskInput => ({
  title: '',
  description: '',
  status: 'todo',
  impact: 'medium',
  effort: 'M',
  deadline: null,
  assigneeId,
  blockedBy: [],
  blocks: [],
});

export function TaskForm({ task, onSubmit, onCancel }: Props) {
  const { user, allUsers } = useAuth();
  const { tasks } = useTasks();
  const [form, setForm] = useState<TaskInput>(() =>
    task
      ? {
          title: task.title,
          description: task.description,
          status: task.status,
          impact: task.impact,
          effort: task.effort,
          deadline: task.deadline,
          assigneeId: task.assigneeId,
          blockedBy: task.blockedBy,
          blocks: task.blocks,
        }
      : buildEmptyForm(user?.id ?? null),
  );
  const otherTasks = tasks.filter((t) => t.id !== task?.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit(form);
  };

  const toggleRelation = (field: 'blockedBy' | 'blocks', taskId: string) => {
    setForm((prev) => {
      const list = prev[field];
      return {
        ...prev,
        [field]: list.includes(taskId)
          ? list.filter((id) => id !== taskId)
          : [...list, taskId],
      };
    });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label>
        Назва
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          placeholder="Назва задачі"
        />
      </label>

      <label>
        Опис
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Деталі задачі..."
        />
      </label>

      <div className="form-row">
        <label>
          Статус
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as TaskInput['status'] })
            }
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>

        <label>
          Вплив
          <select
            value={form.impact}
            onChange={(e) =>
              setForm({ ...form, impact: e.target.value as TaskInput['impact'] })
            }
          >
            {IMPACTS.map((i) => (
              <option key={i} value={i}>
                {IMPACT_LABELS[i]}
              </option>
            ))}
          </select>
        </label>

        <label>
          Складність
          <select
            value={form.effort}
            onChange={(e) =>
              setForm({ ...form, effort: e.target.value as TaskInput['effort'] })
            }
          >
            {EFFORTS.map((ef) => (
              <option key={ef} value={ef}>
                {EFFORT_LABELS[ef]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-row">
        <label>
          Дедлайн
          <input
            type="date"
            value={form.deadline ?? ''}
            onChange={(e) =>
              setForm({
                ...form,
                deadline: e.target.value || null,
              })
            }
          />
        </label>

        <label>
          Виконавець
          <select
            value={form.assigneeId ?? ''}
            onChange={(e) =>
              setForm({
                ...form,
                assigneeId: e.target.value || null,
              })
            }
          >
            <option value="">Не призначено</option>
            {allUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="relations-fieldset">
        <legend>Блокується задачами</legend>
        <div className="relation-checkboxes">
          {otherTasks.map((t) => (
            <label key={`bb-${t.id}`} className="checkbox-label">
              <input
                type="checkbox"
                checked={form.blockedBy.includes(t.id)}
                onChange={() => toggleRelation('blockedBy', t.id)}
              />
              {t.title}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="relations-fieldset">
        <legend>Блокує задачі</legend>
        <div className="relation-checkboxes">
          {otherTasks.map((t) => (
            <label key={`b-${t.id}`} className="checkbox-label">
              <input
                type="checkbox"
                checked={form.blocks.includes(t.id)}
                onChange={() => toggleRelation('blocks', t.id)}
              />
              {t.title}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Скасувати
        </button>
        <button type="submit" className="btn btn-primary">
          {task ? 'Зберегти' : 'Створити'}
        </button>
      </div>
    </form>
  );
}
