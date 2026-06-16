import type { User } from '../../types/task';
import type { RegisterInput } from '../../utils/userStorage';
import { httpClient } from '../httpClient';
import type { AuthRepository, AuthResponse } from '../types';

export const httpAuthRepository: AuthRepository = {
  login: (email, password) =>
    httpClient<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),

  register: (input: RegisterInput) =>
    httpClient<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: input,
      auth: false,
    }),

  getUsers: () => httpClient<User[]>('/api/users'),

  getUserById: (id) => {
    if (!id) return Promise.resolve(null);
    return httpClient<User>(`/api/users/${id}`).catch(() => null);
  },
};
