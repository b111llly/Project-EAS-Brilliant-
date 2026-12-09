import type { OptimizationPreference } from '@/store/navigationStore';

export type OptimizedSegment = {
  fromIndex: number;
  toIndex: number;
  distanceMeters: number;
  durationSeconds: number;
  fuelLiters: number;
  fuelCostIdr: number;
  avgSpeedKmh: number;
};

export type OptimizedRouteResult = {
  preference: OptimizationPreference;
  algorithmName: string;
  order: number[];
  segments: OptimizedSegment[];
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  totalFuelLiters: number;
  totalFuelCostIdr: number;
};

export type OptimizationWeights = {
  distance: number; // default 0.35
  duration: number; // default 0.35
  cost: number; // default 0.30
};

export const PREFERENCE_META: Record<
  OptimizationPreference,
  {
    label: string;
    algorithm: string;
    description: string;
  }
> = {
  shortest: {
    label: 'Shortest Route',
    algorithm: 'Greedy Nearest Neighbor (Distance Matrix)',
    description:
      'Meminimalkan total jarak tempuh (km) dengan selalu memilih titik terdekat berikutnya.',
  },
  fastest: {
    label: 'Fastest Route',
    algorithm: 'Greedy Nearest Neighbor (Duration Matrix)',
    description:
      'Meminimalkan total waktu tempuh (menit) berdasarkan estimasi durasi perjalanan OSRM.',
  },
  eco: {
    label: 'Eco Route',
    algorithm: 'Greedy Nearest Neighbor (Fuel Consumption Model)',
    description:
      'Meminimalkan konsumsi BBM (liter) dengan memperhitungkan jarak dan efisiensi kecepatan rata-rata.',
  },
  balanced: {
    label: 'Balanced Route',
    algorithm: 'Weighted Multi-Criteria Greedy (Min-Max Normalized)',
    description:
      'Mengombinasikan jarak, waktu tempuh, dan biaya BBM menggunakan normalisasi Min-Max berbobot.',
  },
};

// Estimasi konsumsi BBM (liter) per segmen berdasarkan jarak & kecepatan rata-rata
export function estimateSegmentFuelLiters(
  distanceMeters: number,
  durationSeconds: number,
  baseKmPerLiter: number
): { fuelLiters: number; avgSpeedKmh: number } {
  const distanceKm = Math.max(0, distanceMeters) / 1000;
  if (distanceKm === 0) {
    return { fuelLiters: 0, avgSpeedKmh: 0 };
  }

  const hours = Math.max(durationSeconds, 1) / 3600;
  const avgSpeedKmh = distanceKm / hours;

  // Faktor efisiensi: paling irit di rentang 45-70 km/jam, lebih boros saat macet (<25 km/jam) atau ngebut (>90 km/jam)
  let efficiencyFactor = 1.0;
  if (avgSpeedKmh < 25) {
    efficiencyFactor = 1.28;
  } else if (avgSpeedKmh < 45) {
    efficiencyFactor = 1.1;
  } else if (avgSpeedKmh > 90) {
    efficiencyFactor = 1.18;
  }

  const effectiveKmPerL = Math.max(baseKmPerLiter / efficiencyFactor, 1);
  const fuelLiters = distanceKm / effectiveKmPerL;
  return { fuelLiters, avgSpeedKmh };
}

// Hitung rute optimal sesuai preference yang dipilih
export function solveOptimizedRoute(params: {
  distanceMatrix: number[][];
  durationMatrix: number[][];
  preference: OptimizationPreference;
  fuelPricePerLiter: number;
  baseKmPerLiter: number;
  weights?: OptimizationWeights;
}): OptimizedRouteResult {
  const {
    distanceMatrix,
    durationMatrix,
    preference,
    fuelPricePerLiter,
    baseKmPerLiter,
    weights = { distance: 0.35, duration: 0.35, cost: 0.3 },
  } = params;

  const n = distanceMatrix.length;
  if (n < 2) {
    throw new Error('Minimal dibutuhkan 2 titik untuk optimasi rute.');
  }

  // Hitung matriks konsumsi BBM & biaya untuk semua pasangan titik
  const fuelMatrix: number[][] = Array.from({ length: n }, () =>
    Array(n).fill(0)
  );
  const costMatrix: number[][] = Array.from({ length: n }, () =>
    Array(n).fill(0)
  );
  const speedMatrix: number[][] = Array.from({ length: n }, () =>
    Array(n).fill(0)
  );

  let maxDist = 1;
  let maxDur = 1;
  let maxCost = 1;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const d = distanceMatrix[i]?.[j] ?? 0;
      const t = durationMatrix[i]?.[j] ?? 0;
      const { fuelLiters, avgSpeedKmh } = estimateSegmentFuelLiters(
        d,
        t,
        baseKmPerLiter
      );
      const cost = fuelLiters * fuelPricePerLiter;

      fuelMatrix[i][j] = fuelLiters;
      costMatrix[i][j] = cost;
      speedMatrix[i][j] = avgSpeedKmh;

      if (d > maxDist) maxDist = d;
      if (t > maxDur) maxDur = t;
      if (cost > maxCost) maxCost = cost;
    }
  }

  // Tentukan skor biaya antar node (i -> j) sesuai preference
  function edgeScore(i: number, j: number): number {
    if (preference === 'shortest') return distanceMatrix[i][j];
    if (preference === 'fastest') return durationMatrix[i][j];
    if (preference === 'eco') return fuelMatrix[i][j];

    // Balanced: normalisasi Min-Max sederhana [0..1] lalu dikalikan bobot
    const normDist = distanceMatrix[i][j] / maxDist;
    const normDur = durationMatrix[i][j] / maxDur;
    const normCost = costMatrix[i][j] / maxCost;
    return (
      weights.distance * normDist +
      weights.duration * normDur +
      weights.cost * normCost
    );
  }

  const visited = new Set<number>([0]);
  const order: number[] = [0];
  let current = 0;

  while (visited.size < n) {
    let bestNext = -1;
    let bestScore = Infinity;

    for (let j = 1; j < n; j++) {
      if (visited.has(j)) continue;
      const score = edgeScore(current, j);
      if (score < bestScore) {
        bestScore = score;
        bestNext = j;
      }
    }

    if (bestNext === -1) break;
    visited.add(bestNext);
    order.push(bestNext);
    current = bestNext;
  }

  const segments: OptimizedSegment[] = [];
  let totalDistanceMeters = 0;
  let totalDurationSeconds = 0;
  let totalFuelLiters = 0;
  let totalFuelCostIdr = 0;

  for (let idx = 0; idx < order.length - 1; idx++) {
    const fromIndex = order[idx];
    const toIndex = order[idx + 1];
    const distanceMeters = distanceMatrix[fromIndex][toIndex];
    const durationSeconds = durationMatrix[fromIndex][toIndex];
    const fuelLiters = fuelMatrix[fromIndex][toIndex];
    const fuelCostIdr = costMatrix[fromIndex][toIndex];
    const avgSpeedKmh = speedMatrix[fromIndex][toIndex];

    segments.push({
      fromIndex,
      toIndex,
      distanceMeters,
      durationSeconds,
      fuelLiters,
      fuelCostIdr,
      avgSpeedKmh,
    });

    totalDistanceMeters += distanceMeters;
    totalDurationSeconds += durationSeconds;
    totalFuelLiters += fuelLiters;
    totalFuelCostIdr += fuelCostIdr;
  }

  return {
    preference,
    algorithmName: PREFERENCE_META[preference].algorithm,
    order,
    segments,
    totalDistanceMeters,
    totalDurationSeconds,
    totalFuelLiters,
    totalFuelCostIdr,
  };
}
