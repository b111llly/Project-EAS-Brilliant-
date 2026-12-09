'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import type { DataSource, Stop } from '@/lib/types';
import { JATIM_POIS } from '@/lib/data/jatimLocations';

type StopListProps = {
  dataSource: DataSource;
  stops: Stop[];
  addMode: 'start' | 'destination';
  onSetAddMode: (mode: 'start' | 'destination') => void;
  onAddStop: (lat: number, lng: number, label?: string) => boolean;
  onRemoveStop: (id: string) => void;
  onMoveStop: (index: number, direction: 'up' | 'down') => void;
};

export function StopList({
  dataSource,
  stops,
  addMode,
  onSetAddMode,
  onAddStop,
  onRemoveStop,
  onMoveStop,
}: StopListProps) {
  const [manualLabel, setManualLabel] = useState('');
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');
  const [selectedPoiId, setSelectedPoiId] = useState('');
  const [showManual, setShowManual] = useState(false);

  const isDemo = dataSource === 'demo';
  const destinationsCount = Math.max(0, stops.length - 1);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number.parseFloat(manualLat);
    const lng = Number.parseFloat(manualLng);
    if (onAddStop(lat, lng, manualLabel || undefined)) {
      setManualLabel('');
      setManualLat('');
      setManualLng('');
    }
  };

  const handleAddPoi = () => {
    const poi = JATIM_POIS.find((p) => p.id === selectedPoiId);
    if (!poi) return;
    if (onAddStop(poi.lat, poi.lng, `${poi.label} (${poi.area})`)) {
      setSelectedPoiId('');
    }
  };

  return (
    <section
      aria-label="Daftar titik awal dan tujuan"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Daftar Titik ({stops.length}/11)
        </h2>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {destinationsCount}/10 tujuan
        </span>
      </div>

      {/* Pilihan mode klik peta (Awal vs Tujuan) */}
      {!isDemo && (
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => onSetAddMode('start')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
              addMode === 'start' || stops.length === 0
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:bg-slate-900'
            }`}
          >
            + Titik Awal (S)
          </button>
          <button
            type="button"
            onClick={() => onSetAddMode('destination')}
            disabled={stops.length === 0 || stops.length >= 11}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
              addMode === 'destination' && stops.length > 0
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:bg-slate-900'
            }`}
          >
            + Titik Tujuan
          </button>
        </div>
      )}

      {/* Quick POI Jawa Timur */}
      {!isDemo && (
        <div className="mb-3 flex gap-1.5">
          <select
            aria-label="Pilih lokasi cepat di Jawa Timur"
            value={selectedPoiId}
            onChange={(e) => setSelectedPoiId(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">-- Pilih POI Jawa Timur --</option>
            {JATIM_POIS.map((poi) => (
              <option key={poi.id} value={poi.id}>
                {poi.label} ({poi.area})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddPoi}
            disabled={!selectedPoiId}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah
          </button>
        </div>
      )}

      {/* Toggle input koordinat manual (aksesibilitas keyboard) */}
      {!isDemo && (
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="text-xs font-semibold text-blue-700 underline-offset-2 hover:underline"
          >
            {showManual
              ? 'Sembunyikan input koordinat manual'
              : 'Input koordinat manual (alternatif klik peta)'}
          </button>

          {showManual && (
            <form
              onSubmit={handleManualSubmit}
              className="mt-2 space-y-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5"
            >
              <input
                type="text"
                placeholder="Label (opsional, mis. ITS Surabaya)"
                value={manualLabel}
                onChange={(e) => setManualLabel(e.target.value)}
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Lat (mis. -7.2823)"
                  aria-label="Latitude"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="Lng (mis. 112.7953)"
                  aria-label="Longitude"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-blue-600 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Simpan Koordinat
              </button>
            </form>
          )}
        </div>
      )}

      {/* Daftar titik */}
      {stops.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-center text-xs text-slate-600 dark:text-slate-400">
          <MapPin
            className="mx-auto mb-1.5 h-5 w-5 text-slate-400"
            aria-hidden="true"
          />
          Klik peta Jawa Timur atau pilih POI / Preset untuk menambahkan{' '}
          <strong>1 titik awal (S)</strong> dan{' '}
          <strong>2–10 titik tujuan</strong>.
        </div>
      ) : (
        <ul className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
          {stops.map((stop, idx) => {
            const isStart = idx === 0;
            return (
              <li
                key={stop.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 px-2.5 py-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                      isStart ? 'bg-emerald-600' : 'bg-blue-700'
                    }`}
                  >
                    {isStart ? 'S' : idx}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                      {stop.label}
                    </p>
                    <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)}
                    </p>
                  </div>
                </div>

                {!isDemo && (
                  <div className="flex shrink-0 items-center gap-1">
                    {!isStart && (
                      <>
                        <button
                          type="button"
                          onClick={() => onMoveStop(idx, 'up')}
                          disabled={idx <= 1}
                          aria-label={`Naikkan ${stop.label}`}
                          className="rounded p-1 text-slate-600 dark:text-slate-400 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveStop(idx, 'down')}
                          disabled={idx >= stops.length - 1}
                          aria-label={`Turunkan ${stop.label}`}
                          className="rounded p-1 text-slate-600 dark:text-slate-400 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveStop(stop.id)}
                      aria-label={`Hapus ${stop.label}`}
                      className="rounded p-1 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
