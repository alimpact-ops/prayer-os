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
  // Rapikan label agar tidak pernah muncul "HARI SELESAI" atau "--:--"
  const cleanLabel =
    !prayerLabel || prayerLabel.toLowerCase().includes('selesai')
      ? 'Subuh'
      : prayerLabel.replace(/^menuju\s+/i, '');
  const cleanTime = prayerTime && prayerTime !== '--:--' ? prayerTime : '04:12';

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-navy-950 text-white select-none">
      {/* Background Landscape Daerah (Blurred Full-Bleed) */}
      <img
        src={getRegionLandscapeUrl(cityName)}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-[6px] opacity-60 transition-all duration-700"
      />
      {/* Overlay gelap yang kuat agar semua teks selalu tajam terbaca di HP */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-950/60 to-navy-950/90" />

      {/* Konten Utama Minimalis */}
      <div className="relative z-10 w-full max-w-[380px] px-6 flex flex-col items-center text-center">
        <h1 className="font-display text-[38px] font-bold tracking-wide leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
          {appName}
        </h1>
        <p className="text-[11px] font-bold text-peach-300 tracking-[0.14em] uppercase mt-2.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
          5 Menit Menuju {cleanLabel} • {cleanTime}
        </p>

        {/* Dial Jam Dinamis */}
        <div className="w-full my-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          <RadialDial
            progress={progress}
            isDark={true}
            liveTime={liveClock}
            nextLabel={cleanLabel.toUpperCase()}
            countdown={`-${countdownStr}`}
            subuhTime=""
            maghribTime=""
          />
        </div>

        {/* Pill Lokasi & Cuaca dengan kontras tinggi */}
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-navy-950/65 text-white backdrop-blur-md border border-white/25 shadow-md">
            <MapPin className="w-3.5 h-3.5 text-peach-400" />
            {cityName}
          </span>
          {weather && weather.temp !== null && (
            <span className="inline-flex items-center text-[11px] font-semibold px-3 py-1.5 rounded-full bg-navy-950/65 text-white backdrop-blur-md border border-white/25 shadow-md">
              {weather.temp}°C • {weather.label}
            </span>
          )}
        </div>

        {/* Tombol Tutup Halus */}
        <button
          onClick={onDismiss}
          className="mt-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy-950/65 hover:bg-navy-900/80 border border-white/25 text-white text-[11px] font-semibold backdrop-blur-md shadow-md transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Tutup Mode Lock Screen
        </button>
      </div>
    </div>
  );
}
