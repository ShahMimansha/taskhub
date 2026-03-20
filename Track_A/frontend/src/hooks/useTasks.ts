'use client';

import { useState, useCallback, useRef } from 'react';
import { Task, TaskFilters, PaginationMeta } from '@/types';
import { fetchTasks } from '@/lib/tasks';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadTasks = useCallback(async (filters: TaskFilters = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const data = await fetchTasks(filters);
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load tasks';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTaskInList = useCallback((updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  }, []);

  const removeTaskFromList = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addTaskToList = useCallback((task: Task) => {
    setTasks((prev) => [task, ...prev]);
  }, []);

 return {
    tasks,
    pagination,
    loading,
    error,
    loadTasks,
    updateTaskInList,
    removeTaskFromList,
    addTaskToList,
    setPagination,
  };
}
