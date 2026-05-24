import { BarChart3, Baby, Clock3, History, Moon, Play, Square, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEffect, useMemo, useState } from 'react';
import { useSleep } from './context/SleepContext.jsx';
import {
  formatDate,
  formatDuration,
  formatTime,
  getSevenDayAnalytics,
  getTodayStats,
  minutesBetween,
} from './utils/sleepStats.js';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Moon },
  { id: 'analytics', label: '7 days', icon: BarChart3 },
  { id: 'history', label: 'History', icon: History },
];

function App() {
  const [view, setView] = useState('dashboard');
  const [now, setNow] = useState(() => Date.now());
  const sleep = useSleep();

  useEffect(() => {
    if (!sleep.activeSession) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [sleep.activeSession]);

  const todayStats = useMemo(
    () => getTodayStats(sleep.sessions, sleep.activeSession),
    [sleep.sessions, sleep.activeSession, now],
  );
  const analytics = useMemo(() => getSevenDayAnalytics(sleep.sessions), [sleep.sessions]);

  return (
    <main className="min-h-screen bg-mist text-ink">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 py-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-ink text-white shadow-soft">
              <Baby size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-normal sm:text-3xl">babySleepTracker</h1>
              <p className="text-sm text-slate-600">Daily sleep, nap timer, and weekly rhythm.</p>
            </div>
          </div>
          <nav className="grid grid-cols-3 gap-2 rounded-lg bg-white p-1 shadow-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  className={`flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
                    active ? 'bg-ink text-white' : 'text-slate-600 hover:bg-skyglass'
                  }`}
                  onClick={() => setView(item.id)}
                  type="button"
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {view === 'dashboard' && <Dashboard sleep={sleep} stats={todayStats} />}
        {view === 'analytics' && <Analytics data={analytics} />}
        {view === 'history' && <SleepHistory sessions={sleep.sessions} onDelete={sleep.deleteSession} />}
      </section>
    </main>
  );
}

function Dashboard({ sleep, stats }) {
  const activeSeconds = sleep.activeSession
    ? Math.max(0, Math.floor((Date.now() - new Date(sleep.activeSession.start)) / 1000))
    : 0;

  return (
    <div className="grid flex-1 gap-5 py-5 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-lg bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-coral">Today</p>
            <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{formatDuration(stats.totalMinutes)}</h2>
            <p className="mt-2 text-slate-600">Total sleep recorded today</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-64">
            <StatCard label="Total naps" value={stats.naps} />
            <StatCard label="Last sleep" value={stats.lastSleep ? formatTime(stats.lastSleep.start) : 'None'} />
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-slate-200 bg-skyglass/55 p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-600">Sleep timer</p>
              <p className="mt-1 text-3xl font-bold">
                {sleep.activeSession ? formatTimerDuration(activeSeconds) : 'Ready'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {sleep.activeSession
                  ? `Started at ${formatTime(sleep.activeSession.start)}`
                  : 'Start when baby falls asleep.'}
              </p>
            </div>
            <button
              className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-base font-bold text-white shadow-soft transition ${
                sleep.activeSession ? 'bg-coral hover:bg-red-500' : 'bg-mint hover:bg-emerald-500'
              }`}
              onClick={sleep.activeSession ? sleep.stopSleep : sleep.startSleep}
              type="button"
            >
              {sleep.activeSession ? <Square size={19} /> : <Play size={19} />}
              {sleep.activeSession ? 'Stop sleep' : 'Start sleep'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Recent sleep history</h2>
          <Clock3 className="text-coral" size={22} />
        </div>
        <SleepHistory sessions={sleep.sessions.slice(0, 5)} compact onDelete={sleep.deleteSession} />
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}

function Analytics({ data }) {
  const total = data.reduce((sum, day) => sum + day.totalMinutes, 0);
  const average = Math.round(total / data.length);

  return (
    <section className="grid flex-1 gap-5 py-5">
      <div className="rounded-lg bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-coral">Analytics</p>
            <h2 className="text-2xl font-bold sm:text-3xl">7-day sleep graph</h2>
          </div>
          <p className="text-sm text-slate-600">Average: {formatDuration(average)} per day</p>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#dbe5ea" />
              <XAxis dataKey="day" stroke="#64748b" />
              <YAxis stroke="#64748b" unit="h" />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #dbe5ea' }}
                formatter={(value, name) => [name === 'totalHours' ? `${value}h` : value, 'Sleep']}
                labelFormatter={(_, payload) => {
                  const item = payload?.[0]?.payload;
                  return item ? formatDate(item.date) : '';
                }}
              />
              <Bar dataKey="totalHours" fill="#45b99a" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.slice(-4).map((day) => (
          <StatCard
            key={day.date}
            label={`${formatDate(day.date)} - ${day.naps} naps`}
            value={formatDuration(day.totalMinutes)}
          />
        ))}
      </div>
    </section>
  );
}

function SleepHistory({ sessions, onDelete, compact = false }) {
  if (!sessions.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-600">
        No sleep sessions yet.
      </div>
    );
  }

  return (
    <section className={compact ? '' : 'py-5'}>
      {!compact && <h2 className="mb-4 text-2xl font-bold">Sleep history</h2>}
      <div className="grid gap-3">
        {sessions.map((session) => (
          <article
            className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            key={session.id}
          >
            <div>
              <p className="font-bold">{formatDate(session.start)}</p>
              <p className="text-sm text-slate-600">
                {formatTime(session.start)} - {formatTime(session.end)}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="rounded-md bg-skyglass px-3 py-2 text-sm font-bold">
                {formatDuration(minutesBetween(session.start, session.end))}
              </span>
              <button
                aria-label="Delete sleep session"
                className="grid h-10 w-10 place-items-center rounded-md text-slate-500 transition hover:bg-red-50 hover:text-coral"
                onClick={() => onDelete(session.id)}
                type="button"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatTimerDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value) => String(value).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${minutes}:${pad(seconds)}`;
}

export default App;
