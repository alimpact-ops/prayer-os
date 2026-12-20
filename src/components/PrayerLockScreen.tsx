import { MapPin, X } from 'lucide-react';
import { getRegionLandscapeUrl } from '../core/landscapes';
import { RadialDial } from './RadialDial';

interface PrayerLockScreenProps {
  appName: string;
  cityName: string;
  weather: { temp: number | null; label: string } | null;
  prayerLabel: string;
  prayerTime: string;
  countdownStr: string;
  liveClock: string;
  progress: number;
  isDark: boolean;
  onDismiss: () => void;
}

export function PrayerLockScreen({
  appName,
  cityName,
  weather,
  prayerLabel,
  prayerTime,
  countdownStr,
  liveClock,
  progress,
  onDismiss,
}: PrayerLockScreenProps) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-navy-950 text-white select-none">
      {/* Background Landscape Daerah (Blurred Full-Bleed) */}
      <img
        src={getRegionLandscapeUrl(cityName)}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-[6px] opacity-70 transition-all duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-navy-900/45 to-navy-950/85" />

      {/* Konten Utama Minimalis (Tanpa Daftar Jadwal / Nav) */}
      <div className="relative z-10 w-full max-w-[380px] px-6 flex flex-col items-center text-center">
        <h1 className="font-display text-[36px] font-bold tracking-wide leading-none drop-shadow">
          {appName}
        </h1>
        <p className="text-xs font-medium text-peach-300 tracking-widest uppercase mt-2">
          5 Menit Menuju {prayerLabel} • {prayerTime}
        </p>

        {/* Dial Jam Dinamis */}
        <div className="w-full my-5">
          <RadialDial
            progress={progress}
            isDark={true}
            liveTime={liveClock}
            nextLabel={`Menuju ${prayerLabel}`}
            countdown={`-${countdownStr}`}
            subuhTime=""
            maghribTime=""
          />
        </div>

        {/* Pill Lokasi & Cuaca */}
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/15">
            <MapPin className="w-3.5 h-3.5 text-peach-400" />
            {cityName}
          </span>
          {weather && weather.temp !== null && (
            <span className="inline-flex items-center text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/15">
              {weather.temp}°C • {weather.label}
            </span>
          )}
        </div>

        {/* Tombol Tutup Halus */}
        <button
          onClick={onDismiss}
          className="mt-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold backdrop-blur-md transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Tutup Mode Lock Screen
        </button>
      </div>
    </div>
  );
}
