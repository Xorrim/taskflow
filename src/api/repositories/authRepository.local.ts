import {
  authenticate,
  getAllUsers,
  getUserById,
  registerUser,
  type RegisterInput,
} from '../../utils/userStorage';
import type { AuthRepository, AuthResponse } from '../types';

function toAuthResponse(userId: string): AuthResponse {
  const user = getUserById(userId);
  if (!user) throw new Error('Користувача не знайдено');
  return { user, token: user.id };
}

export const localAuthRepository: AuthRepository = {
  async login(email, password) {
    const user = authenticate(email, password);
    if (!user) throw new Error('Невірний email або пароль');
    return { user, token: user.id };
  },

  async register(input: RegisterInput) {
    const result = registerUser(input);
    if (!result.ok) throw new Error(result.error);
    return toAuthResponse(result.user.id);
  },

  async getUsers() {
    return getAllUsers();
  },

  async getUserById(id) {
    return getUserById(id);
  },
};
