import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Zap } from 'lucide-react';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../context/AuthContext';

type AuthMode = 'login' | 'register';

export function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.ok) {
      navigate(from, { replace: true });
    } else {
      setError(result.error ?? 'Помилка входу');
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Паролі не збігаються');
      return;
    }

    const result = await register({ name, email, password });
    if (result.ok) {
      navigate(from, { replace: true });
    } else {
      setError(result.error ?? 'Помилка реєстрації');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-theme-row">
          <ThemeToggle />
        </div>

        <div className="login-brand">
          <Zap size={28} className="brand-icon" />
          <h1>TaskFlow</h1>
          <p>
            {mode === 'login'
              ? 'Увійдіть до свого облікового запису'
              : 'Створіть обліковий запис'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab${mode === 'login' ? ' auth-tab-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            <LogIn size={16} />
            Вхід
          </button>
          <button
            type="button"
            className={`auth-tab${mode === 'register' ? ' auth-tab-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={16} />
            Реєстрація
          </button>
        </div>

        {mode === 'login' ? (
          <form className="login-form" onSubmit={handleLogin}>
            {error && <div className="login-error">{error}</div>}

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="username"
                required
              />
            </label>

            <label>
              Пароль
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Сховати' : 'Показати'}
                </button>
              </div>
            </label>

            <button type="submit" className="btn btn-primary login-submit">
              <LogIn size={18} />
              Увійти
            </button>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleRegister}>
            {error && <div className="login-error">{error}</div>}

            <p className="register-hint">
              Перший зареєстрований користувач отримує роль адміністратора.
            </p>

            <label>
              Ім’я та прізвище
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Олена Коваленко"
                autoComplete="name"
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Пароль
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="мінімум 6 символів"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Сховати' : 'Показати'}
                </button>
              </div>
            </label>

            <label>
              Підтвердження пароля
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="повторіть пароль"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </label>

            <button type="submit" className="btn btn-primary login-submit">
              <UserPlus size={18} />
              Зареєструватися
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
