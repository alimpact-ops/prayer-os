import type { PrayerKey } from '../types/prayer';

export const APP_NAME = 'Shalat Sih';
export const APP_TAGLINE = 'Istiranjat bentar a, biar hari makin enakeun';

export function getGreetingByPhase(hour: number, min: number): string {
  if (min === 37) return 'Goks menit 37! Pas banget buat istiranjat a';
  if (hour >= 4 && hour < 6) return 'Subuh dulu a, biar rezeki lancar jaya';
  if (hour >= 6 && hour < 11) return 'Pagi enakeun, udah Dhuha belum nih?';
  if (hour >= 11 && hour < 15) return 'Minding mulu, Dzuhur dulu a!';
  if (hour >= 15 && hour < 18) return 'Sore nih, Ashar dulu baru lanjut nongki';
  if (hour >= 18 && hour < 19) return 'Maghrib tiba, patut langsung wudhu!';
  if (hour >= 19 && hour < 23) return 'Isya dulu a, abis itu baru nyari dundit!';
  return 'Waktunya istiranjat, jangan begadang wae';
}

export const PRAYER_ALERT_COPY: Record<PrayerKey, string> = {
  imsak: 'Imsak nih a, sanaaayyy masih ada 10 menit lagi!',
  subuh: 'Bangun a, Subuh dulu biar harinya pandut!',
  terbit: 'Matahari udah muncul, bentar lagi waktu Dhuha nih.',
  dhuha: 'Dhuha dulu yuk, biar adem & makin berkah!',
  dzuhur: 'Dzuhur dulu a, dunia mah nanti lagi.',
  ashar: 'Udah Ashar nih! Jangan ditunda-tunda yak.',
  maghrib: 'Maghrib tiba a, kuyy shalat dulu!',
  isya: 'Isya dulu biar tidurnya tenang & enakeun.',
};

export function getShareMessage(): string {
  return `Kuyy pakai ${APP_NAME} — pengingat shalat Kemenag RI, kompas kiblat & tracker harian yang enakeun!`;
}

export function getPreAlertCopy(label: string, minsLeft: number): string {
  if (minsLeft <= 1) return `Dikit lagi ${label} nih a, buru ke masjid/ambil wudhu!`;
  return `${minsLeft} menit lagi ${label} a, siap-siap istiranjat dulu!`;
}
