import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi, setApiToken } from '../api';
import type { RegisterInput } from '../api/types';
import { getUserById } from '../data/users';
import type { User } from '../types/task';
import {
  clearSession,
  loadSession,
  saveSession,
} from '../utils/authStorage';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: User | null;
  allUsers: User[];
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveUserFromSession(): User | null {
  const session = loadSession();
  if (!session) return null;
  const resolved = getUserById(session.userId);
  if (!resolved) {
    clearSession();
    setApiToken(null);
    return null;
  }
  setApiToken(session.userId);
  return resolved;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(resolveUserFromSession);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  const refreshUsers = useCallback(() => {
    void authApi.getUsers().then(setAllUsers);
  }, []);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers, user]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!email.trim() || !password) {
        return { ok: false, error: 'Введіть email і пароль' };
      }

      try {
        const { user: loggedIn, token } = await authApi.login(email, password);
        setApiToken(token);
        saveSession(loggedIn.id);
        setUser(loggedIn);
        refreshUsers();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Помилка входу',
        };
      }
    },
    [refreshUsers],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthResult> => {
      try {
        const { user: registered, token } = await authApi.register(input);
        setApiToken(token);
        saveSession(registered.id);
        setUser(registered);
        refreshUsers();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Помилка реєстрації',
        };
      }
    },
    [refreshUsers],
  );

  const logout = useCallback(() => {
    clearSession();
    setApiToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      allUsers,
      isAuthenticated: user !== null,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, allUsers, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
