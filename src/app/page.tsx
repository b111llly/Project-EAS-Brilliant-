'use client';

import { useState } from 'react';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { Header } from '@/components/Header';
import { MapClient } from '@/components/MapClient';
import { StopList } from '@/components/StopList';
import { RouteControls } from '@/components/RouteControls';
import { RouteSummary } from '@/components/RouteSummary';
import { GreedyTrace } from '@/components/GreedyTrace';
import { useNavigation } from '@/hooks/useNavigation';

export default function HomePage() {
  const nav = useNavigation();
  const [selectedRegionId, setSelectedRegionId] = useState('its');

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 lg:flex-row">
        {/* Panel Kontrol Kiri (~340px pada desktop) */}
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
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
        </aside>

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
        </div>
      </main>
    </div>
  );
}
