import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Columns3,
  List,
  LogOut,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTaskContext } from '../../context/TaskContext';
import { Avatar } from '../ui/Avatar';
import { ThemeToggle } from '../ui/ThemeToggle';

const links = [
  { to: '/', label: 'Дошка', icon: Columns3 },
  { to: '/backlog', label: 'Беклог', icon: List },
  { to: '/analytics', label: 'Аналітика', icon: BarChart3 },
];

export function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const { resetTasksToSeed } = useTaskContext();

  const handleReset = () => {
    if (
      confirm(
        'Скинути всі задачі до початкових демо-даних? Поточні зміни буде втрачено.',
      )
    ) {
      resetTasksToSeed();
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Zap size={20} className="brand-icon" />
        <span>TaskFlow</span>
      </div>

      {user && (
        <div className="sidebar-user">
          <Avatar userId={user.id} size="md" />
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user.name}</span>
            <span className="sidebar-user-role">
              {user.role === 'admin' ? 'Адміністратор' : 'Учасник'}
            </span>
          </div>
        </div>
      )}

      <div className="sidebar-theme">
        <ThemeToggle />
      </div>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' sidebar-link-active' : ''}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {isAdmin && (
          <button
            type="button"
            className="sidebar-reset-btn"
            onClick={handleReset}
            title="Відновити демо-задачі"
          >
            <RotateCcw size={16} />
            Скинути дані
          </button>
        )}
        <button
          type="button"
          className="sidebar-reset-btn sidebar-logout-btn"
          onClick={logout}
        >
          <LogOut size={16} />
          Вийти
        </button>
      </div>
    </aside>
  );
}
