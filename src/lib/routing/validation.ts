import { z } from 'zod';
import type { Stop } from '@/lib/types';

export const stopSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().min(1).max(120),
  lat: z
    .number()
    .refine((v) => Number.isFinite(v), 'Latitude harus berupa angka valid')
    .min(-90, 'Latitude minimal -90')
    .max(90, 'Latitude maksimal 90'),
  lng: z
    .number()
    .refine((v) => Number.isFinite(v), 'Longitude harus berupa angka valid')
    .min(-180, 'Longitude minimal -180')
    .max(180, 'Longitude maksimal 180'),
});

export function hasDuplicateCoordinates(stops: Stop[]): boolean {
  const seen = new Set<string>();
  for (const s of stops) {
    const key = `${s.lat.toFixed(6)},${s.lng.toFixed(6)}`;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}

export const matrixRequestSchema = z
  .object({
    stops: z
      .array(stopSchema)
      .min(3, 'Minimal 1 titik awal dan 2 titik tujuan (total 3 titik)')
      .max(11, 'Maksimal 1 titik awal dan 10 titik tujuan (total 11 titik)'),
  })
  .refine((data) => !hasDuplicateCoordinates(data.stops), {
    message: 'Koordinat duplikat identik tidak diperbolehkan',
    path: ['stops'],
  });

export const routeRequestSchema = z
  .object({
    from: stopSchema,
    to: stopSchema,
  })
  .refine(
    (data) =>
      !(
        data.from.lat.toFixed(6) === data.to.lat.toFixed(6) &&
        data.from.lng.toFixed(6) === data.to.lng.toFixed(6)
      ),
    {
      message: 'Titik asal dan tujuan tidak boleh memiliki koordinat identik',
    }
  );

export function formatKm(meters: number): string {
  if (!Number.isFinite(meters)) return 'N/A';
  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return 'N/A';
  const totalMin = Math.round(seconds / 60);
  if (totalMin < 60) return `${totalMin} mnt`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return mins > 0 ? `${hours} jam ${mins} mnt` : `${hours} jam`;
}

/**
 * Konversi GeoJSON [longitude, latitude] ke Leaflet [latitude, longitude].
 */
export function geoJsonToLatLng(
  coords: [number, number][]
): [number, number][] {
  return coords.map(([lng, lat]) => [lat, lng]);
}
