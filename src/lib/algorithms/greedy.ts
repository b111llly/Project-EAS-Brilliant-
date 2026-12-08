import type { Matrix, Trace } from '@/lib/types';

export type GreedyResult = {
  order: number[];
  totalM: number;
  trace: Trace[];
};

export function validateMatrix(matrix: Matrix): void {
  const n = matrix.length;
  if (
    n < 2 ||
    matrix.some(
      (r) =>
        r.length !== n ||
        r.some((v) => v !== null && (!Number.isFinite(v) || v < 0))
    )
  ) {
    throw new Error('Matriks tidak valid');
  }
}

/**
 * Greedy Nearest Neighbor
 * Kompleksitas waktu: O(n^2)
 * Kompleksitas ruang: O(n) kerja, O(n^2) termasuk trace penuh
 * Catatan: Heuristik lokal, tidak menjamin optimum global.
 */
export function greedy(matrix: Matrix): GreedyResult {
  validateMatrix(matrix);
  const n = matrix.length;
  const remaining = new Set(Array.from({ length: n - 1 }, (_, i) => i + 1));
  const order = [0];
  const trace: Trace[] = [];
  let current = 0;
  let totalM = 0;

  while (remaining.size) {
    let chosen = -1;
    let best = Infinity;
    const candidates = [...remaining].map((index) => ({
      index,
      distanceM: matrix[current][index],
    }));

    for (const { index, distanceM } of candidates) {
      if (
        distanceM !== null &&
        (distanceM < best || (distanceM === best && index < chosen))
      ) {
        best = distanceM;
        chosen = index;
      }
    }

    if (chosen === -1) {
      throw new Error('Greedy: tujuan tersisa tidak terjangkau');
    }

    trace.push({ from: current, candidates, chosen });
    order.push(chosen);
    remaining.delete(chosen);
    totalM += best;
    current = chosen;
  }

  return { order, totalM, trace };
}
