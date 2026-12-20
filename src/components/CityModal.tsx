import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { POPULAR_CITIES } from '../core/cities';
import { searchCitiesApi } from '../core/api';
import type { CityInfo } from '../types/prayer';

interface Props {
  open: boolean;
  selectedCityId: string;
  onSelect: (city: CityInfo) => void;
  onClose: () => void;
}

export function CityModal({ open, selectedCityId, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityInfo[]>(POPULAR_CITIES);
  const [hint, setHint] = useState('Menampilkan kota populer di Indonesia.');

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (!q) {
      setResults(POPULAR_CITIES);
      setHint('Menampilkan kota populer di Indonesia.');
      return;
    }
    const local = POPULAR_CITIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
    if (q.length < 3) {
      setResults(local);
      setHint('Ketik minimal 3 huruf untuk cari seluruh Indonesia.');
      return;
    }
    const timer = setTimeout(async () => {
      setHint(`Mencari "${q}"...`);
      try {
        const res = await searchCitiesApi(q);
        setResults(res.length ? res : local);
        setHint(res.length ? `Ditemukan ${res.length} hasil.` : `Menampilkan hasil lokal (${local.length}).`);
      } catch {
        setResults(local);
        setHint(`Menampilkan hasil lokal (${local.length}).`);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-white dark:bg-navy-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl flex flex-col max-h-[82vh]">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold">Pilih Kota / Kabupaten</h3>
            <p className="text-[11px] opacity-60">Database resmi Kemenag RI</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 border-b border-slate-100 dark:border-white/10">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik nama kota (misal: Bogor, Bandung)..."
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-peach-400"
          />
          <p className="text-[10px] opacity-60 mt-1.5 px-1">{hint}</p>
        </div>
        <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
          {results.map((c) => {
            const active = c.id === selectedCityId;
            return (
              <button
                key={c.id}
                onClick={() => {
                  onSelect(c);
                  onClose();
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                  active
                    ? 'bg-navy-900 dark:bg-peach-400 text-white dark:text-navy-950 font-bold'
                    : 'bg-slate-50 dark:bg-navy-800/70 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <span>{c.name}</span>
                {active && <span className="text-[10px]">Aktif</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
