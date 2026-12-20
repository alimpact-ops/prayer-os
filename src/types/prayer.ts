export type PrayerKey = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface PrayerSchedule {
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface CityInfo {
  id: string;
  name: string;
  lat?: number;
  lon?: number;
  aladhanName?: string;
}

export type WeatherType = 'clear' | 'cloudy' | 'rain' | 'storm';

export interface WeatherInfo {
  temp: number | null;
  code: number;
  label: string;
  type: WeatherType;
}

export type ThemeMode = 'auto' | 'light' | 'dark';
export type TabName = 'jadwal' | 'kiblat' | 'tracker' | 'pengaturan';

export interface AppSettings {
  city: CityInfo;
  themeMode: ThemeMode;
  showExtras: boolean;
  soundEnabled: boolean;
  soundType: 'adzan' | 'chime';
  autoLocation: boolean;
  offsetMinutes: number;
  preAlertMinutes: number;
  reminders: Record<PrayerKey, boolean>;
}

export interface TrackerData {
  [dateKey: string]: Partial<Record<PrayerKey, boolean>>;
}
