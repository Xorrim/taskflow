import { API_CONFIG } from './config';
import { localAuthRepository } from './repositories/authRepository.local';
import { httpAuthRepository } from './repositories/authRepository.http';
import { localTaskRepository } from './repositories/taskRepository.local';
import { httpTaskRepository } from './repositories/taskRepository.http';

export const taskApi = API_CONFIG.useHttpApi
  ? httpTaskRepository
  : localTaskRepository;

export const authApi = API_CONFIG.useHttpApi
  ? httpAuthRepository
  : localAuthRepository;

export { API_CONFIG } from './config';
export { httpClient, getApiToken, setApiToken } from './httpClient';
export { ApiError } from './types';
export type { TaskRepository, AuthRepository, AuthResponse } from './types';
