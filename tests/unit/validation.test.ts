import { describe, expect, test } from 'vitest';
import {
  formatKm,
  geoJsonToLatLng,
  matrixRequestSchema,
} from '@/lib/routing/validation';

describe('Validasi Input & Konversi Koordinat', () => {
  // T10: Geometri [lng, lat] dibalik menjadi [lat, lng]
  test('T10: geoJsonToLatLng membalik [lng, lat] ke [lat, lng]', () => {
    const input: [number, number][] = [
      [112.7953, -7.2823],
      [112.7937, -7.2758],
    ];
    expect(geoJsonToLatLng(input)).toEqual([
      [-7.2823, 112.7953],
      [-7.2758, 112.7937],
    ]);
  });

  // T11: Total dan pembulatan meter -> km 2 desimal
  test('T11: formatKm memformat meter tepat ke kilometer dua desimal', () => {
    expect(formatKm(4000)).toBe('4.00 km');
    expect(formatKm(1234.5)).toBe('1.23 km');
    expect(formatKm(0)).toBe('0.00 km');
  });

  // T17: Batas 10 tujuan (11 titik total), minimal 3 titik, koordinat invalid, duplikat
  test('T17: validasi jumlah titik 3..11, koordinat valid, dan tolak duplikat', () => {
    // Kurang dari 3 titik
    expect(
      matrixRequestSchema.safeParse({
        stops: [
          { id: '1', label: 'A', lat: -7.28, lng: 112.79 },
          { id: '2', label: 'B', lat: -7.29, lng: 112.8 },
        ],
      }).success
    ).toBe(false);

    // Lebih dari 11 titik
    const twelveStops = Array.from({ length: 12 }, (_, i) => ({
      id: `s-${i}`,
      label: `Stop ${i}`,
      lat: -7.2 + i * 0.01,
      lng: 112.7 + i * 0.01,
    }));
    expect(matrixRequestSchema.safeParse({ stops: twelveStops }).success).toBe(
      false
    );

    // Koordinat di luar rentang
    expect(
      matrixRequestSchema.safeParse({
        stops: [
          { id: '1', label: 'A', lat: -95, lng: 112.79 },
          { id: '2', label: 'B', lat: -7.29, lng: 112.8 },
          { id: '3', label: 'C', lat: -7.3, lng: 112.81 },
        ],
      }).success
    ).toBe(false);

    // Duplikat koordinat identik
    expect(
      matrixRequestSchema.safeParse({
        stops: [
          { id: '1', label: 'A', lat: -7.28, lng: 112.79 },
          { id: '2', label: 'B', lat: -7.28, lng: 112.79 },
          { id: '3', label: 'C', lat: -7.3, lng: 112.81 },
        ],
      }).success
    ).toBe(false);

    // Valid 3 titik
    expect(
      matrixRequestSchema.safeParse({
        stops: [
          { id: '1', label: 'A', lat: -7.28, lng: 112.79 },
          { id: '2', label: 'B', lat: -7.29, lng: 112.8 },
          { id: '3', label: 'C', lat: -7.3, lng: 112.81 },
        ],
      }).success
    ).toBe(true);
  });
});
