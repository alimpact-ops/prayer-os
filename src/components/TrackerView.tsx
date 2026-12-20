import { FARDHU_KEYS } from '../core/cities';
import { formatDateKey } from '../core/time';
import type { PrayerKey, TrackerData } from '../types/prayer';

interface Props {
  tracker: TrackerData;
  onToggle: (dateKey: string, key: PrayerKey) => void;
}

export function TrackerView({ tracker, onToggle }: Props) {
  const todayKey = formatDateKey(new Date());
  const todayData = tracker[todayKey] || {};
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  let weekTotal = 0;
  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const k = formatDateKey(d);
    const count = FARDHU_KEYS.reduce((acc, f) => acc + (tracker[k]?.[f.key] ? 1 : 0), 0);
    weekTotal += count;
    return { label: dayNames[d.getDay()], count };
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Tracker</h2>
        <p className="text-xs opacity-70 mt-1">Catat shalat fardhu harian, biar makin konsisten a!</p>
      </div>

      <div className="space-y-2">
        {FARDHU_KEYS.map((p) => {
          const checked = !!todayData[p.key];
          return (
            <button
              key={p.key}
              onClick={() => onToggle(todayKey, p.key)}
              className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border text-sm transition-all cursor-pointer ${
                checked
                  ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]'
              }`}
            >
              <span>{p.label}</span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs ${
                  checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-white/30'
                }`}
              >
                {checked ? '✓' : ''}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider">Tren 7 Hari Terakhir</h3>
          <span className="text-xs font-mono font-bold text-peach-500 dark:text-peach-400">{weekTotal}/35</span>
        </div>
        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
          {days.map((day, i) => (
            <div key={i} className="flex flex-col items-center justify-end h-full gap-1.5">
              <div className="w-full flex-1 flex items-end">
                <div
                  className={`w-full rounded-t-lg transition-all ${
                    day.count === 5 ? 'bg-emerald-500' : 'bg-navy-900 dark:bg-peach-400'
                  }`}
                  style={{ height: `${Math.max(10, (day.count / 5) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] opacity-60">{day.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
