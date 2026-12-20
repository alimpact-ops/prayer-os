import type { CityInfo, PrayerKey } from '../types/prayer';

export const CORE_PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'terbit', label: 'Terbit' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export const ALL_PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'imsak', label: 'Imsak' },
  { key: 'subuh', label: 'Subuh' },
  { key: 'terbit', label: 'Terbit' },
  { key: 'dhuha', label: 'Dhuha' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export const FARDHU_KEYS: { key: PrayerKey; label: string }[] = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

export const POPULAR_CITIES: CityInfo[] = [
  { id: '1222', name: 'Kota Bogor', lat: -6.5971, lon: 106.806, aladhanName: 'Bogor' },
  { id: '1204', name: 'Kab. Bogor', lat: -6.4797, lon: 106.8249, aladhanName: 'Cibinong' },
  { id: '1301', name: 'Kota Jakarta', lat: -6.2088, lon: 106.8456, aladhanName: 'Jakarta' },
  { id: '1219', name: 'Kota Bandung', lat: -6.9175, lon: 107.6191, aladhanName: 'Bandung' },
  { id: '1221', name: 'Kota Bekasi', lat: -6.2383, lon: 106.9756, aladhanName: 'Bekasi' },
  { id: '1225', name: 'Kota Depok', lat: -6.4025, lon: 106.7942, aladhanName: 'Depok' },
  { id: '1107', name: 'Kota Tangerang', lat: -6.1702, lon: 106.6403, aladhanName: 'Tangerang' },
  { id: '1433', name: 'Kota Semarang', lat: -6.9667, lon: 110.4167, aladhanName: 'Semarang' },
  { id: '1505', name: 'Kota Yogyakarta', lat: -7.7956, lon: 110.3695, aladhanName: 'Yogyakarta' },
  { id: '1638', name: 'Kota Surabaya', lat: -7.2575, lon: 112.7521, aladhanName: 'Surabaya' },
  { id: '1634', name: 'Kota Malang', lat: -7.9666, lon: 112.6326, aladhanName: 'Malang' },
  { id: '1709', name: 'Kota Denpasar', lat: -8.6705, lon: 115.2126, aladhanName: 'Denpasar' },
  { id: '0228', name: 'Kota Medan', lat: 3.5952, lon: 98.6722, aladhanName: 'Medan' },
  { id: '0816', name: 'Kota Palembang', lat: -2.9761, lon: 104.7754, aladhanName: 'Palembang' },
  { id: '2622', name: 'Kota Makassar', lat: -5.1477, lon: 119.4327, aladhanName: 'Makassar' },
  { id: '2309', name: 'Kota Balikpapan', lat: -1.2379, lon: 116.8529, aladhanName: 'Balikpapan' },
];

export const DEFAULT_CITY = POPULAR_CITIES[0];

export function normalizeAladhanCity(name: string): string {
  return (name || 'Bogor').replace(/^(KOTA|KAB\.|KABUPATEN)\s+/i, '').replace(/\(.*?\)/g, '').trim();
}
