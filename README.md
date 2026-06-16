# TaskFlow

Веб-система керування задачами з автоматичною пріоритизацією та аналітикою продуктивності.

## Стек

- React 19 + Vite + TypeScript
- React Router
- @dnd-kit (Kanban drag & drop)
- Recharts (графіки)
- **localStorage** — збереження задач і сесії авторизації (без backend)
- **Авторизація** — вхід за email/паролем, ролі admin / member

## Запуск

```bash
cd taskflow
npm install
npm run dev
```

## REST API (опційно)

За замовчуванням додаток працює **як раніше** (локальний адаптер + localStorage).

Щоб увімкнути справжній HTTP:

```bash
# Термінал 1 — API (Node.js + Express)
cd server && npm install && npm run dev

# Термінал 2 — frontend
# У .env: VITE_USE_HTTP_API=true
npm run dev
```

Або з кореня: `npm run dev:api` + `npm run dev`.

### Endpoints

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/api/health` | Перевірка сервера |
| POST | `/api/auth/register` | Реєстрація |
| POST | `/api/auth/login` | Вхід |
| GET | `/api/users` | Список користувачів |
| GET | `/api/tasks` | Усі задачі |
| POST | `/api/tasks` | Створити |
| PATCH | `/api/tasks/:id` | Оновити |
| DELETE | `/api/tasks/:id` | Видалити |
| POST | `/api/tasks/:id/move` | Змінити статус |
| POST | `/api/tasks/:id/comments` | Коментар |
| POST | `/api/tasks/reset` | Скинути demo (admin) |

Шар API у frontend: `src/api/` (`httpClient`, `taskApi`, `authApi`).

## Структура

```
src/
  components/   # UI, board, backlog, analytics
  pages/        # Board, Backlog, Analytics
  hooks/        # useTasks, useAnalytics
  utils/        # priorityScore, analytics
  data/         # seed, users
  context/      # TaskProvider (state)
  types/        # TypeScript types
```

## priorityScore

Функція `src/utils/priorityScore.ts` обчислює score 0–100 на основі:

- **Дедлайн** — чим ближче (або прострочено), тим вищий внесок
- **Impact** — critical / high / medium / low
- **Effort** — XS–XL (менші задачі отримують невеликий буст)
- **Blocked** — штраф, якщо блокуючі задачі не виконані; буст, якщо задача розблоковує інші

Labels: `low` (0–25), `medium` (26–50), `high` (51–75), `critical` (76–100).

## Збереження даних

Усі задачі автоматично зберігаються в **localStorage** браузера (ключ `taskflow_tasks_v1`) при кожній зміні. Після перезавантаження сторінки стан відновлюється.

При першому відкритті завантажуються демо-задачі з `data/seed.ts`. Кнопка **«Скинути дані»** (лише для admin) повертає початковий набір.

## Авторизація

- **Реєстрація** — користувач сам створює обліковий запис (ім’я, email, пароль від 6 символів).
- **Вхід** — за email і паролем.
- Облікові записи зберігаються в `localStorage` (`taskflow_users_v1`).
- Сесія — `taskflow_session_v1`.
- **Перший** зареєстрований користувач отримує роль **admin**, наступні — **member**.

Без входу доступні лише `/login`. Паролі в localStorage — лише для прототипу, не для production.

## Деплой на GitHub Pages

Проєкт уже налаштований під адресу:

**`https://ВАШ_ЛОГІН.github.io/taskflow/`**

(якщо репозиторій називається інакше — змініть `VITE_BASE_PATH` у `.github/workflows/deploy-pages.yml` і `vite.config.ts`).

### Крок 1. Репозиторій на GitHub

```bash
cd taskflow
git init
git add .
git commit -m "TaskFlow: initial commit"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГІН/taskflow.git
git push -u origin main
```

### Крок 2. Увімкнути GitHub Pages

1. GitHub → репозиторій **taskflow** → **Settings** → **Pages**
2. **Build and deployment** → Source: **GitHub Actions**
3. Після push у гілку `main` запуститься workflow **Deploy GitHub Pages**

Статус: вкладка **Actions** → зелена галочка → у **Pages** з’явиться URL.

### Крок 3. Локальна перевірка перед деплоєм

```bash
npm run build
npm run preview
```

Відкрийте **`http://localhost:4173/taskflow/`** (з `/taskflow/` в кінці).

### Важливо

| Тема | Пояснення |
|------|-----------|
| **Backend** | На GitHub Pages працює лише **статичний frontend**. API (`server/`) не деплоїться — дані в **localStorage** браузера. |
| **Інша назва репо** | У workflow змініть `VITE_BASE_PATH: /назва-репо/` |
| **Сайт user.github.io** (без назви репо) | `VITE_BASE_PATH=/` і `pathSegmentsToKeep = 0` у `public/404.html` |
| **Маршрути** | `/backlog`, `/analytics` — через `404.html` + React Router `basename` |

### Ручний деплой (без Actions)

```bash
npm install -D gh-pages
```

У `package.json`:

```json
"homepage": "https://ВАШ_ЛОГІН.github.io/taskflow",
"scripts": {
  "deploy": "npm run build && gh-pages -d dist"
}
```

Потім: `npm run deploy` → Settings → Pages → Source: **Deploy from branch** → `gh-pages`.
