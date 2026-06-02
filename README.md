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
