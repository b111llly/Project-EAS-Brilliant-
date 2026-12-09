'use client';

import type { RouteResult, Stop } from '@/lib/types';
import { formatKm } from '@/lib/routing/validation';

type GreedyTraceProps = {
  greedyResult: RouteResult | null;
  stops: Stop[];
};

// Helper untuk bikin label titik (S untuk titik awal, angka untuk tujuan)
function labelOf(stops: Stop[], index: number): string {
  const s = stops[index];
  if (!s) return `#${index}`;
  const prefix = index === 0 ? 'S' : String(index);
  return `[${prefix}] ${s.label}`;
}

// Komponen untuk menampilkan urutan langkah algoritma Greedy Nearest Neighbor
export function GreedyTrace({ greedyResult, stops }: GreedyTraceProps) {
  if (!greedyResult || greedyResult.trace.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Jejak langkah algoritma Greedy Nearest Neighbor"
      className="rounded-xl border border-orange-200 bg-white dark:bg-slate-900 p-4 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Jejak Langkah Greedy Nearest Neighbor
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Keputusan diambil berdasarkan matriks jarak (Table / Dijkstra
            fixture). Jika jarak seri, indeks masukan terkecil dipilih.
          </p>
        </div>
        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-900">
          O(n²) Waktu
        </span>
      </div>

      <ol className="space-y-2.5">
        {greedyResult.trace.map((step, idx) => (
          <li
            key={idx}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 p-3 text-xs"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-900 dark:text-slate-100">
                Langkah {idx + 1}: Dari {labelOf(stops, step.from)}
              </span>
              <span className="rounded-md bg-orange-600 px-2 py-0.5 font-bold text-white">
                Terpilih → {labelOf(stops, step.chosen)}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {step.candidates.map((cand) => {
                const isChosen = cand.index === step.chosen;
                return (
                  <span
                    key={cand.index}
                    className={`rounded-md border px-2 py-1 font-mono text-[11px] ${
                      isChosen
                        ? 'border-orange-500 bg-orange-100 font-bold text-orange-950'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {labelOf(stops, cand.index)}:{' '}
                    {cand.distanceM === null
                      ? 'Tak terjangkau'
                      : formatKm(cand.distanceM)}
                  </span>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
