import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { isToday, shiftDateKey, toDateKey } from '../utils/date';

type SelectedDateContextValue = {
  dateKey: string;
  goPrev: () => void;
  goNext: () => void;
  goToday: () => void;
  isSelectedToday: boolean;
};

const SelectedDateContext = createContext<SelectedDateContextValue | null>(null);

export function SelectedDateProvider({ children }: { children: ReactNode }) {
  const [dateKey, setDateKey] = useState(() => toDateKey());

  const value = useMemo<SelectedDateContextValue>(
    () => ({
      dateKey,
      goPrev: () => setDateKey((prev) => shiftDateKey(prev, -1)),
      goNext: () => setDateKey((prev) => shiftDateKey(prev, 1)),
      goToday: () => setDateKey(toDateKey()),
      isSelectedToday: isToday(dateKey),
    }),
    [dateKey],
  );

  return (
    <SelectedDateContext.Provider value={value}>{children}</SelectedDateContext.Provider>
  );
}

export function useSelectedDate(): SelectedDateContextValue {
  const ctx = useContext(SelectedDateContext);
  if (!ctx) {
    throw new Error('useSelectedDate must be used within SelectedDateProvider');
  }
  return ctx;
}
