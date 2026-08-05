export type Mood = 'great' | 'good' | 'okay' | 'bad' | 'awful';

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  /** ISO datetime when reminder should fire; null = no reminder */
  dueAt: string | null;
  /** YYYY-MM-DD the todo belongs to */
  dateKey: string;
  notificationId: string | null;
  createdAt: string;
};

export type Memo = {
  id: string;
  content: string;
  dateKey: string;
  updatedAt: string;
};

export type DiaryEntry = {
  id: string;
  dateKey: string;
  mood: Mood | null;
  content: string;
  photoUri: string | null;
  updatedAt: string;
};

export const MOOD_OPTIONS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'great', label: '최고', emoji: '😄' },
  { value: 'good', label: '좋음', emoji: '🙂' },
  { value: 'okay', label: '보통', emoji: '😐' },
  { value: 'bad', label: '별로', emoji: '😕' },
  { value: 'awful', label: '힘듦', emoji: '😢' },
];
