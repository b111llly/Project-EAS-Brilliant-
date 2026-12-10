import { describe, expect, it } from 'vitest';
import { buildGpxContent, estimateFuelCost } from '@/lib/routing/exportAndCost';
import type { RouteResult, Stop } from '@/lib/types';

describe('estimateFuelCost', () => {
  it('computes liters and IDR cost accurately', () => {
    const res = estimateFuelCost(24000, 12, 10000);
    expect(res.liters).toBeCloseTo(2);
    expect(res.costIdr).toBe(20000);
  });

  it('returns zero for non-positive distance or efficiency', () => {
    expect(estimateFuelCost(0, 12, 10000)).toEqual({ liters: 0, costIdr: 0 });
    expect(estimateFuelCost(5000, 0, 10000)).toEqual({ liters: 0, costIdr: 0 });
  });
});

describe('buildGpxContent', () => {
  it('generates valid GPX 1.1 XML with escaped labels', () => {
    const stops: Stop[] = [
      { id: 'a', label: 'Start & Co', lat: -7.28, lng: 112.79 },
      { id: 'b', label: 'End <1>', lat: -7.29, lng: 112.80 },
    ];
    const result: RouteResult = {
      mode: 'ordered',
      order: ['a', 'b'],
      legs: [],
      totalDistanceM: 1500,
      totalDurationS: 180,
      trace: [],
    };
    const gpx = buildGpxContent(stops, result, 'Test Route');
    expect(gpx).toContain('<gpx version="1.1"');
    expect(gpx).toContain('<name>[S] Start &amp; Co</name>');
    expect(gpx).toContain('<name>[1] End &lt;1&gt;</name>');
    expect(gpx).toContain('<rtept lat="-7.28" lon="112.79">');
  });
});
