'use client';

import { Download, Info } from 'lucide-react';
import type { DataSource, RouteResult, Stop } from '@/lib/types';
import { compareRoutes } from '@/lib/algorithms/ordered';
import { formatDuration, formatKm } from '@/lib/routing/validation';

type RouteSummaryProps = {
  dataSource: DataSource;
  stops: Stop[];
  orderedResult: RouteResult | null;
  greedyResult: RouteResult | null;
  onExportJson: () => void;
};

function getStopLabel(stops: Stop[], id: string): string {
  const idx = stops.findIndex((s) => s.id === id);
  if (idx === -1) return id;
  const prefix = idx === 0 ? 'S' : String(idx);
  return `[${prefix}] ${stops[idx].label}`;
}

function ResultCard({
  title,
  badgeClass,
  borderClass,
  result,
  stops,
}: {
  title: string;
  badgeClass: string;
  borderClass: string;
  result: RouteResult;
  stops: Stop[];
}) {
  return (
    <div className={`rounded-xl border-2 bg-white dark:bg-slate-900 p-4 shadow-sm ${borderClass}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeClass}`}
        >
          {title}
        </span>
        <div className="text-right">
          <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
            {formatKm(result.totalDistanceM)}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Estimasi {formatDuration(result.totalDurationS)} (
            {Math.round(result.totalDistanceM).toLocaleString('id-ID')} m)
          </p>
        </div>
      </div>

      {/* Urutan kunjungan */}
      <div className="mb-3 rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Urutan kunjungan: </span>
        <span className="font-medium text-slate-900 dark:text-slate-100">
          {result.order.map((id) => getStopLabel(stops, id)).join(' → ')}
        </span>
      </div>

      {/* Tabel ruas */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
              <th className="py-1.5 pr-2 font-semibold">Ruas</th>
              <th className="py-1.5 pr-2 font-semibold">Dari → Ke</th>
              <th className="py-1.5 pr-2 text-right font-semibold">Jarak</th>
              <th className="py-1.5 text-right font-semibold">Durasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {result.legs.map((leg, i) => (
              <tr key={`${leg.fromId}-${leg.toId}-${i}`}>
                <td className="py-1.5 pr-2 font-semibold text-slate-500 dark:text-slate-400">
                  #{i + 1}
                </td>
                <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-200">
                  {getStopLabel(stops, leg.fromId)} →{' '}
                  {getStopLabel(stops, leg.toId)}
                </td>
                <td className="py-1.5 pr-2 text-right font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {formatKm(leg.distanceM)}
                </td>
                <td className="py-1.5 text-right text-slate-600 dark:text-slate-400">
                  {formatDuration(leg.durationS)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RouteSummary({
  dataSource,
  stops,
  orderedResult,
  greedyResult,
  onExportJson,
}: RouteSummaryProps) {
  if (!orderedResult && !greedyResult) {
    return null;
  }

  const comparison =
    orderedResult && greedyResult
      ? compareRoutes(
          orderedResult.totalDistanceM,
          greedyResult.totalDistanceM
        )
      : null;

  return (
    <section aria-label="Ringkasan hasil rute" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Hasil Perhitungan Rute
          </h2>
          {dataSource === 'demo' && (
            <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-950">
              DEMO DATA
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-950"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Ekspor JSON
        </button>
      </div>

      {/* Banner Perbandingan */}
      {comparison && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            comparison.greedyShorter
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : comparison.greedyLonger
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100'
          }`}
        >
          <p className="font-bold">
            {comparison.greedyShorter
              ? `Greedy menghemat ${formatKm(comparison.diffM)} (${
                  comparison.savingPercent !== null
                    ? `${comparison.savingPercent.toFixed(2)}%`
                    : 'N/A'
                }) dibanding Sesuai Urutan.`
              : comparison.greedyLonger
                ? `Greedy lebih panjang ${formatKm(Math.abs(comparison.diffM))} (${
                    comparison.savingPercent !== null
                      ? `${comparison.savingPercent.toFixed(2)}%`
                      : 'N/A'
                  }) dibanding Sesuai Urutan. Greedy Nearest Neighbor adalah heuristik lokal dan tidak menjamin optimum global.`
                : 'Kedua mode menghasilkan total jarak yang sama.'}
          </p>
        </div>
      )}

      {/* Kartu Hasil */}
      <div
        className={`grid gap-4 ${
          orderedResult && greedyResult ? 'lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {orderedResult && (
          <ResultCard
            title="Mode Sesuai Urutan (Biru)"
            badgeClass="bg-blue-100 text-blue-800"
            borderClass="border-blue-300"
            result={orderedResult}
            stops={stops}
          />
        )}
        {greedyResult && (
          <ResultCard
            title="Mode Greedy Nearest Neighbor (Jingga)"
            badgeClass="bg-orange-100 text-orange-800"
            borderClass="border-orange-300"
            result={greedyResult}
            stops={stops}
          />
        )}
      </div>

      {/* Catatan Akademik OSRM Fastest vs Shortest */}
      <div className="flex items-start gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <p>
          <strong>Catatan Routing Engine:</strong> Jarak utama adalah jarak rute
          jalan nyata (bukan garis lurus). Profil mobil OSRM mencari{' '}
          <em>rute tercepat</em> (berdasarkan waktu tempuh jalan), sehingga
          tidak selalu merupakan rute dengan jarak geometris terpendek. Greedy
          Nearest Neighbor memilih tujuan terdekat secara lokal di setiap
          langkah (kompleksitas O(n²)) dan tidak menjamin optimum global.
        </p>
      </div>
    </section>
  );
}
