'use client';

import {
  GitCompare,
  Globe,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import type { DataSource, Stop } from '@/lib/types';
import type { ActiveActionMode } from '@/hooks/useNavigation';
import { JATIM_ROUTE_PRESETS } from '@/lib/data/jatimLocations';

type RouteControlsProps = {
  dataSource: DataSource;
  onSetDataSource: (source: DataSource) => void;
  canCompute: boolean;
  isLoading: boolean;
  onCompute: (action: ActiveActionMode) => void;
  onReset: () => void;
  onLoadPreset: (stops: Stop[], source?: DataSource) => void;
};

export function RouteControls({
  dataSource,
  onSetDataSource,
  canCompute,
  isLoading,
  onCompute,
  onReset,
  onLoadPreset,
}: RouteControlsProps) {
  return (
    <section
      aria-label="Kontrol rute dan sumber data"
      className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm"
    >
      {/* Toggle Sumber Data: Online OSM/OSRM vs Offline Demo */}
      <div>
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
          Sumber Peta & Routing
        </span>
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => onSetDataSource('online')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
              dataSource === 'online'
                ? 'bg-white dark:bg-slate-900 text-blue-700 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-100'
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Peta OSM Jatim
          </button>
          <button
            type="button"
            onClick={() => onSetDataSource('demo')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
              dataSource === 'demo'
                ? 'bg-amber-200 text-amber-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-slate-100'
            }`}
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Demo Offline
          </button>
        </div>
      </div>

      {/* Preset Rute Jawa Timur */}
      {dataSource === 'online' && (
        <div>
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
            Preset Cepat Jawa Timur
          </span>
          <div className="space-y-1.5">
            {JATIM_ROUTE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.stops, 'online')}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {preset.name}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tombol Eksekusi Algoritma */}
      <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
        <button
          type="button"
          disabled={!canCompute}
          onClick={() => onCompute('ordered')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          Jalankan Sesuai Urutan (Biru)
        </button>

        <button
          type="button"
          disabled={!canCompute}
          onClick={() => onCompute('greedy')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          Jalankan Greedy Nearest Neighbor (Jingga)
        </button>

        <button
          type="button"
          disabled={!canCompute}
          onClick={() => onCompute('compare')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <GitCompare className="h-4 w-4" aria-hidden="true" />
          )}
          Bandingkan Kedua Mode
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-50 dark:bg-slate-950"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>
    </section>
  );
}
