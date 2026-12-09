'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  Clock,
  Fuel,
  Gauge,
  Leaf,
  MapPin,
  Play,
  Route,
  Scale,
  Sparkles,
} from 'lucide-react';
import { Header } from '@/components/Header';
import {
  PREFERENCE_META,
  solveOptimizedRoute,
  type OptimizedRouteResult,
} from '@/lib/algorithms/optimize';
import { BLUEPRINT_DEMO_STOPS } from '@/lib/routing/fixtures';
import { formatDuration, formatKm } from '@/lib/routing/validation';
import {
  useNavigationStore,
  type OptimizationPreference,
} from '@/store/navigationStore';

const PREF_ICONS: Record<OptimizationPreference, typeof Route> = {
  shortest: Route,
  fastest: Clock,
  eco: Leaf,
  balanced: Scale,
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Halaman Optimization Preferences: berbagi state titik (shared memory) dengan halaman utama
export default function OptimizePage() {
  const stops = useNavigationStore((s) => s.stops);
  const setStops = useNavigationStore((s) => s.setStops);
  const dataSource = useNavigationStore((s) => s.dataSource);
  const preference = useNavigationStore((s) => s.preference);
  const setPreference = useNavigationStore((s) => s.setPreference);
  const fuelPricePerLiter = useNavigationStore((s) => s.fuelPricePerLiter);
  const setFuelPricePerLiter = useNavigationStore((s) => s.setFuelPricePerLiter);
  const baseKmPerLiter = useNavigationStore((s) => s.baseKmPerLiter);
  const setBaseKmPerLiter = useNavigationStore((s) => s.setBaseKmPerLiter);

  const [weightDistance, setWeightDistance] = useState(35);
  const [weightDuration, setWeightDuration] = useState(35);
  const [weightCost, setWeightCost] = useState(30);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OptimizedRouteResult | null>(null);
  const [allComparison, setAllComparison] = useState<OptimizedRouteResult[]>([]);
  const [isMethodOpen, setIsMethodOpen] = useState(false);

  function loadDemoStopsCopy() {
    const sample = BLUEPRINT_DEMO_STOPS.slice(0, 5).map((loc, idx) => ({
      ...loc,
      id: `opt-${idx}-${loc.id}`,
    }));
    setStops(sample);
    setError(null);
  }

  async function handleRunOptimization() {
    if (stops.length < 2) {
      setError('Minimal harus ada 2 titik (1 titik awal dan 1 tujuan). Tambahkan di Peta Navigasi atau muat preset contoh.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/matrix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stops }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || 'Gagal mengambil matriks jarak dari OSRM.');
      }

      const distanceMatrix: number[][] | undefined = data.distancesM ?? data.distances;
      const durationMatrix: number[][] | undefined = data.durationsS ?? data.durations;

      if (!Array.isArray(distanceMatrix) || !Array.isArray(durationMatrix)) {
        throw new Error('Respons matriks dari server tidak valid.');
      }

      const totalW = Math.max(weightDistance + weightDuration + weightCost, 1);
      const weights = {
        distance: weightDistance / totalW,
        duration: weightDuration / totalW,
        cost: weightCost / totalW,
      };

      const prefs: OptimizationPreference[] = ['shortest', 'fastest', 'eco', 'balanced'];
      const results = prefs.map((pref) =>
        solveOptimizedRoute({
          distanceMatrix,
          durationMatrix,
          preference: pref,
          fuelPricePerLiter,
          baseKmPerLiter,
          weights,
        })
      );

      setAllComparison(results);
      setResult(results.find((r) => r.preference === preference) || results[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menghitung optimasi.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />

      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6">
        {/* Banner Shared Memory */}
        <section className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                Optimization Preferences (Shared Memory)
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Titik lokasi di halaman ini tersinkronisasi langsung dengan tab{' '}
                <Link href="/" className="font-semibold text-blue-600 underline dark:text-blue-400">
                  Peta Navigasi
                </Link>
                . Saat ini ada <strong>{stops.length} titik</strong> tersimpan (Mode: {dataSource.toUpperCase()}).
              </p>
            </div>
            <div className="flex items-center gap-2">
              {stops.length < 2 && (
                <button
                  type="button"
                  onClick={loadDemoStopsCopy}
                  className="rounded-lg border border-blue-300 bg-white px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-700 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
                >
                  Salin 5 Titik Preset Jatim
                </button>
              )}
              <button
                type="button"
                onClick={handleRunOptimization}
                disabled={isLoading || stops.length < 2}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                {isLoading ? 'Menghitung...' : 'Hitung Optimasi Rute'}
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
            {error}
          </div>
        )}

        {/* Pilihan 4 Mode Optimasi */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(['shortest', 'fastest', 'eco', 'balanced'] as OptimizationPreference[]).map((pref) => {
            const meta = PREFERENCE_META[pref];
            const Icon = PREF_ICONS[pref];
            const active = preference === pref;
            return (
              <button
                key={pref}
                type="button"
                onClick={() => {
                  setPreference(pref);
                  const found = allComparison.find((r) => r.preference === pref);
                  if (found) setResult(found);
                }}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    {meta.label}
                  </span>
                  {active && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  Algoritma: {meta.algorithm}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {meta.description}
                </p>
              </button>
            );
          })}
        </section>

        {/* Parameter BBM & Bobot Balanced */}
        <section className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Fuel className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Parameter Kendaraan & BBM (Eco & Balanced)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-slate-600 dark:text-slate-400">Harga BBM (Rp/Liter)</span>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={fuelPricePerLiter}
                  onChange={(e) => setFuelPricePerLiter(Number(e.target.value) || 10000)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs">
                <span className="text-slate-600 dark:text-slate-400">Konsumsi Dasar (km/L)</span>
                <input
                  type="number"
                  min={3}
                  max={40}
                  value={baseKmPerLiter}
                  onChange={(e) => setBaseKmPerLiter(Number(e.target.value) || 12)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Gauge className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Bobot Balanced Route (Jarak / Waktu / Biaya)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs">
                <span className="text-slate-600 dark:text-slate-400">Jarak ({weightDistance}%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weightDistance}
                  onChange={(e) => setWeightDistance(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs">
                <span className="text-slate-600 dark:text-slate-400">Waktu ({weightDuration}%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weightDuration}
                  onChange={(e) => setWeightDuration(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
              <label className="block text-xs">
                <span className="text-slate-600 dark:text-slate-400">Biaya ({weightCost}%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weightCost}
                  onChange={(e) => setWeightCost(Number(e.target.value) || 0)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Hasil Perbandingan 4 Mode */}
        {allComparison.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">
              Perbandingan Semua Mode Optimasi
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-4">Mode</th>
                    <th className="py-2 pr-4">Algoritma</th>
                    <th className="py-2 pr-4">Total Jarak</th>
                    <th className="py-2 pr-4">Estimasi Waktu</th>
                    <th className="py-2 pr-4">Konsumsi BBM</th>
                    <th className="py-2">Estimasi Biaya</th>
                  </tr>
                </thead>
                <tbody>
                  {allComparison.map((item) => {
                    const isSelected = item.preference === preference;
                    return (
                      <tr
                        key={item.preference}
                        className={`border-b border-slate-100 dark:border-slate-800/70 ${
                          isSelected ? 'bg-blue-50/70 font-semibold dark:bg-blue-950/30' : ''
                        }`}
                      >
                        <td className="py-2 pr-4 text-slate-900 dark:text-slate-100">
                          {PREFERENCE_META[item.preference].label}
                        </td>
                        <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">
                          {item.algorithmName}
                        </td>
                        <td className="py-2 pr-4">{formatKm(item.totalDistanceMeters)}</td>
                        <td className="py-2 pr-4">{formatDuration(item.totalDurationSeconds)}</td>
                        <td className="py-2 pr-4">{item.totalFuelLiters.toFixed(2)} L</td>
                        <td className="py-2">{formatRupiah(item.totalFuelCostIdr)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Detail Urutan & Segmen Mode Aktif */}
        {result && (
          <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Detail Rute Aktif: {PREFERENCE_META[result.preference].label}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Urutan Kunjungan:{' '}
              {result.order
                .map((idx) => `${idx === 0 ? '[S]' : `[${idx}]`} ${stops[idx]?.label || ''}`)
                .join(' → ')}
            </p>

            <div className="mt-4 space-y-2">
              {result.segments.map((seg, i) => (
                <div
                  key={`${seg.fromIndex}-${seg.toIndex}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    Ruas {i + 1}: {stops[seg.fromIndex]?.label} → {stops[seg.toIndex]?.label}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {formatKm(seg.distanceMeters)} • {formatDuration(seg.durationSeconds)} •{' '}
                    {seg.avgSpeedKmh.toFixed(0)} km/jam • {seg.fuelLiters.toFixed(2)} L (
                    {formatRupiah(seg.fuelCostIdr)})
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Dropdown Penjelasan Metode, Cara Kerja Algoritma & Hasil Perhitungan (tertutup saat load awal) */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setIsMethodOpen((prev) => !prev)}
            aria-expanded={isMethodOpen}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-slate-900 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/60"
          >
            <span>Penjelasan Metode, Cara Kerja Algoritma &amp; Hasil Perhitungan</span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform ${
                isMethodOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isMethodOpen && (
            <div className="space-y-4 border-t border-slate-200 px-4 py-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {result ? (
                <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    Hasil Perhitungan Aktif ({PREFERENCE_META[result.preference].label})
                  </p>
                  <p className="mt-1">
                    Algoritma: <strong>{result.algorithmName}</strong> | Total Jarak:{' '}
                    <strong>{formatKm(result.totalDistanceMeters)}</strong> | Estimasi Waktu:{' '}
                    <strong>{formatDuration(result.totalDurationSeconds)}</strong> | Konsumsi BBM:{' '}
                    <strong>{result.totalFuelLiters.toFixed(2)} L</strong> (
                    <strong>{formatRupiah(result.totalFuelCostIdr)}</strong>)
                  </p>
                </div>
              ) : (
                <p className="italic text-slate-500 dark:text-slate-400">
                  Belum ada perhitungan yang dijalankan. Klik &ldquo;Hitung Optimasi Rute&rdquo; di atas untuk melihat ringkasan hasil perhitungan.
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    1. Shortest Route — Greedy Nearest Neighbor (Distance Matrix)
                  </p>
                  <p className="mt-1">
                    Mulai dari titik awal (S), algoritma memeriksa jarak jalan nyata (meter) dari matriks OSRM ke semua tujuan yang belum dikunjungi, lalu memilih titik dengan jarak paling kecil secara berulang hingga semua titik dikunjungi.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    2. Fastest Route — Greedy Nearest Neighbor (Duration Matrix)
                  </p>
                  <p className="mt-1">
                    Cara kerjanya sama dengan Shortest Route, tetapi bobot yang dibandingkan adalah estimasi waktu tempuh (detik) dari OSRM sehingga memprioritaskan ruas jalan yang lebih cepat.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    3. Eco Route — Greedy Nearest Neighbor (Fuel Consumption Model)
                  </p>
                  <p className="mt-1">
                    Menghitung estimasi konsumsi BBM (liter) tiap ruas dari jarak dan kecepatan rata-rata (efisiensi optimal di 45–70 km/jam; lebih boros saat macet &lt;25 km/jam atau kecepatan tinggi &gt;90 km/jam), lalu memilih ruas dengan konsumsi liter terkecil.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    4. Balanced Route — Weighted Multi-Criteria Greedy
                  </p>
                  <p className="mt-1">
                    Menormalisasi jarak, waktu, dan biaya BBM ke skala [0..1] menggunakan Min-Max, lalu menghitung skor gabungan: (Bobot Jarak × Jarak) + (Bobot Waktu × Waktu) + (Bobot Biaya × Biaya) dan memilih skor terkecil.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
