import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Todo } from '../types';

const KEY = 'daylog:todos';

export async function loadTodos(): Promise<Todo[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Todo[];
  } catch {
    return [];
  }
}

export async function saveTodos(todos: Todo[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(todos));
}

export async function loadTodosForDate(dateKey: string): Promise<Todo[]> {
  const todos = await loadTodos();
  return todos
    .filter((t) => t.dateKey === dateKey)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
