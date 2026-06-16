/**
 * За замовчуванням — локальний адаптер (localStorage), UI не змінюється.
 * Щоб увімкнути справжній HTTP: VITE_USE_HTTP_API=true і запустити `npm run dev:api`.
 */
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL ?? '',
  useHttpApi: import.meta.env.VITE_USE_HTTP_API === 'true',
} as const;
