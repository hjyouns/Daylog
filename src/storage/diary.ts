import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DiaryEntry } from '../types';

const KEY = 'daylog:diary';

export async function loadDiaries(): Promise<DiaryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DiaryEntry[];
  } catch {
    return [];
  }
}

export async function saveDiaries(entries: DiaryEntry[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(entries));
}

export async function loadDiaryForDate(dateKey: string): Promise<DiaryEntry | null> {
  const entries = await loadDiaries();
  return entries.find((e) => e.dateKey === dateKey) ?? null;
}

export async function upsertDiary(entry: DiaryEntry): Promise<void> {
  const entries = await loadDiaries();
  const index = entries.findIndex((e) => e.dateKey === entry.dateKey);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.push(entry);
  }
  await saveDiaries(entries);
}
