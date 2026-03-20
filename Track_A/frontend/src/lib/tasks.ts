import { api } from './api';
import { Task, TasksResponse, TaskFilters, CreateTaskData, UpdateTaskData } from '@/types';

export async function fetchTasks(filters: TaskFilters = {}): Promise<TasksResponse> {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.search) params.set('search', filters.search);

  const { data } = await api.get<TasksResponse>(`/tasks?${params.toString()}`);
  return data;
}

export async function fetchTask(id: string): Promise<Task> {
  const { data } = await api.get<Task>(`/tasks/${id}`);
  return data;
}

export async function createTask(payload: CreateTaskData): Promise<Task> {
  const { data } = await api.post<Task>('/tasks', payload);
  return data;
}

export async function updateTask(id: string, payload: UpdateTaskData): Promise<Task> {
  const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function toggleTask(id: string): Promise<Task> {
  const { data } = await api.post<Task>(`/tasks/${id}/toggle`);
  return data;
}
