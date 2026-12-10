'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { MapClient } from '@/components/MapClient';
import { StopList } from '@/components/StopList';
import { SavedRoutesPanel } from '@/components/SavedRoutesPanel';
import { RouteControls } from '@/components/RouteControls';
import { RouteSummary } from '@/components/RouteSummary';
import { GreedyTrace } from '@/components/GreedyTrace';
import { useNavigation } from '@/hooks/useNavigation';
import { useNavigationStore } from '@/store/navigationStore';
import { formatDuration, formatKm } from '@/lib/routing/validation';

export default function HomePage() {
  const nav = useNavigation();
  const setStops = useNavigationStore((s) => s.setStops);
  const [selectedRegionId, setSelectedRegionId] = useState('its');
  const [isMethodOpen, setIsMethodOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100">
      <Header />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 p-3 sm:p-4 lg:flex-row">
        {/* Toggle Sidebar (Desktop) */}
        <div className="hidden lg:flex lg:flex-col">
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-label={isSidebarOpen ? 'Tutup panel kontrol' : 'Buka panel kontrol'}
            title={isSidebarOpen ? 'Tutup panel kontrol' : 'Buka panel kontrol'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Panel Kontrol Kiri (~340px pada desktop) */}
        {isSidebarOpen && (
          <aside className="flex w-full shrink-0 flex-col gap-3 lg:w-[340px] lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1">
          <RouteControls
            dataSource={nav.dataSource}
            onSetDataSource={nav.setDataSource}
            canCompute={nav.canCompute}
            isLoading={nav.isLoading}
            onCompute={nav.computeRoute}
            onReset={nav.resetAll}
            onLoadPreset={nav.loadPreset}
          />

          <StopList
            dataSource={nav.dataSource}
            stops={nav.stops}
            addMode={nav.addMode}
            onSetAddMode={nav.setAddMode}
            onAddStop={nav.addStop}
            onRemoveStop={nav.removeStop}
            onMoveStop={nav.moveStop}
          />

          <SavedRoutesPanel stops={nav.stops} onLoadStops={setStops} />
          </aside>
        )}

        {/* Peta Kanan + Panel Hasil */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* Error Banner */}
          {nav.error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span className="font-semibold">{nav.error}</span>
              </div>
              <div className="flex items-center gap-2">
                {nav.lastAction && nav.canCompute && (
                  <button
                    type="button"
                    onClick={() => nav.computeRoute(nav.lastAction!)}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-700 px-2.5 py-1 font-semibold text-white hover:bg-rose-800"
                  >
                    <RefreshCw className="h-3 w-3" /> Coba Lagi
                  </button>
                )}
                {nav.dataSource === 'online' && (
                  <button
                    type="button"
                    onClick={() => nav.setDataSource('demo')}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-400 bg-white dark:bg-slate-900 px-2.5 py-1 font-semibold text-rose-800 hover:bg-rose-100"
                  >
                    <WifiOff className="h-3 w-3" /> Gunakan Mode Demo
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Warning Banner */}
          {nav.warning && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>{nav.warning}</span>
            </div>
          )}

          {/* Peta Utama / Graph Demo */}
          <div className="h-[52vh] min-h-[45vh] lg:h-[540px]">
            <MapClient
              dataSource={nav.dataSource}
              stops={nav.stops}
              addMode={nav.addMode}
              orderedResult={nav.orderedResult}
              greedyResult={nav.greedyResult}
              onMapClick={(lat, lng) => nav.addStop(lat, lng)}
              selectedRegionId={selectedRegionId}
              onSelectRegion={setSelectedRegionId}
            />
          </div>

          {/* Hasil Rute & Jejak Greedy */}
          <RouteSummary
            dataSource={nav.dataSource}
            stops={nav.stops}
            orderedResult={nav.orderedResult}
            greedyResult={nav.greedyResult}
            onExportJson={nav.exportJson}
          />

          <GreedyTrace greedyResult={nav.greedyResult} stops={nav.stops} />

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
                {nav.orderedResult || nav.greedyResult ? (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-900/60 dark:bg-blue-950/30">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      Ringkasan Hasil Perhitungan ({nav.dataSource === 'online' ? 'OSM + OSRM' : 'Offline Demo'})
                    </p>
                    <div className="mt-1 space-y-1">
                      {nav.orderedResult && (
                        <p>
                          <strong>Sesuai Urutan:</strong>{' '}
                          {formatKm(nav.orderedResult.totalDistanceM)} •{' '}
                          {formatDuration(nav.orderedResult.totalDurationS)}
                        </p>
                      )}
                      {nav.greedyResult && (
                        <p>
                          <strong>Greedy Nearest Neighbor:</strong>{' '}
                          {formatKm(nav.greedyResult.totalDistanceM)} •{' '}
                          {formatDuration(nav.greedyResult.totalDurationS)}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="italic text-slate-500 dark:text-slate-400">
                    Belum ada rute yang dihitung. Pilih minimal 2 titik lalu jalankan perhitungan rute untuk melihat ringkasan hasil di sini.
                  </p>
                )}

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      1. Mode Sesuai Urutan (Ordered Traversal)
                    </p>
                    <p className="mt-1">
                      Mengunjungi titik tujuan persis sesuai urutan yang dimasukkan pengguna (S → 1 → 2 → ...). Total jarak dan waktu dihitung dengan menjumlahkan setiap ruas berurutan dari matriks OSRM.
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="font-bold text-slate-900 dark:text-slate-100">
                      2. Mode Otomatis (Greedy Nearest Neighbor)
                    </p>
                    <p className="mt-1">
                      Mengabaikan urutan input pengguna. Dari titik awal (S), algoritma selalu memilih titik tujuan terdekat berikutnya yang belum dikunjungi berdasarkan matriks jarak OSRM hingga semua titik selesai dikunjungi.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
