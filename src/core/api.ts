import type { CityInfo, PrayerSchedule, WeatherInfo, WeatherType } from '../types/prayer';
import { normalizeAladhanCity } from './cities';
import { extractHHMM, formatDateKey, hhmmToMin, minToHHMM } from './time';

const CACHE_PREFIX = 'shalat_sih_cache_';

async function fetchWithTimeout(url: string, ms = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchScheduleForDate(
  city: CityInfo,
  dateObj: Date,
  force = false
): Promise<{ schedule: PrayerSchedule | null; source: string; error?: string }> {
  const dateKey = formatDateKey(dateObj);
  const cacheKey = `${CACHE_PREFIX}${city.id}_${dateKey}`;
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');

  if (!force) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.schedule) {
          return { schedule: parsed.schedule, source: `${parsed.source} (Cache)` };
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  try {
    const json = await fetchWithTimeout(
      `https://api.myquran.com/v2/sholat/jadwal/${encodeURIComponent(city.id)}/${yyyy}/${mm}/${dd}`
    );
    if (json?.status && json?.data?.jadwal) {
      const j = json.data.jadwal;
      const schedule: PrayerSchedule = {
        imsak: extractHHMM(j.imsak),
        subuh: extractHHMM(j.subuh),
        terbit: extractHHMM(j.terbit),
        dhuha: extractHHMM(j.dhuha),
        dzuhur: extractHHMM(j.dzuhur),
        ashar: extractHHMM(j.ashar),
        maghrib: extractHHMM(j.maghrib),
        isya: extractHHMM(j.isya),
      };
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ schedule, source: 'Kemenag RI • MyQuran API' }));
      } catch {
        // ignore storage quota errors
      }
      return { schedule, source: 'Kemenag RI • MyQuran API' };
    }
  } catch {
    // fallback below
  }

  try {
    const qCity = encodeURIComponent(city.aladhanName || normalizeAladhanCity(city.name));
    const json2 = await fetchWithTimeout(
      `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=${qCity}&country=Indonesia&method=20`
    );
    if (json2?.code === 200 && json2?.data?.timings) {
      const t = json2.data.timings;
      const dhuhaBase = hhmmToMin(extractHHMM(t.Sunrise));
      const schedule: PrayerSchedule = {
        imsak: extractHHMM(t.Imsak),
        subuh: extractHHMM(t.Fajr),
        terbit: extractHHMM(t.Sunrise),
        dhuha: Number.isFinite(dhuhaBase) ? minToHHMM(dhuhaBase + 25) : '--:--',
        dzuhur: extractHHMM(t.Dhuhr),
        ashar: extractHHMM(t.Asr),
        maghrib: extractHHMM(t.Maghrib),
        isya: extractHHMM(t.Isha),
      };
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ schedule, source: 'Kemenag RI • Aladhan' }));
      } catch {
        // ignore storage quota errors
      }
      return { schedule, source: 'Kemenag RI • Aladhan (Fallback)' };
    }
  } catch {
    // offline fallback below
  }

  return { schedule: null, source: 'Offline', error: 'Koneksi gagal, coba muat ulang bentar lagi ya a.' };
}

export async function searchCitiesApi(keyword: string): Promise<CityInfo[]> {
  const json = await fetchWithTimeout(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(keyword)}`);
  if (json?.status && Array.isArray(json.data)) {
    return json.data.map((x: { id: string | number; lokasi: string }) => ({
      id: String(x.id),
      name: x.lokasi,
      aladhanName: normalizeAladhanCity(x.lokasi),
    }));
  }
  return [];
}

function classifyWeatherCode(code: number): { label: string; type: WeatherType } {
  if (code === 0) return { label: 'Cerah', type: 'clear' };
  if (code >= 1 && code <= 3) return { label: code === 3 ? 'Mendung' : 'Berawan', type: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Berkabut', type: 'cloudy' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Hujan', type: 'rain' };
  if (code >= 95 && code <= 99) return { label: 'Badai Petir', type: 'storm' };
  return { label: 'Berawan', type: 'cloudy' };
}

export async function fetchWeatherForCoords(lat: number, lon: number): Promise<WeatherInfo | null> {
  try {
    const json = await fetchWithTimeout(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`,
      7000
    );
    if (json?.current) {
      const info = classifyWeatherCode(Number(json.current.weather_code));
      return {
        temp: Math.round(Number(json.current.temperature_2m)),
        code: Number(json.current.weather_code),
        label: info.label,
        type: info.type,
      };
    }
  } catch {
    // ignore weather errors
  }
  return null;
}

export async function reverseGeocodeCity(lat: number, lon: number): Promise<string | null> {
  try {
    const json = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`,
      7000
    );
    const raw = json?.city || json?.locality || json?.principalSubdivision;
    if (!raw) return null;
    return String(raw).replace(/^(Kota|Kabupaten|Kab\.)\s+/i, '').trim();
  } catch {
    return null;
  }
}
