export function getRegionLandscapeUrl(cityName: string): string {
  const c = (cityName || '').toLowerCase();

  // Kab. Bogor (dibedakan dari Kota Bogor)
  if (c.includes('kab') && c.includes('bogor')) {
    return '/Landscape/Kab.%20Bogor.webp';
  }
  // Kota Bogor
  if (c.includes('bogor') || c.includes('puncak') || c.includes('cianjur')) {
    return '/Landscape/Bogor.webp';
  }
  // Bandung & sekitarnya
  if (c.includes('bandung') || c.includes('garut') || c.includes('tasik') || c.includes('sumedang')) {
    return '/Landscape/Bandung.webp';
  }
  // Jakarta & Jabodetabek
  if (c.includes('jakarta') || c.includes('depok') || c.includes('bekasi') || c.includes('tangerang')) {
    return '/Landscape/Jakarta.webp';
  }
  // Yogyakarta & sekitarnya
  if (c.includes('yogyakarta') || c.includes('jogja') || c.includes('magelang') || c.includes('solo')) {
    return '/Landscape/Jogja.webp';
  }
  // Makassar & Sulawesi Selatan
  if (c.includes('makassar') || c.includes('gowa') || c.includes('maros')) {
    return '/Landscape/Makassar.webp';
  }
  // Default
  return '/Landscape/Default.webp';
}
