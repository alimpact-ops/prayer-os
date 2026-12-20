export function getRegionLandscapeUrl(cityName: string): string {
  const c = (cityName || '').toLowerCase();

  // Bogor, Puncak, Cianjur — Hutan & pegunungan hijau tropis
  if (c.includes('bogor') || c.includes('puncak') || c.includes('cianjur')) {
    return 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=70';
  }
  // Bandung, Garut, Sumedang, Jawa Barat — Pegunungan berkabut & kebun teh
  if (c.includes('bandung') || c.includes('garut') || c.includes('tasik') || c.includes('sumedang')) {
    return 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=70';
  }
  // Jakarta & Jabodetabek — Langit senja kota (netral)
  if (c.includes('jakarta') || c.includes('depok') || c.includes('bekasi') || c.includes('tangerang')) {
    return 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=70';
  }
  // Yogyakarta & Jawa Tengah — Perbukitan & siluet alam
  if (c.includes('yogyakarta') || c.includes('jogja') || c.includes('magelang') || c.includes('solo') || c.includes('semarang')) {
    return 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=70';
  }
  // Jawa Timur (Malang, Bromo, Banyuwangi) — Pegunungan vulkanik & lautan awan
  if (c.includes('surabaya') || c.includes('malang') || c.includes('probolinggo') || c.includes('pasuruan') || c.includes('banyuwangi')) {
    return 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=70';
  }
  // Bali, Lombok, NTT — Pantai & lautan tropis (tanpa landmark agama lain)
  if (c.includes('bali') || c.includes('denpasar') || c.includes('badung') || c.includes('gianyar') || c.includes('lombok') || c.includes('mataram')) {
    return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=70';
  }
  // Default: Arsitektur Masjid / Landscape langit yang tenang
  return 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=70';
}
