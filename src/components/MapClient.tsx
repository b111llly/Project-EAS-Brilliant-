'use client';

import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import type { MapViewProps } from './MapView';

// Load MapView secara dinamis tanpa SSR karena Leaflet butuh objek window di browser
const DynamicMapView = dynamic(
  () => import('./MapView').then((mod) => mod.MapView),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[45vh] w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Memuat peta OpenStreetMap Jawa Timur...
      </div>
    ),
  }
);

export function MapClient(props: MapViewProps) {
  return <DynamicMapView {...props} />;
}
