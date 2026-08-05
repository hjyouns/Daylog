export function toDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return toDateKey(date);
}

export function isToday(dateKey: string): boolean {
  return dateKey === toDateKey();
}

export function formatKoreanDate(date: Date | string = new Date()): string {
  const value = typeof date === 'string' ? parseDateKey(date) : date;
  return value.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function combineDateAndTime(dateKey: string, time: Date): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const result = new Date(y, m - 1, d, time.getHours(), time.getMinutes(), 0, 0);
  return result;
}
