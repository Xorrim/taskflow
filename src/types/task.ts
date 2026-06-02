export type TaskStatus = 'todo' | 'inprogress' | 'review' | 'done';

export type Impact = 'critical' | 'high' | 'medium' | 'low';

export type Effort = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type PriorityLabel = 'low' | 'medium' | 'high' | 'critical';

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  impact: Impact;
  effort: Effort;
  deadline: string | null;
  assigneeId: string | null;
  blockedBy: string[];
  blocks: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  role: UserRole;
}

export interface PriorityResult {
  score: number;
  label: PriorityLabel;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  impact: Impact;
  effort: Effort;
  deadline: string | null;
  assigneeId: string | null;
  blockedBy: string[];
  blocks: string[];
}
