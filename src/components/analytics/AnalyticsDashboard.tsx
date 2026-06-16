import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Gauge,
  Users,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAnalytics } from '../../hooks/useAnalytics';
import { STATUS_LABELS } from '../../utils/labels';
import { PriorityBadge } from '../ui/PriorityBadge';
import { priorityScore } from '../../utils/priorityScore';
import { formatDurationUk } from '../../utils/completionMetrics';
import { useTaskContext } from '../../context/TaskContext';
import { StatCard } from './StatCard';

const STATUS_COLORS: Record<string, string> = {
  todo: '#64748b',
  inprogress: '#6366f1',
  review: '#f59e0b',
  done: '#22c55e',
};

export function AnalyticsDashboard() {
  const { theme } = useTheme();
  const analytics = useAnalytics();
  const { tasks } = useTaskContext();

  const chartGrid = theme === 'light' ? '#e2e8f0' : '#2a2a35';
  const chartTick = theme === 'light' ? '#64748b' : '#94a3b8';
  const tooltipStyle = {
    background: theme === 'light' ? '#ffffff' : '#1a1a22',
    border: `1px solid ${theme === 'light' ? '#e2e8f0' : '#2a2a35'}`,
    borderRadius: 8,
    color: theme === 'light' ? '#0f172a' : '#f1f5f9',
  };

  const statusChartData = Object.entries(analytics.statusCounts).map(
    ([status, count]) => ({
      name: STATUS_LABELS[status as keyof typeof STATUS_LABELS],
      status,
      count,
    }),
  );

  const userChartData = analytics.userProductivity.map((u) => ({
    name: u.user.name.split(' ')[0],
    done: u.done,
    inProgress: u.inProgress,
    total: u.total,
  }));

  return (
    <div className="analytics-page">
      <div className="stats-grid">
        <StatCard
          label="Виконано"
          value={`${analytics.completionRate}%`}
          hint="від усіх задач"
          icon={<CheckCircle2 size={20} />}
          accent="success"
        />
        <StatCard
          label="Середній бал пріоритету"
          value={analytics.averagePriorityScore}
          hint="активні задачі"
          icon={<Gauge size={20} />}
        />
        <StatCard
          label="Критичні задачі"
          value={analytics.criticalTasks.length}
          icon={<Flame size={20} />}
          accent="danger"
        />
        <StatCard
          label="Прострочені"
          value={analytics.overdueTasks.length}
          icon={<AlertTriangle size={20} />}
          accent="warning"
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Задачі по статусах</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
              <XAxis dataKey="name" tick={{ fill: chartTick, fontSize: 12 }} />
              <YAxis tick={{ fill: chartTick, fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Кількість" radius={[6, 6, 0, 0]}>
                {statusChartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Розподіл статусів</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={statusChartData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {statusChartData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card chart-wide">
          <h3>
            <Users size={16} /> Продуктивність по користувачах
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={userChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
              <XAxis dataKey="name" tick={{ fill: chartTick, fontSize: 12 }} />
              <YAxis tick={{ fill: chartTick, fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="done" name="Виконано" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar
                dataKey="inProgress"
                name="В роботі"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="lists-grid">
        <div className="list-card">
          <h3>Критичні задачі</h3>
          {analytics.criticalTasks.length === 0 ? (
            <p className="empty-hint">Немає критичних задач</p>
          ) : (
            <ul>
              {analytics.criticalTasks.map((t) => {
                const p = priorityScore(t, tasks);
                return (
                  <li key={t.id}>
                    <span>{t.title}</span>
                    <PriorityBadge label={p.label} score={p.score} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="list-card">
          <h3>Прострочені задачі</h3>
          {analytics.overdueTasks.length === 0 ? (
            <p className="empty-hint">Немає прострочених</p>
          ) : (
            <ul>
              {analytics.overdueTasks.map((t) => (
                <li key={t.id}>
                  <span>{t.title}</span>
                  <span className="overdue-date">{t.deadline}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <aside className="analytics-footnote" aria-label="Додаткові метрики">
        {analytics.completionTime.completedCount > 0 &&
        analytics.completionTime.averageMs != null ? (
          <>
            <span>
              Середній час виконання:{' '}
              <strong>{formatDurationUk(analytics.completionTime.averageMs)}</strong>
              {' · '}
              {analytics.completionTime.completedCount}{' '}
              {analytics.completionTime.completedCount === 1
                ? 'задача'
                : analytics.completionTime.completedCount < 5
                  ? 'задачі'
                  : 'задач'}
            </span>
            {analytics.completionTime.byUser.length > 0 && (
              <span className="analytics-footnote-detail">
                {analytics.completionTime.byUser
                  .map(
                    ({ user, averageMs, count }) =>
                      `${user.name.split(' ')[0]}: ${formatDurationUk(averageMs)} (${count})`,
                  )
                  .join(' · ')}
              </span>
            )}
          </>
        ) : (
          <span>Немає виконаних задач для розрахунку часу виконання</span>
        )}
      </aside>
    </div>
  );
}
