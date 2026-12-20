import { useEffect, useState } from 'react';
import {
  Bell, BellOff, CheckCircle2, ChevronLeft, ChevronRight,
  Clock, Compass, MapPin, Moon, RefreshCw, Settings, Share2, Sun, Sunrise, Sunset, CloudSun,
} from 'lucide-react';
import { getRegionLandscapeUrl } from './core/landscapes';
import { fetchScheduleForDate, fetchWeatherForCoords, reverseGeocodeCity, searchCitiesApi } from './core/api';
import { playReminderSound, stopAdzan } from './core/audio';
import { ALL_PRAYERS, CORE_PRAYERS, DEFAULT_CITY } from './core/cities';
import { APP_NAME, getGreetingByPhase, getPreAlertCopy, getShareMessage, PRAYER_ALERT_COPY } from './core/copy';
import { formatDateKey, getHijriString, hhmmToMin, isSameDay, minToHHMM, startOfDay } from './core/time';
import { CityModal } from './components/CityModal';
import { QiblaCompass } from './components/QiblaCompass';
import { RadialDial } from './components/RadialDial';
import { PrayerLockScreen } from './components/PrayerLockScreen';
import { TrackerView } from './components/TrackerView';
import type { AppSettings, PrayerKey, PrayerSchedule, TabName, TrackerData, WeatherInfo } from './types/prayer';

const SETTINGS_KEY = 'shalat_sih_settings_v1';
const TRACKER_KEY = 'shalat_sih_tracker_v1';

const DEFAULT_SETTINGS: AppSettings = {
  city: DEFAULT_CITY,
  themeMode: 'auto',
  showExtras: false,
  soundEnabled: true,
  soundType: 'adzan',
  autoLocation: true,
  offsetMinutes: 0,
  preAlertMinutes: 5,
  reminders: { imsak: false, subuh: true, terbit: false, dhuha: false, dzuhur: true, ashar: true, maghrib: true, isya: true },
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadTracker(): TrackerData {
  try {
    return JSON.parse(localStorage.getItem(TRACKER_KEY) || '{}');
  } catch {
    return {};
  }
}

function getPrayerIcon(key: PrayerKey, isNext: boolean) {
  const cls = `w-4 h-4 ${isNext ? 'text-peach-500 dark:text-peach-400' : 'text-navy-900/70 dark:text-peach-400/80'}`;
  if (key === 'subuh' || key === 'imsak' || key === 'terbit') return <Sunrise className={cls} />;
  if (key === 'dhuha' || key === 'dzuhur') return <Sun className={cls} />;
  if (key === 'ashar') return <CloudSun className={cls} />;
  if (key === 'maghrib') return <Sunset className={cls} />;
  return <Moon className={cls} />;
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [tracker, setTracker] = useState<TrackerData>(loadTracker);
  const [tab, setTab] = useState<TabName>('jadwal');
  const [viewDate, setViewDate] = useState<Date>(() => startOfDay(new Date()));
  const [now, setNow] = useState<Date>(() => new Date());
  const [schedule, setSchedule] = useState<PrayerSchedule | null>(null);
  const [source, setSource] = useState('Memuat jadwal...');
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [lockPreview, setLockPreview] = useState(false);
  const [lockDismissedKey, setLockDismissedKey] = useState('');
  const [wakeTick, setWakeTick] = useState(0);

  // Re-evaluasi jendela 5 menit saat layar HP bangun / aplikasi kembali aktif
  useEffect(() => {
    const syncOnWake = () => {
      if (document.visibilityState === 'visible') {
        setWakeTick((t) => t + 1);
      }
    };
    document.addEventListener('visibilitychange', syncOnWake);
    window.addEventListener('focus', syncOnWake);
    window.addEventListener('pageshow', syncOnWake);
    return () => {
      document.removeEventListener('visibilitychange', syncOnWake);
      window.removeEventListener('focus', syncOnWake);
      window.removeEventListener('pageshow', syncOnWake);
    };
  }, []);
  const [shareLabel, setShareLabel] = useState('Bagikan ke Grup WA');

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(tracker));
  }, [tracker]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hour = now.getHours();
  const min = now.getMinutes();
  const nowMin = hour * 60 + min;
  const isDark =
    settings.themeMode === 'dark'
      ? true
      : settings.themeMode === 'light'
      ? false
      : hour >= 18 || hour < 5 || (hour === 5 && min < 30);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const loadSchedule = async (force = false) => {
    setLoading(true);
    const res = await fetchScheduleForDate(settings.city, viewDate, force);
    setSchedule(res.schedule);
    setSource(res.source);
    setLoading(false);
  };

  useEffect(() => {
    loadSchedule(false);
  }, [settings.city.id, viewDate.getTime()]);

  // Auto-detect GPS saat app dibuka (kalau diizinkan)
  useEffect(() => {
    if (!settings.autoLocation || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const cityName = await reverseGeocodeCity(latitude, longitude);
        if (!cityName) return;
        try {
          const matches = await searchCitiesApi(cityName);
          if (matches.length > 0) {
            const best = matches[0];
            if (best.id !== settings.city.id) {
              setSettings((s) => ({
                ...s,
                city: { ...best, lat: latitude, lon: longitude },
              }));
            }
          }
        } catch {
          // Abaikan jika API cari kota gagal
        }
      },
      () => {
        // Jika izin GPS ditolak, tetap pakai kota terakhir
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 10 * 60 * 1000 }
    );
  }, [settings.autoLocation]);

  useEffect(() => {
    const lat = settings.city.lat ?? -6.5971;
    const lon = settings.city.lon ?? 106.806;
    fetchWeatherForCoords(lat, lon).then((w) => w && setWeather(w));
  }, [settings.city.id]);

  const isToday = isSameDay(viewDate, now);
  const nowSec = hour * 3600 + min * 60 + now.getSeconds();
  const items = settings.showExtras ? ALL_PRAYERS : CORE_PRAYERS;

  const adjustedMap = ALL_PRAYERS.reduce((acc, p) => {
    const base = schedule ? hhmmToMin(schedule[p.key]) : NaN;
    const adj = Number.isFinite(base) ? base + settings.offsetMinutes : NaN;
    acc[p.key] = { min: adj, str: Number.isFinite(adj) ? minToHHMM(adj) : '--:--' };
    return acc;
  }, {} as Record<PrayerKey, { min: number; str: string }>);

  let nextKey: PrayerKey | null = null;
  let nextLabel = isToday ? 'Hari selesai' : 'Pratinjau Jadwal';
  let countdown = isToday ? 'Selesai' : formatDateKey(viewDate);

  if (isToday && schedule) {
    for (const p of items) {
      const m = adjustedMap[p.key].min;
      if (Number.isFinite(m) && m * 60 > nowSec) {
        nextKey = p.key;
        nextLabel = `Menuju ${p.label}`;
        const diff = m * 60 - nowSec;
        countdown = `${String(Math.floor(diff / 3600)).padStart(2, '0')}:${String(Math.floor((diff % 3600) / 60)).padStart(2, '0')}:${String(diff % 60).padStart(2, '0')}`;
        break;
      }
    }
  }

  const preAlertDiffSec =
    isToday && nextKey && Number.isFinite(adjustedMap[nextKey].min)
      ? adjustedMap[nextKey].min * 60 - nowSec
      : Infinity;
  const isPreAlert =
    settings.preAlertMinutes > 0 &&
    nextKey !== null &&
    preAlertDiffSec > 0 &&
    preAlertDiffSec <= settings.preAlertMinutes * 60;
  const preAlertMinsLeft = Math.max(1, Math.ceil(preAlertDiffSec / 60));

  useEffect(() => {
    if (!isPreAlert || !nextKey || !settings.reminders[nextKey]) return;
    if (preAlertDiffSec === settings.preAlertMinutes * 60) {
      if (settings.soundEnabled) playReminderSound(settings.soundType);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`${preAlertMinsLeft} menit menuju ${nextKey.toUpperCase()}`, {
          body: getPreAlertCopy(nextKey, preAlertMinsLeft),
        });
      }
    }
  }, [preAlertDiffSec, isPreAlert, nextKey]);

  useEffect(() => {
    if (!isToday || !nextKey || !settings.reminders[nextKey]) return;
    const nowHHMM = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    if (adjustedMap[nextKey].str === nowHHMM && now.getSeconds() === 0) {
      if (settings.soundEnabled) playReminderSound(settings.soundType);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Waktu ${nextKey.toUpperCase()} tiba!`, {
          body: PRAYER_ALERT_COPY[nextKey],
        });
      }
    }
  }, [hour, min, now.getSeconds()]);

  const mSubuh = adjustedMap.subuh.min;
  const mIsya = adjustedMap.isya.min;
  const progress =
    isToday && Number.isFinite(mSubuh) && Number.isFinite(mIsya)
      ? Math.max(0.03, Math.min(1, (nowMin - mSubuh) / Math.max(1, mIsya - mSubuh)))
      : 0;

  const isOvercast = weather && (weather.type === 'rain' || weather.type === 'storm' || weather.type === 'cloudy');
  const skyClass =
    settings.themeMode === 'auto' && nowMin >= 270 && nowMin < 360
      ? 'sky-dawn text-white'
      : settings.themeMode === 'auto' && nowMin >= 1035 && nowMin < 1105
      ? 'sky-dusk text-white'
      : isDark
      ? `${isOvercast ? 'sky-overcast-night' : 'sky-night'} text-white`
      : `${isOvercast ? 'sky-overcast-day' : 'sky-day'} text-navy-900`;

  const handleToggleTracker = (dateKey: string, key: PrayerKey) => {
    setTracker((prev) => ({
      ...prev,
      [dateKey]: { ...prev[dateKey], [key]: !prev[dateKey]?.[key] },
    }));
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: APP_NAME, text: getShareMessage(), url });
        return;
      } catch {
        // fallback clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${getShareMessage()} ${url}`);
      setShareLabel('Link Disalin!');
      setTimeout(() => setShareLabel('Bagikan ke Grup WA'), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-navy-950 text-navy-900 dark:text-white transition-colors">
      <div className="max-w-5xl mx-auto min-h-screen md:py-8 md:px-6 flex flex-col md:flex-row md:gap-6">
        {/* PANEL KIRI: HERO LANGIT & RADIAL DIAL */}
        <aside className={`relative overflow-hidden md:w-[400px] md:rounded-3xl p-6 pb-8 md:shadow-2xl shrink-0 transition-colors ${skyClass}`}>
          {weather && (weather.type === 'rain' || weather.type === 'storm') && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {Array.from({ length: 16 }).map((_, i) => (
                <span
                  key={i}
                  className="rain-drop"
                  style={{ left: `${(i * 100) / 16}%`, animationDelay: `${(i * 0.14) % 1.1}s` }}
                />
              ))}
            </div>
          )}

                    {/* Background Landscape Daerah (Blurred) */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <img
              src={getRegionLandscapeUrl(settings.city.name)}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover scale-110 blur-[4px] opacity-80 dark:opacity-70 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/60 to-white/85 dark:from-navy-950/75 dark:via-navy-950/60 dark:to-navy-950/85" />
          </div>

<div className="relative z-10 text-center mb-3 pt-1">
            <div>
              <h1 className="font-display text-[32px] font-bold tracking-wide leading-none text-center">{APP_NAME}</h1>
              <p className="text-center text-xs font-medium opacity-80 mt-2">{getGreetingByPhase(hour, min)}</p>
              </div>

            <button
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  themeMode: s.themeMode === 'auto' ? 'light' : s.themeMode === 'light' ? 'dark' : 'auto',
                }))
              }
              title={`Tema: ${settings.themeMode}`}
              className="absolute left-0 top-0 p-2 rounded-full bg-white/60 dark:bg-white/10 cursor-pointer"
            >
              {isDark ? <Moon className="w-4 h-4 text-peach-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>
            <button
              onClick={() => loadSchedule(true)}
              title="Perbarui Jadwal"
              className="absolute right-0 top-0 p-2 rounded-full bg-white/60 dark:bg-white/10 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="relative z-10 mt-6">
            <RadialDial
              progress={progress}
              liveTime={`${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`}
              nextLabel={nextLabel}
              countdown={countdown}
              subuhTime={adjustedMap.subuh.str}
              maghribTime={adjustedMap.maghrib.str}
              isDark={isDark}
            />
          {/* Pill Lokasi & Suhu sejajar 2 kolom di bawah jam */}
          <div className="relative z-10 flex items-center justify-center gap-2 mt-3 mb-1">
            <button
              onClick={() => setCityOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white/60 dark:bg-white/10 backdrop-blur-sm cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-peach-500 dark:text-peach-400" />
              {settings.city.name}
            </button>
            {weather && weather.temp !== null && (
              <span className="inline-flex items-center text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white/60 dark:bg-white/10 backdrop-blur-sm">
                {weather.temp}°C • {weather.label}
              </span>
            )}
          </div>

          </div>

          {/* NAVIGASI TAB DESKTOP */}
          <div className="hidden md:grid grid-cols-4 gap-1.5 mt-8 bg-white/50 dark:bg-white/10 p-1.5 rounded-2xl">
            {(
              [
                ['jadwal', 'Jadwal', Clock],
                ['kiblat', 'Kiblat', Compass],
                ['tracker', 'Tracker', CheckCircle2],
                ['pengaturan', 'Setelan', Settings],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center py-2 rounded-xl text-[11px] font-semibold cursor-pointer transition-colors ${
                  tab === id ? 'bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950' : 'opacity-75 hover:opacity-100'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                {label}
              </button>
            ))}
          </div>
        </aside>

        {/* PANEL KANAN: KONTEN UTAMA */}
        <main className="relative z-20 -mt-5 md:mt-0 flex-1 bg-white dark:bg-navy-900 rounded-t-[28px] md:rounded-3xl md:shadow-xl p-6 pb-24 md:pb-6 flex flex-col">
          {tab === 'jadwal' && (
            <div className="space-y-4">
              {isPreAlert && nextKey && (
                <div className="rounded-2xl border-2 border-peach-500 bg-peach-400/15 dark:bg-peach-400/10 px-4 py-3 flex items-center justify-between gap-3 animate-pulse">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-peach-500 dark:text-peach-400">
                      Siap-siap {nextKey}
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {getPreAlertCopy(nextKey, preAlertMinsLeft)}
                    </div>
                  </div>
                  <div className="font-mono font-extrabold text-lg text-navy-900 dark:text-peach-400 shrink-0">
                    {countdown.slice(3)}
                  </div>
                </div>
              )}
              <div className="text-center">
                <button
                  onClick={() => setViewDate(startOfDay(new Date()))}
                  className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest border border-navy-900/40 dark:border-white/40 rounded-sm cursor-pointer mb-2"
                >
                  {isToday ? 'HARI INI' : 'KEMBALI KE HARI INI'}
                </button>
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1))}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <div className="text-sm font-bold">
                      {viewDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                    <div className="text-xs text-peach-500 dark:text-peach-400 font-medium">{getHijriString(viewDate)}</div>
                  </div>
                  <button
                    onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.map((p) => {
                  const data = adjustedMap[p.key];
                  const isNext = isToday && p.key === nextKey;
                  const isPast = isToday && Number.isFinite(data.min) && data.min * 60 <= nowSec;
                  const reminded = !!settings.reminders[p.key];
                  return (
                    <div
                      key={p.key}
                      className={`flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all ${
                        isNext
                          ? 'border-2 border-navy-900 dark:border-white bg-navy-900/[0.03] dark:bg-white/[0.08] shadow-md'
                          : isPast
                          ? 'border border-navy-900/25 dark:border-white/25 bg-slate-50/50 dark:bg-white/[0.02] opacity-60'
                          : 'border border-navy-900/70 dark:border-white/70 bg-white dark:bg-white/[0.03] hover:border-navy-900 dark:hover:border-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isNext
                              ? 'bg-navy-900/10 dark:bg-white/15'
                              : 'bg-slate-100 dark:bg-white/[0.07]'
                          }`}
                        >
                          {getPrayerIcon(p.key, isNext)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm ${isNext ? 'font-extrabold' : 'font-semibold'}`}>
                              {p.label}
                            </span>
                            {isNext && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-navy-900 dark:bg-white text-white dark:text-navy-950">
                                Berikutnya
                              </span>
                            )}
                          </div>
                          <div className={`text-xs font-mono mt-0.5 ${isNext ? 'text-peach-500 dark:text-peach-400 font-bold' : 'opacity-70'}`}>
                            {data.str} {isNext ? `• -${countdown}` : ''}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setSettings((s) => ({
                            ...s,
                            reminders: { ...s.reminders, [p.key]: !s.reminders[p.key] },
                          }))
                        }
                        title={reminded ? `Matikan pengingat ${p.label}` : `Aktifkan pengingat ${p.label}`}
                        className={`p-2.5 rounded-xl cursor-pointer transition-colors ${
                          reminded
                            ? 'bg-navy-900/5 dark:bg-white/15 text-navy-900 dark:text-peach-400'
                            : 'opacity-35 hover:opacity-70'
                        }`}
                      >
                        {reminded ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="text-[10px] opacity-55 flex justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                <span>{source}</span>
                <span>Tema: {settings.themeMode}</span>
              </div>
            </div>
          )}

          {tab === 'kiblat' && (
            <QiblaCompass
              cityLabel={settings.city.name}
              initialLat={settings.city.lat ?? -6.5971}
              initialLon={settings.city.lon ?? 106.806}
            />
          )}

          {tab === 'tracker' && <TrackerView tracker={tracker} onToggle={handleToggleTracker} />}

          {tab === 'pengaturan' && (
            <div className="space-y-4 text-xs">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Pengaturan</h2>
                <p className="opacity-70 mt-1">Sesuaikan biar makin enakeun dipakainya</p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold">Auto-Update Lokasi (GPS)</span>
                  <input
                    type="checkbox"
                    checked={settings.autoLocation}
                    onChange={(e) => setSettings((s) => ({ ...s, autoLocation: e.target.checked }))}
                    className="w-4 h-4 accent-navy-900 dark:accent-peach-400"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold">Tampilkan Imsak & Dhuha</span>
                  <input
                    type="checkbox"
                    checked={settings.showExtras}
                    onChange={(e) => setSettings((s) => ({ ...s, showExtras: e.target.checked }))}
                    className="w-4 h-4 accent-navy-900 dark:accent-peach-400"
                  />
                </label>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Pengingat Sebelum Waktu</span>
                  <div className="flex items-center gap-1">
                    {[0, 5, 10, 15].map((m) => (
                      <button
                        key={m}
                        onClick={() => setSettings((s) => ({ ...s, preAlertMinutes: m }))}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          settings.preAlertMinutes === m
                            ? 'bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950'
                            : 'bg-slate-100 dark:bg-white/10'
                        }`}
                      >
                        {m === 0 ? 'Mati' : `${m}m`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Koreksi Offset Menit</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSettings((s) => ({ ...s, offsetMinutes: Math.max(-30, s.offsetMinutes - 1) }))}
                      className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono font-bold">{settings.offsetMinutes}m</span>
                    <button
                      onClick={() => setSettings((s) => ({ ...s, offsetMinutes: Math.min(30, s.offsetMinutes + 1) }))}
                      className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/10 font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Jenis Suara Adzan</span>
                  <div className="flex items-center gap-1">
                    {(['adzan', 'chime'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setSettings((s) => ({ ...s, soundType: st }))}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                          settings.soundType === st
                            ? 'bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950'
                            : 'bg-slate-100 dark:bg-white/10'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => playReminderSound(settings.soundType)}
                    className="py-2.5 rounded-xl bg-slate-100 dark:bg-white/10 font-semibold cursor-pointer"
                  >
                    Tes {settings.soundType === 'adzan' ? 'Adzan' : 'Chime'}
                  </button>
                  <button
                    onClick={stopAdzan}
                    className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 font-semibold cursor-pointer"
                  >
                    Stop Suara
                  </button>
                </div>
                              <button
                onClick={() => setLockPreview(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950 font-semibold text-xs cursor-pointer"
              >
                Pratinjau Mode Lock Screen (5 Menit)
              </button>
<button
                  onClick={handleShare}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> {shareLabel}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* BOTTOM NAV MOBILE */}
      <nav className="sticky bottom-0 z-30 mt-auto bg-white/95 dark:bg-navy-950/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 px-2 py-2 grid grid-cols-4 gap-1">
        {(
          [
            ['jadwal', 'Jadwal', Clock],
            ['kiblat', 'Kiblat', Compass],
            ['tracker', 'Tracker', CheckCircle2],
            ['pengaturan', 'Setelan', Settings],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-col items-center py-1 rounded-xl text-[10px] font-semibold cursor-pointer ${
              tab === id ? 'text-navy-900 dark:text-peach-400' : 'text-slate-400'
            }`}
          >
            <Icon className="w-5 h-5 mb-0.5" />
            {label}
          </button>
        ))}
      </nav>

      <CityModal
        open={cityOpen}
        selectedCityId={settings.city.id}
        onSelect={(city) => setSettings((s) => ({ ...s, city }))}
        onClose={() => setCityOpen(false)}
      />
      {/* Mode Lock Screen Dinamis (Otomatis 5 menit sebelum waktu shalat / Pratinjau) */}
      {/* Mode Lock Screen Dinamis (Otomatis 5 menit sebelum waktu shalat / Pratinjau) */}
      {(() => {
        void wakeTick;
        const lockTodayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const lockClock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const lockDiffSec = (() => {
          if (!countdown || !countdown.includes(':')) return 9999;
          const parts = countdown.split(':').map(Number);
          return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
        })();
        const shouldShow =
          lockPreview ||
          (isToday &&
            nextKey &&
            lockDiffSec > 0 &&
            lockDiffSec <= 300 &&
            lockDismissedKey !== `${lockTodayKey}_${nextKey}`);

        if (!shouldShow) return null;
        return (
          <PrayerLockScreen
            appName={APP_NAME}
            cityName={settings.city.name}
            weather={weather}
            prayerLabel={nextKey ? nextLabel : 'Subuh'}
            prayerTime={nextKey ? (schedule?.[nextKey] || '--:--') : (schedule?.subuh || '04:12')}
            countdownStr={countdown && countdown.includes(':') ? countdown : '04:59'}
            liveClock={lockClock}
            progress={progress}
            isDark={isDark}
            onDismiss={() => {
              setLockPreview(false);
              if (nextKey) setLockDismissedKey(`${lockTodayKey}_${nextKey}`);
            }}
          />
        );
      })()}
    </div>
  );
}

export default App;
