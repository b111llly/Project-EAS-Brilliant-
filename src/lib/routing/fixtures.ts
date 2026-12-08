import type { Leg, Matrix, Mode, RouteResult, Stop, WeightedGraph } from '@/lib/types';
import { dijkstra } from '@/lib/algorithms/dijkstra';
import { greedy } from '@/lib/algorithms/greedy';
import { ordered } from '@/lib/algorithms/ordered';

/**
 * Fixture Graph Contoh Blueprint (Bagian 6.3 & 7):
 * S-A = 4000m, S-B = 1000m, B-A = 3000m, B-C = 2000m, C-A = 1000m (dua arah).
 * Ordered S->A->B->C = 4000 + 3000 + 2000 = 9000 m.
 * Greedy  S->B->C->A = 1000 + 2000 + 1000 = 4000 m (hemat 5000 m / 55.56%).
 */
export const BLUEPRINT_DEMO_GRAPH: WeightedGraph = {
  nodes: [
    { id: 'S', label: 'S (Awal)', x: 100, y: 180 },
    { id: 'A', label: 'A (Tujuan 1)', x: 460, y: 90 },
    { id: 'B', label: 'B (Tujuan 2)', x: 240, y: 290 },
    { id: 'C', label: 'C (Tujuan 3)', x: 430, y: 260 },
  ],
  edges: [
    { from: 'S', to: 'A', weight: 4000 },
    { from: 'S', to: 'B', weight: 1000 },
    { from: 'B', to: 'A', weight: 3000 },
    { from: 'B', to: 'C', weight: 2000 },
    { from: 'C', to: 'A', weight: 1000 },
  ],
};

export const BLUEPRINT_DEMO_STOPS: Stop[] = [
  { id: 'S', label: 'S (Titik Awal)', lat: -7.281, lng: 112.795 },
  { id: 'A', label: 'A (Tujuan 1)', lat: -7.265, lng: 112.815 },
  { id: 'B', label: 'B (Tujuan 2)', lat: -7.288, lng: 112.799 },
  { id: 'C', label: 'C (Tujuan 3)', lat: -7.274, lng: 112.811 },
];

/**
 * Fixture Graph Lab dengan siklus dan node terisolasi (uji T13).
 */
export const LAB_CYCLIC_ISOLATED_GRAPH: WeightedGraph = {
  nodes: [
    { id: 'S', label: 'S (ITS)', x: 80, y: 180 },
    { id: 'A', label: 'A (PENS)', x: 220, y: 80 },
    { id: 'B', label: 'B (Keputih)', x: 220, y: 280 },
    { id: 'C', label: 'C (Mulyosari)', x: 380, y: 120 },
    { id: 'D', label: 'D (Kenjeran)', x: 420, y: 270 },
    { id: 'Z', label: 'Z (Terisolasi)', x: 540, y: 180 },
  ],
  edges: [
    { from: 'S', to: 'A', weight: 1200 },
    { from: 'S', to: 'B', weight: 2000 },
    { from: 'A', to: 'B', weight: 1500 },
    { from: 'A', to: 'C', weight: 1800 },
    { from: 'B', to: 'D', weight: 2500 },
    { from: 'C', to: 'D', weight: 1000 },
    { from: 'D', to: 'A', weight: 3000 },
  ],
};

/**
 * Fixture Graph Jawa Timur (DEMO DATA offline, jarak ilustratif antar kota).
 */
export const JATIM_OFFLINE_GRAPH: WeightedGraph = {
  nodes: [
    { id: 'SBY', label: 'Surabaya', x: 260, y: 120 },
    { id: 'GRS', label: 'Gresik', x: 160, y: 80 },
    { id: 'SDA', label: 'Sidoarjo', x: 280, y: 200 },
    { id: 'MJK', label: 'Mojokerto', x: 150, y: 210 },
    { id: 'PAS', label: 'Pasuruan', x: 410, y: 230 },
    { id: 'MLG', label: 'Malang', x: 310, y: 310 },
  ],
  edges: [
    { from: 'SBY', to: 'GRS', weight: 22000 },
    { from: 'SBY', to: 'SDA', weight: 25000 },
    { from: 'SBY', to: 'MJK', weight: 48000 },
    { from: 'GRS', to: 'MJK', weight: 45000 },
    { from: 'SDA', to: 'MJK', weight: 32000 },
    { from: 'SDA', to: 'PAS', weight: 38000 },
    { from: 'SDA', to: 'MLG', weight: 65000 },
    { from: 'PAS', to: 'MLG', weight: 52000 },
    { from: 'MJK', to: 'MLG', weight: 78000 },
  ],
};

/**
 * Hitung matriks jarak antar stop dari fixture graph menggunakan Dijkstra lokal.
 */
export function computeFixtureMatrix(
  graph: WeightedGraph,
  stopIds: string[]
): Matrix {
  return stopIds.map((fromId) => {
    const res = dijkstra(graph, fromId);
    return stopIds.map((toId) => {
      const d = res.distances[toId];
      return Number.isFinite(d) ? d : null;
    });
  });
}

/**
 * Jalankan navigasi offline pada BLUEPRINT_DEMO_GRAPH (mode ordered / greedy).
 */
export function runOfflineFixtureNavigation(
  stops: Stop[],
  mode: Mode,
  graph: WeightedGraph = BLUEPRINT_DEMO_GRAPH
): { result: RouteResult; matrix: Matrix } {
  const stopIds = stops.map((s) => s.id);
  const matrix = computeFixtureMatrix(graph, stopIds);

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const stopMap = new Map(stops.map((s) => [s.id, s]));

  let indexOrder: number[];
  let trace: RouteResult['trace'] = [];
  let matrixTotalM: number;

  if (mode === 'ordered') {
    const res = ordered(matrix);
    indexOrder = res.order;
    matrixTotalM = res.totalM;
  } else {
    const res = greedy(matrix);
    indexOrder = res.order;
    trace = res.trace;
    matrixTotalM = res.totalM;
  }

  const legs: Leg[] = [];
  let totalDistanceM = 0;
  let totalDurationS = 0;

  for (let i = 0; i < indexOrder.length - 1; i++) {
    const fromStop = stops[indexOrder[i]];
    const toStop = stops[indexOrder[i + 1]];
    const dRes = dijkstra(graph, fromStop.id, toStop.id);

    if (dRes.totalDistance === null) {
      throw new Error(
        `Tidak ada jalur pada graph demo dari ${fromStop.label} ke ${toStop.label}`
      );
    }

    // Rekonstruksi koordinat geometri sintetis dari path Dijkstra
    const geometry: [number, number][] = dRes.path.map((nodeId) => {
      const s = stopMap.get(nodeId);
      if (s) return [s.lng, s.lat];
      const n = nodeMap.get(nodeId);
      return n ? [112.79 + n.x * 0.0001, -7.29 + n.y * 0.0001] : [112.795, -7.281];
    });

    // Estimasi kecepatan demo 40 km/jam (~11.11 m/s)
    const durationS = Math.round(dRes.totalDistance / 11.11);
    legs.push({
      fromId: fromStop.id,
      toId: toStop.id,
      distanceM: dRes.totalDistance,
      durationS,
      geometry,
    });
    totalDistanceM += dRes.totalDistance;
    totalDurationS += durationS;
  }

  return {
    matrix,
    result: {
      mode,
      order: indexOrder.map((idx) => stops[idx].id),
      legs,
      totalDistanceM,
      totalDurationS,
      trace,
      matrixTotalM,
    },
  };
}
