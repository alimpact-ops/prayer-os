import { useState } from 'react';
import { Compass, LocateFixed } from 'lucide-react';
import { calculateDistanceKm, calculateQiblaBearing } from '../core/qibla';

interface Props {
  cityLabel: string;
  initialLat: number;
  initialLon: number;
}

export function QiblaCompass({ cityLabel, initialLat, initialLon }: Props) {
  const [coords, setCoords] = useState({ lat: initialLat, lon: initialLon, label: cityLabel });
  const [heading, setHeading] = useState(0);
  const [sensorStatus, setSensorStatus] = useState('Mode Manual');

  const bearing = calculateQiblaBearing(coords.lat, coords.lon);
  const distanceKm = Math.round(calculateDistanceKm(coords.lat, coords.lon));
  const diff = ((bearing - heading + 540) % 360) - 180;
  const absDiff = Math.abs(diff);
  const aligned = absDiff <= 5;

  const handleGps = () => {
    if (!navigator.geolocation) {
      setSensorStatus('GPS Tidak Ada');
      return;
    }
    setSensorStatus('Mencari GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: 'Lokasi GPS Saat Ini' });
        setSensorStatus('GPS Aktif');
      },
      () => setSensorStatus('GPS Ditolak'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSensor = async () => {
    const devOri = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    if (!devOri) {
      setSensorStatus('Tidak Didukung');
      return;
    }
    if (typeof devOri.requestPermission === 'function') {
      try {
        const res = await devOri.requestPermission();
        if (res !== 'granted') {
          setSensorStatus('Izin Ditolak');
          return;
        }
      } catch {
        setSensorStatus('Gagal Izin');
        return;
      }
    }
    window.addEventListener(
      'deviceorientation',
      (e: DeviceOrientationEvent) => {
        const webHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
        const h = typeof webHeading === 'number' ? webHeading : e.alpha !== null ? (360 - e.alpha) % 360 : null;
        if (h !== null && Number.isFinite(h)) {
          setHeading(h);
          setSensorStatus('Sensor Aktif');
        }
      },
      true
    );
    setSensorStatus('Menunggu Sensor...');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Kiblat</h2>
          <p className="text-xs opacity-70 mt-1">{coords.label}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-white/10">
          {sensorStatus}
        </span>
      </div>

      <div
        className={`rounded-2xl px-4 py-3 text-center border transition-all ${
          aligned
            ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
            : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04]'
        }`}
      >
        <p className="text-sm font-bold">
          {aligned ? 'Pas banget a! Tepat ke Kiblat' : `Putar ke ${diff > 0 ? 'kanan' : 'kiri'} ${Math.round(absDiff)}°`}
        </p>
        <p className="text-[11px] opacity-70 mt-0.5">
          {aligned ? `Selisih hanya ${absDiff.toFixed(1)}° dari Ka'bah` : "Sejajarkan ikon Ka'bah dengan panah atas"}
        </p>
      </div>

      <div className="flex flex-col items-center py-2">
        <div className={`w-0 h-0 border-l-[9px] border-r-[9px] border-b-[14px] border-l-transparent border-r-transparent mb-1 ${aligned ? 'border-b-emerald-500' : 'border-b-navy-900 dark:border-b-peach-400'}`} />
        <div className={`w-60 h-60 rounded-full border-2 flex items-center justify-center bg-slate-50 dark:bg-navy-800/70 transition-all ${aligned ? 'border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.3)]' : 'border-slate-200 dark:border-white/15'}`}>
          <svg
            viewBox="0 0 260 260"
            className="w-full h-full transition-transform duration-150"
            style={{ transform: `rotate(${-heading}deg)` }}
          >
            <circle cx="130" cy="130" r="116" fill="none" className="stroke-slate-200 dark:stroke-white/15" strokeWidth="1.5" />
            <text x="130" y="30" textAnchor="middle" className="fill-rose-500 font-bold text-[13px]">U</text>
            <text x="234" y="135" textAnchor="middle" className="fill-slate-400 font-semibold text-[12px]">T</text>
            <text x="130" y="242" textAnchor="middle" className="fill-slate-400 font-semibold text-[12px]">S</text>
            <text x="26" y="135" textAnchor="middle" className="fill-slate-400 font-semibold text-[12px]">B</text>
            <g transform={`rotate(${bearing}, 130, 130)`}>
              <line x1="130" y1="130" x2="130" y2="50" className="stroke-emerald-500 dark:stroke-peach-400" strokeWidth="3" strokeLinecap="round" />
              <polygon points="130,38 124,52 136,52" className="fill-emerald-500 dark:fill-peach-400" />
              <rect x="120" y="18" width="20" height="20" rx="4" fill="#111827" stroke="#F4A97E" strokeWidth="1.5" />
              <rect x="120" y="23" width="20" height="3" fill="#F4A97E" />
            </g>
            <circle cx="130" cy="130" r="6" className="fill-navy-900 dark:fill-peach-400" />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button onClick={handleGps} className="py-2.5 px-3 rounded-xl bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
          <LocateFixed className="w-4 h-4" /> Gunakan GPS
        </button>
        <button onClick={handleSensor} className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
          <Compass className="w-4 h-4" /> Sensor Kompas
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-3.5 space-y-1.5">
        <div className="flex justify-between text-[11px]">
          <span className="font-semibold">Simulasi Arah (Desktop)</span>
          <span className="font-mono font-bold text-peach-500 dark:text-peach-400">{Math.round(heading)}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={359}
          value={Math.round(heading)}
          onChange={(e) => {
            setSensorStatus('Mode Manual');
            setHeading(Number(e.target.value));
          }}
          className="w-full accent-navy-900 dark:accent-peach-400 cursor-pointer"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-3">
          <div className="text-[10px] opacity-60 uppercase">Sudut Kiblat</div>
          <div className="text-base font-mono font-bold text-peach-500 dark:text-peach-400 mt-1">{bearing.toFixed(1)}°</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-3">
          <div className="text-[10px] opacity-60 uppercase">Jarak ke Ka'bah</div>
          <div className="text-base font-mono font-bold mt-1">{distanceKm.toLocaleString('id-ID')} km</div>
        </div>
      </div>
    </div>
  );
}
