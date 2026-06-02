import type { User, UserRole } from '../types/task';
import { generateId } from './taskHelpers';

const USERS_KEY = 'taskflow_users_v1';

interface StoredAccount {
  user: User;
  password: string;
}

const AVATAR_COLORS = [
  '#6366f1',
  '#22c55e',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#8b5cf6',
  '#ef4444',
];

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

type RegisterResult =
  | { ok: true; user: User }
  | { ok: false; error: string };

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is StoredAccount =>
        !!a &&
        typeof a === 'object' &&
        typeof (a as StoredAccount).password === 'string' &&
        isValidUser((a as StoredAccount).user),
    );
  } catch {
    return [];
  }
}

function isValidUser(value: unknown): value is User {
  if (!value || typeof value !== 'object') return false;
  const u = value as User;
  return (
    typeof u.id === 'string' &&
    typeof u.name === 'string' &&
    typeof u.email === 'string' &&
    typeof u.avatarColor === 'string' &&
    (u.role === 'admin' || u.role === 'member')
  );
}

function saveAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
}

export function getAllUsers(): User[] {
  return loadAccounts().map((a) => a.user);
}

export function getUserById(id: string | null): User | null {
  if (!id) return null;
  return getAllUsers().find((u) => u.id === id) ?? null;
}

function findByEmail(email: string): StoredAccount | null {
  const normalized = email.trim().toLowerCase();
  return (
    loadAccounts().find((a) => a.user.email.toLowerCase() === normalized) ??
    null
  );
}

export function authenticate(email: string, password: string): User | null {
  const account = findByEmail(email);
  if (!account || account.password !== password) return null;
  return account.user;
}

export function registerUser(input: RegisterInput): RegisterResult {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (name.length < 2) {
    return { ok: false, error: 'Ім’я має містити щонайменше 2 символи' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Некоректний email' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Пароль — щонайменше 6 символів' };
  }
  if (findByEmail(email)) {
    return { ok: false, error: 'Користувач з таким email вже існує' };
  }

  const accounts = loadAccounts();
  const role: UserRole = accounts.length === 0 ? 'admin' : 'member';

  const user: User = {
    id: generateId('u'),
    name,
    email,
    avatarColor: AVATAR_COLORS[accounts.length % AVATAR_COLORS.length],
    role,
  };

  accounts.push({ user, password });
  saveAccounts(accounts);

  return { ok: true, user };
}
