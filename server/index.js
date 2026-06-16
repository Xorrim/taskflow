import cors from 'cors';
import express from 'express';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { createEmptyDb, createInitialTasks } from './initialDb.js';
import { randomUUID } from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'data', 'db.json');
const PORT = process.env.PORT || 3001;

function loadDb() {
  if (!existsSync(DB_PATH)) {
    mkdirSync(dirname(DB_PATH), { recursive: true });
    const db = createEmptyDb();
    saveDb(db);
    return db;
  }
  return JSON.parse(readFileSync(DB_PATH, 'utf8'));
}

function saveDb(db) {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function generateId(prefix) {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

const app = express();
app.use(cors());
app.use(express.json());

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Потрібна авторизація' });
  }
  req.userId = header.slice(7);
  const db = loadDb();
  const account = db.users.find((u) => u.user.id === req.userId);
  if (!account) {
    return res.status(401).json({ message: 'Невірний токен' });
  }
  req.currentUser = account.user;
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'taskflow-api' });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body ?? {};
  const db = loadDb();

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Заповніть усі поля' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Пароль — щонайменше 6 символів' });
  }

  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.user.email.toLowerCase() === normalized)) {
    return res.status(409).json({ message: 'Користувач з таким email вже існує' });
  }

  const role = db.users.length === 0 ? 'admin' : 'member';
  const colors = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899'];
  const user = {
    id: generateId('u'),
    name: name.trim(),
    email: normalized,
    avatarColor: colors[db.users.length % colors.length],
    role,
  };

  db.users.push({ user, password });
  saveDb(db);

  res.status(201).json({ user, token: user.id });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  const db = loadDb();
  const normalized = (email ?? '').trim().toLowerCase();
  const account = db.users.find((u) => u.user.email.toLowerCase() === normalized);

  if (!account || account.password !== password) {
    return res.status(401).json({ message: 'Невірний email або пароль' });
  }

  res.json({ user: account.user, token: account.user.id });
});

app.get('/api/users', authMiddleware, (_req, res) => {
  const db = loadDb();
  res.json(db.users.map((u) => u.user));
});

app.get('/api/users/:id', authMiddleware, (req, res) => {
  const db = loadDb();
  const account = db.users.find((u) => u.user.id === req.params.id);
  if (!account) return res.status(404).json({ message: 'Не знайдено' });
  res.json(account.user);
});

app.get('/api/tasks', authMiddleware, (_req, res) => {
  res.json(loadDb().tasks);
});

app.post('/api/tasks', authMiddleware, (req, res) => {
  const db = loadDb();
  const now = new Date().toISOString();
  const task = {
    id: generateId('t'),
    ...req.body,
    comments: [],
    createdAt: now,
    updatedAt: now,
  };
  db.tasks.unshift(task);
  saveDb(db);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', authMiddleware, (req, res) => {
  const db = loadDb();
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Задачу не знайдено' });

  db.tasks[idx] = {
    ...db.tasks[idx],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };
  saveDb(db);
  res.json(db.tasks[idx]);
});

app.post('/api/tasks/:id/move', authMiddleware, (req, res) => {
  const db = loadDb();
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Задачу не знайдено' });

  db.tasks[idx].status = req.body.status;
  db.tasks[idx].updatedAt = new Date().toISOString();
  saveDb(db);
  res.json(db.tasks[idx]);
});

app.post('/api/tasks/:id/comments', authMiddleware, (req, res) => {
  const db = loadDb();
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Задачу не знайдено' });

  const comment = {
    id: generateId('c'),
    authorId: req.body.authorId,
    text: req.body.text,
    createdAt: new Date().toISOString(),
  };
  db.tasks[idx].comments.push(comment);
  db.tasks[idx].updatedAt = new Date().toISOString();
  saveDb(db);
  res.json(comment);
});

app.delete('/api/tasks/:id', authMiddleware, (req, res) => {
  const db = loadDb();
  db.tasks = db.tasks
    .filter((t) => t.id !== req.params.id)
    .map((t) => ({
      ...t,
      blockedBy: t.blockedBy.filter((b) => b !== req.params.id),
      blocks: t.blocks.filter((b) => b !== req.params.id),
    }));
  saveDb(db);
  res.status(204).send();
});

app.post('/api/tasks/reset', authMiddleware, (req, res) => {
  if (req.currentUser.role !== 'admin') {
    return res.status(403).json({ message: 'Лише для адміністратора' });
  }
  const db = loadDb();
  db.tasks = createInitialTasks();
  saveDb(db);
  res.json(db.tasks);
});

app.listen(PORT, () => {
  console.log(`TaskFlow API: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});
