export const minutesBetween = (start, end) => {
  const finish = end ? new Date(end) : new Date();
  return Math.max(0, Math.round((finish - new Date(start)) / 60000));
};

export const isSameDay = (dateLike, compareTo = new Date()) => {
  const date = new Date(dateLike);
  return (
    date.getFullYear() === compareTo.getFullYear() &&
    date.getMonth() === compareTo.getMonth() &&
    date.getDate() === compareTo.getDate()
  );
};

export const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (!hours) return `${remaining}m`;
  if (!remaining) return `${hours}h`;
  return `${hours}h ${remaining}m`;
};

export const formatTime = (dateLike) =>
  new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(dateLike));

export const formatDate = (dateLike) =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateLike));

export const getTodayStats = (sessions, activeSession) => {
  const todaySessions = sessions.filter((session) => isSameDay(session.start));
  const activeMinutes = activeSession && isSameDay(activeSession.start) ? minutesBetween(activeSession.start) : 0;
  const completeMinutes = todaySessions.reduce(
    (total, session) => total + minutesBetween(session.start, session.end),
    0,
  );
  const lastSleep = [...todaySessions].sort((a, b) => new Date(b.start) - new Date(a.start))[0];

  return {
    activeMinutes,
    lastSleep,
    naps: todaySessions.length + (activeSession && isSameDay(activeSession.start) ? 1 : 0),
    totalMinutes: completeMinutes + activeMinutes,
  };
};

export const getSevenDayAnalytics = (sessions) => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const daySessions = sessions.filter((session) => isSameDay(session.start, date));
    const totalMinutes = daySessions.reduce(
      (total, session) => total + minutesBetween(session.start, session.end),
      0,
    );

    return {
      date: date.toISOString(),
      day: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      naps: daySessions.length,
      totalHours: Number((totalMinutes / 60).toFixed(1)),
      totalMinutes,
    };
  });
};
