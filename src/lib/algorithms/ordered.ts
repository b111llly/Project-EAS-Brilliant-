import type { Matrix } from '@/lib/types';
import { validateMatrix } from './greedy';

export type OrderedResult = {
  order: number[];
  totalM: number;
};

/**
 * Mode Sesuai Urutan Masukan (Ordered)
 * Urutan = [0, 1, ..., n-1]
 * Kompleksitas waktu: O(n)
 * Kompleksitas ruang: O(n)
 */
export function ordered(matrix: Matrix): OrderedResult {
  validateMatrix(matrix);
  const n = matrix.length;
  const order = Array.from({ length: n }, (_, i) => i);
  let totalM = 0;

  for (let i = 0; i < n - 1; i++) {
    const from = order[i];
    const to = order[i + 1];
    const dist = matrix[from][to];
    if (dist === null) {
      throw new Error(
        `Ruas tidak terjangkau dari titik indeks ${from} ke indeks ${to}`
      );
    }
    totalM += dist;
  }

  return { order, totalM };
}

/**
 * Hitung perbandingan antara Ordered dan Greedy.
 * Rumus: (ordered - greedy) / ordered * 100%
 * Jika ordered === 0, persentase = null (tampilkan N/A).
 * Jika negatif, berarti Greedy menghasilkan rute lebih panjang.
 */
export function compareRoutes(orderedDistanceM: number, greedyDistanceM: number) {
  const diffM = orderedDistanceM - greedyDistanceM;
  const savingPercent =
    orderedDistanceM === 0 ? null : (diffM / orderedDistanceM) * 100;
  return {
    diffM,
    savingPercent,
    greedyShorter: diffM > 0,
    greedyLonger: diffM < 0,
    equal: diffM === 0,
  };
}
