import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const SleepContext = createContext(null);
const STORAGE_KEY = 'babySleepTracker:sessions';
const ACTIVE_KEY = 'babySleepTracker:activeSession';

const seedSessions = () => {
  const today = new Date();
  return [0, 1, 2, 3, 4, 5, 6].flatMap((dayOffset) => {
    const base = new Date(today);
    base.setDate(today.getDate() - dayOffset);
    base.setHours(10, 15, 0, 0);

    const morningStart = new Date(base);
    const morningEnd = new Date(base);
    morningEnd.setMinutes(morningEnd.getMinutes() + 55 + (dayOffset % 3) * 10);

    const afternoonStart = new Date(base);
    afternoonStart.setHours(14, 0, 0, 0);
    const afternoonEnd = new Date(afternoonStart);
    afternoonEnd.setMinutes(afternoonEnd.getMinutes() + 75 + (dayOffset % 2) * 15);

    const nightStart = new Date(base);
    nightStart.setHours(20, 35, 0, 0);
    const nightEnd = new Date(nightStart);
    nightEnd.setHours(nightEnd.getHours() + 2 + (dayOffset % 2));

    return [
      makeSession(morningStart, morningEnd),
      makeSession(afternoonStart, afternoonEnd),
      makeSession(nightStart, nightEnd),
    ];
  });
};

const makeSession = (start, end) => ({
  id: crypto.randomUUID(),
  start: start.toISOString(),
  end: end.toISOString(),
});

const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export function SleepProvider({ children }) {
  const [sessions, setSessions] = useState(() => readJson(STORAGE_KEY, seedSessions()));
  const [activeSession, setActiveSession] = useState(() => readJson(ACTIVE_KEY, null));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (activeSession) {
      localStorage.setItem(ACTIVE_KEY, JSON.stringify(activeSession));
    } else {
      localStorage.removeItem(ACTIVE_KEY);
    }
  }, [activeSession]);

  const value = useMemo(() => {
    const startSleep = () => {
      if (activeSession) return;
      setActiveSession({ id: crypto.randomUUID(), start: new Date().toISOString() });
    };

    const stopSleep = () => {
      if (!activeSession) return;
      setSessions((current) => [
        { ...activeSession, end: new Date().toISOString() },
        ...current,
      ]);
      setActiveSession(null);
    };

    const deleteSession = (id) => {
      setSessions((current) => current.filter((session) => session.id !== id));
    };

    return {
      activeSession,
      deleteSession,
      sessions,
      startSleep,
      stopSleep,
    };
  }, [activeSession, sessions]);

  return <SleepContext.Provider value={value}>{children}</SleepContext.Provider>;
}

export function useSleep() {
  const context = useContext(SleepContext);
  if (!context) {
    throw new Error('useSleep must be used inside SleepProvider');
  }
  return context;
}
