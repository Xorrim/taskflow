import type { Comment, Task, TaskInput, TaskStatus, User } from '../types/task';
import type { RegisterInput } from '../utils/userStorage';

export interface ApiErrorBody {
  message: string;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface TaskRepository {
  getAll(): Promise<Task[]>;
  create(input: TaskInput): Promise<Task>;
  update(id: string, input: Partial<TaskInput>): Promise<Task>;
  delete(id: string): Promise<void>;
  move(id: string, status: TaskStatus): Promise<Task>;
  addComment(taskId: string, authorId: string, text: string): Promise<Comment>;
  resetToSeed(): Promise<Task[]>;
}

export interface AuthRepository {
  login(email: string, password: string): Promise<AuthResponse>;
  register(input: RegisterInput): Promise<AuthResponse>;
  getUsers(): Promise<User[]>;
  getUserById(id: string | null): Promise<User | null>;
}

export type { RegisterInput };
