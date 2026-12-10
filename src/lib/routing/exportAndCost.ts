import type { RouteResult, Stop } from '@/lib/types';

export type FuelEstimate = {
  liters: number;
  costIdr: number;
};

/**
 * Menghitung estimasi kebutuhan BBM (liter) dan biaya (IDR) berdasarkan jarak tempuh.
 */
export function estimateFuelCost(
  distanceM: number,
  kmPerLiter: number,
  pricePerLiter: number
): FuelEstimate {
  if (distanceM <= 0 || kmPerLiter <= 0 || pricePerLiter < 0) {
    return { liters: 0, costIdr: 0 };
  }
  const distanceKm = distanceM / 1000;
  const liters = distanceKm / kmPerLiter;
  const costIdr = Math.round(liters * pricePerLiter);
  return { liters, costIdr };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Menghasilkan konten file GPX 1.1 dari hasil rute untuk diekspor ke perangkat GPS/peta.
 */
export function buildGpxContent(
  stops: Stop[],
  result: RouteResult,
  routeName = 'MultiRoute'
): string {
  const stopMap = new Map(stops.map((s) => [s.id, s]));
  const orderedStops = result.order
    .map((id) => stopMap.get(id))
    .filter((s): s is Stop => Boolean(s));

  const waypoints = orderedStops
    .map(
      (s, idx) =>
        `  <wpt lat="${s.lat}" lon="${s.lng}">\n    <name>${escapeXml(
          `[${idx === 0 ? 'S' : idx}] ${s.label}`
        )}</name>\n  </wpt>`
    )
    .join('\n');

  const routePoints = orderedStops
    .map(
      (s) =>
        `      <rtept lat="${s.lat}" lon="${s.lng}">\n        <name>${escapeXml(
          s.label
        )}</name>\n      </rtept>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="MultiRoute" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${escapeXml(routeName)}</name>
  </metadata>
${waypoints}
  <rte>
    <name>${escapeXml(routeName)}</name>
${routePoints}
  </rte>
</gpx>
`;
}
