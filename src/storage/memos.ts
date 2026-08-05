import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Memo } from '../types';

const KEY = 'daylog:memos';

export async function loadMemos(): Promise<Memo[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Memo[];
  } catch {
    return [];
  }
}

export async function saveMemos(memos: Memo[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(memos));
}

export async function loadMemosForDate(dateKey: string): Promise<Memo[]> {
  const memos = await loadMemos();
  return memos
    .filter((m) => m.dateKey === dateKey)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
