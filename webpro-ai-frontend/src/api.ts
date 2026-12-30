const BASE: string = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  dueDate?: string;
  createdAt: string;
}

export interface NewTask {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
}

export interface ParsedTask {
  title: string;
  description?: string;
  dueDate?: string;
  priority: Priority;
}

interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  token?: string;
}

function extractErrorMessage(data: unknown, status: number): string {
  const payload =
    typeof data === 'object' && data !== null && 'message' in data
      ? (data as { message: unknown }).message
      : undefined;

  const raw =
    typeof payload === 'object' && payload !== null && !Array.isArray(payload) && 'message' in payload
      ? (payload as { message: unknown }).message
      : payload;

  if (Array.isArray(raw)) {
    return raw.join(', ');
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw;
  }
  return `Error ${status}`;
}

async function request<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(extractErrorMessage(data, res.status));
  }
  return data as T;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
  };
}

export const login = (email: string, password: string) =>
  request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } });

export const register = (email: string, password: string) =>
  request<AuthResponse>('/auth/register', { method: 'POST', body: { email, password } });

export const getTasks = (token: string) => request<Task[]>('/tasks', { token });

export const createTask = (token: string, task: NewTask) =>
  request<Task>('/tasks', { method: 'POST', body: task, token });

export const parseTask = (token: string, text: string) =>
  request<ParsedTask>('/ai/parse-task', {
    method: 'POST',
    body: { text },
    token,
  });
