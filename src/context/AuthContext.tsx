import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authenticate,
  registerUser,
  type RegisterInput,
} from '../data/auth';
import { getAllUsers, getUserById } from '../data/users';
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
  login: (email: string, password: string) => AuthResult;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveUserFromSession(): User | null {
  const session = loadSession();
  if (!session) return null;
  const resolved = getUserById(session.userId);
  if (!resolved) {
    clearSession();
    return null;
  }
  return resolved;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(resolveUserFromSession);
  const [usersTick, setUsersTick] = useState(0);

  const allUsers = useMemo(() => {
    void usersTick;
    return getAllUsers();
  }, [usersTick]);

  const refreshUsers = useCallback(() => {
    setUsersTick((t) => t + 1);
  }, []);

  const login = useCallback((email: string, password: string): AuthResult => {
    if (!email.trim() || !password) {
      return { ok: false, error: 'Введіть email і пароль' };
    }

    const authenticated = authenticate(email, password);
    if (!authenticated) {
      return { ok: false, error: 'Невірний email або пароль' };
    }

    saveSession(authenticated.id);
    setUser(authenticated);
    return { ok: true };
  }, []);

  const register = useCallback((input: RegisterInput): AuthResult => {
    const result = registerUser(input);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }

    refreshUsers();
    saveSession(result.user.id);
    setUser(result.user);
    return { ok: true };
  }, [refreshUsers]);

  const logout = useCallback(() => {
    clearSession();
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
