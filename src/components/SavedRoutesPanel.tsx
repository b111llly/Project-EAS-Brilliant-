'use client';

import { useState } from 'react';
import { Bookmark, FolderOpen, Trash2 } from 'lucide-react';
import type { Stop } from '@/lib/types';

export type SavedRoutePreset = {
  id: string;
  name: string;
  stops: Stop[];
  createdAt: string;
};

const STORAGE_KEY = 'multiroute_saved_routes';

type SavedRoutesPanelProps = {
  stops: Stop[];
  onLoadStops: (stops: Stop[]) => void;
};

export function SavedRoutesPanel({ stops, onLoadStops }: SavedRoutesPanelProps) {
  const [presets, setPresets] = useState<SavedRoutePreset[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed localStorage data
    }
    return [];
  });
  const [name, setName] = useState('');

  const persist = (next: SavedRoutePreset[]) => {
    setPresets(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || stops.length < 2) return;
    const newPreset: SavedRoutePreset = {
      id: `${Date.now()}`,
      name: trimmed,
      stops,
      createdAt: new Date().toISOString(),
    };
    persist([newPreset, ...presets]);
    setName('');
  };

  const handleDelete = (id: string) => {
    persist(presets.filter((p) => p.id !== id));
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <Bookmark className="h-4 w-4 text-blue-600" aria-hidden="true" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Rute Favorit
        </h3>
      </div>

      <form onSubmit={handleSave} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama rute (min. 2 titik)..."
          aria-label="Nama rute favorit"
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!name.trim() || stops.length < 2}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simpan
        </button>
      </form>

      {presets.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Belum ada rute tersimpan.
        </p>
      ) : (
        <ul className="space-y-1.5 max-h-40 overflow-y-auto">
          {presets.map((preset) => (
            <li
              key={preset.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                  {preset.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {preset.stops.length} titik
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onLoadStops(preset.stops)}
                  title="Muat rute"
                  className="rounded p-1 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(preset.id)}
                  title="Hapus rute"
                  className="rounded p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
