import type { Stop } from '@/lib/types';

export type JatimRegionView = {
  id: string;
  name: string;
  center: [number, number]; // [lat, lng]
  zoom: number;
};

// Bounding box Jawa Timur (untuk tampilan peta & panduan area)
export const JATIM_BOUNDS: [[number, number], [number, number]] = [
  [-8.95, 110.85], // Barat Daya (Pacitan)
  [-6.70, 114.65], // Timur Laut (Sumenep / Banyuwangi)
];

export const DEFAULT_CENTER: [number, number] = [
  Number(process.env.NEXT_PUBLIC_DEFAULT_LAT ?? -7.281),
  Number(process.env.NEXT_PUBLIC_DEFAULT_LNG ?? 112.795),
];

export const DEFAULT_ZOOM = Number(process.env.NEXT_PUBLIC_DEFAULT_ZOOM ?? 13);

export const JATIM_REGION_VIEWS: JatimRegionView[] = [
  { id: 'its', name: 'ITS Surabaya (Default)', center: [-7.281, 112.795], zoom: 13 },
  { id: 'surabaya', name: 'Kota Surabaya', center: [-7.2575, 112.7521], zoom: 12 },
  { id: 'sidoarjo', name: 'Sidoarjo', center: [-7.4478, 112.7183], zoom: 12 },
  { id: 'gresik', name: 'Gresik', center: [-7.1566, 112.6555], zoom: 12 },
  { id: 'mojokerto', name: 'Mojokerto', center: [-7.4722, 112.4336], zoom: 12 },
  { id: 'malang', name: 'Malang & Batu', center: [-7.9666, 112.6326], zoom: 12 },
  { id: 'pasuruan', name: 'Pasuruan', center: [-7.6453, 112.9075], zoom: 12 },
  { id: 'kediri', name: 'Kediri', center: [-7.848, 112.0178], zoom: 12 },
  { id: 'jember', name: 'Jember', center: [-8.1845, 113.6681], zoom: 12 },
  { id: 'banyuwangi', name: 'Banyuwangi', center: [-8.2192, 114.3691], zoom: 12 },
  { id: 'jatim-all', name: 'Seluruh Jawa Timur', center: [-7.65, 112.75], zoom: 8 },
];

export type JatimPOI = {
  id: string;
  label: string;
  area: string;
  lat: number;
  lng: number;
};

export const JATIM_POIS: JatimPOI[] = [
  { id: 'its', label: 'Kampus ITS Sukolilo', area: 'Surabaya', lat: -7.2823, lng: 112.7953 },
  { id: 'pens', label: 'Kampus PENS', area: 'Surabaya', lat: -7.2758, lng: 112.7937 },
  { id: 'keputih', label: 'Taman Harmoni Keputih', area: 'Surabaya', lat: -7.2953, lng: 112.8016 },
  { id: 'mulyosari', label: 'Kawasan Mulyosari', area: 'Surabaya', lat: -7.2662, lng: 112.7959 },
  { id: 'gubeng', label: 'Stasiun Surabaya Gubeng', area: 'Surabaya', lat: -7.2654, lng: 112.7519 },
  { id: 'tp', label: 'Tunjungan Plaza', area: 'Surabaya', lat: -7.2624, lng: 112.7385 },
  { id: 'juanda', label: 'Bandara Juanda T1', area: 'Sidoarjo', lat: -7.3798, lng: 112.7869 },
  { id: 'sidoarjo', label: 'Alun-Alun Sidoarjo', area: 'Sidoarjo', lat: -7.4462, lng: 112.7178 },
  { id: 'gresik', label: 'Alun-Alun Gresik', area: 'Gresik', lat: -7.1566, lng: 112.6561 },
  { id: 'mojokerto', label: 'Alun-Alun Mojokerto', area: 'Mojokerto', lat: -7.4664, lng: 112.4338 },
  { id: 'pasuruan', label: 'Alun-Alun Pasuruan', area: 'Pasuruan', lat: -7.6448, lng: 112.9063 },
  { id: 'malang', label: 'Alun-Alun Kota Malang', area: 'Malang', lat: -7.9826, lng: 112.6308 },
  { id: 'batu', label: 'Alun-Alun Kota Batu', area: 'Batu', lat: -7.8712, lng: 112.5269 },
  { id: 'kediri', label: 'Simpang Lima Gumul', area: 'Kediri', lat: -7.8124, lng: 112.0617 },
  { id: 'jember', label: 'Alun-Alun Jember', area: 'Jember', lat: -8.1724, lng: 113.7007 },
  { id: 'banyuwangi', label: 'Taman Blambangan', area: 'Banyuwangi', lat: -8.2117, lng: 114.3746 },
];

export type RoutePreset = {
  id: string;
  name: string;
  description: string;
  stops: Stop[];
};

export const JATIM_ROUTE_PRESETS: RoutePreset[] = [
  {
    id: 'its-sekitar',
    name: 'Demo Kampus ITS & Sekitar (Surabaya)',
    description: 'ITS → Mulyosari → Keputih → PENS (4 titik nyata)',
    stops: [
      { id: 'preset-its', label: 'Kampus ITS Sukolilo', lat: -7.2823, lng: 112.7953 },
      { id: 'preset-mulyosari', label: 'Kawasan Mulyosari', lat: -7.2662, lng: 112.7959 },
      { id: 'preset-keputih', label: 'Taman Harmoni Keputih', lat: -7.2953, lng: 112.8016 },
      { id: 'preset-pens', label: 'Kampus PENS', lat: -7.2758, lng: 112.7937 },
    ],
  },
  {
    id: 'gerbangkertosusila',
    name: 'Rute Gerbangkertosusila (Jawa Timur)',
    description: 'Surabaya → Mojokerto → Sidoarjo → Gresik',
    stops: [
      { id: 'preset-sby', label: 'Stasiun Gubeng Surabaya', lat: -7.2654, lng: 112.7519 },
      { id: 'preset-mjk', label: 'Alun-Alun Mojokerto', lat: -7.4664, lng: 112.4338 },
      { id: 'preset-sda', label: 'Alun-Alun Sidoarjo', lat: -7.4462, lng: 112.7178 },
      { id: 'preset-grs', label: 'Alun-Alun Gresik', lat: -7.1566, lng: 112.6561 },
    ],
  },
  {
    id: 'wisata-jatim',
    name: 'Jelajah Jawa Timur (SBY – Malang – Batu – Pasuruan)',
    description: 'Surabaya → Batu → Pasuruan → Malang',
    stops: [
      { id: 'preset-juanda', label: 'Bandara Juanda', lat: -7.3798, lng: 112.7869 },
      { id: 'preset-batu', label: 'Alun-Alun Kota Batu', lat: -7.8712, lng: 112.5269 },
      { id: 'preset-pas', label: 'Alun-Alun Pasuruan', lat: -7.6448, lng: 112.9063 },
      { id: 'preset-mlg', label: 'Alun-Alun Kota Malang', lat: -7.9826, lng: 112.6308 },
    ],
  },
];
