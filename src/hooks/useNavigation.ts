'use client';

import { useCallback, useRef, useState } from 'react';
import { useNavigationStore } from '@/store/navigationStore';
import type {
  ApiErrorBody,
  DataSource,
  Leg,
  Matrix,
  Mode,
  RouteResult,
  Stop,
} from '@/lib/types';
import { greedy } from '@/lib/algorithms/greedy';
import { ordered } from '@/lib/algorithms/ordered';
import {
  BLUEPRINT_DEMO_GRAPH,
  BLUEPRINT_DEMO_STOPS,
  runOfflineFixtureNavigation,
} from '@/lib/routing/fixtures';
import { hasDuplicateCoordinates } from '@/lib/routing/validation';

export type ActiveActionMode = 'ordered' | 'greedy' | 'compare';

type CachedLeg = {
  distanceM: number;
  durationS: number;
  geometry: [number, number][];
};

function makePairKey(from: Stop, to: Stop): string {
  return `${from.lat.toFixed(6)},${from.lng.toFixed(6)}->${to.lat.toFixed(6)},${to.lng.toFixed(6)}`;
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function next(): Promise<void> {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await worker(items[idx]);
    }
  }

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => next()
  );
  await Promise.all(workers);
  return results;
}

export function useNavigation() {
  const dataSource = useNavigationStore((s) => s.dataSource);
  const setDataSourceState = useNavigationStore((s) => s.setDataSource);
  const stops = useNavigationStore((s) => s.stops);
  const setStops = useNavigationStore((s) => s.setStops);
  const [addMode, setAddMode] = useState<'start' | 'destination'>('start');
  const [orderedResult, setOrderedResult] = useState<RouteResult | null>(null);
  const [greedyResult, setGreedyResult] = useState<RouteResult | null>(null);
  const [matrix, setMatrix] = useState<Matrix | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<ActiveActionMode | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const legCacheRef = useRef<Map<string, CachedLeg>>(new Map());
  const stopCounterRef = useRef(1);

  const cancelPending = useCallback(() => {
    requestIdRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const invalidateResults = useCallback(() => {
    cancelPending();
    setOrderedResult(null);
    setGreedyResult(null);
    setMatrix(null);
    setWarning(null);
    setError(null);
  }, [cancelPending]);

  const setDataSource = useCallback(
    (source: DataSource) => {
      invalidateResults();
      setDataSourceState(source);
      if (source === 'demo') {
        setStops(BLUEPRINT_DEMO_STOPS);
        setAddMode('destination');
      } else {
        setStops([]);
        setAddMode('start');
      }
    },
    [invalidateResults]
  );

  const loadPreset = useCallback(
    (presetStops: Stop[], source: DataSource = 'online') => {
      invalidateResults();
      setDataSourceState(source);
      setStops(presetStops.map((s) => ({ ...s })));
      setAddMode('destination');
    },
    [invalidateResults]
  );

  const addStop = useCallback(
    (lat: number, lng: number, customLabel?: string) => {
      if (dataSource === 'demo') {
        setError('Mode Demo Offline menggunakan graph fixture tetap. Beralih ke Mode Peta OSM Online untuk menambah titik bebas.');
        return false;
      }

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        setError('Koordinat tidak valid. Latitude harus -90..90 dan Longitude -180..180.');
        return false;
      }

      const id = `stop-${Date.now()}-${stopCounterRef.current++}`;
      const isStart = addMode === 'start' || stops.length === 0;

      let nextStops: Stop[];
      if (isStart) {
        const startStop: Stop = {
          id,
          label: customLabel?.trim() || 'Titik Awal (S)',
          lat,
          lng,
        };
        if (stops.length === 0) {
          nextStops = [startStop];
        } else {
          nextStops = [startStop, ...stops.slice(1)];
        }
      } else {
        if (stops.length >= 11) {
          setError('Maksimal 10 titik tujuan (total 11 titik termasuk awal).');
          return false;
        }
        const destNum = stops.length;
        const destStop: Stop = {
          id,
          label: customLabel?.trim() || `Tujuan ${destNum}`,
          lat,
          lng,
        };
        nextStops = [...stops, destStop];
      }

      if (hasDuplicateCoordinates(nextStops)) {
        setError('Koordinat duplikat identik ditolak. Pilih lokasi yang berbeda.');
        return false;
      }

      invalidateResults();
      setStops(nextStops);
      if (isStart) {
        setAddMode('destination');
      }
      return true;
    },
    [addMode, dataSource, invalidateResults, stops]
  );

  const removeStop = useCallback(
    (id: string) => {
      if (dataSource === 'demo') return;
      invalidateResults();
      setStops((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (next.length === 0) setAddMode('start');
        return next;
      });
    },
    [dataSource, invalidateResults]
  );

  const moveStop = useCallback(
    (index: number, direction: 'up' | 'down') => {
      if (dataSource === 'demo') return;
      // Indeks 0 adalah titik awal, hanya tujuan (1..n) yang diubah urutannya
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (index < 1 || targetIndex < 1 || targetIndex >= stops.length) return;

      invalidateResults();
      setStops((prev) => {
        const next = [...prev];
        [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
        return next;
      });
    },
    [dataSource, invalidateResults, stops.length]
  );

  const resetAll = useCallback(() => {
    invalidateResults();
    setLastAction(null);
    if (dataSource === 'demo') {
      setStops(BLUEPRINT_DEMO_STOPS);
    } else {
      setStops([]);
      setAddMode('start');
    }
  }, [dataSource, invalidateResults]);

  const fetchLegCached = useCallback(
    async (from: Stop, to: Stop, signal: AbortSignal): Promise<Leg> => {
      const key = makePairKey(from, to);
      const cached = legCacheRef.current.get(key);
      if (cached) {
        return {
          fromId: from.id,
          toId: to.id,
          distanceM: cached.distanceM,
          durationS: cached.durationS,
          geometry: cached.geometry,
        };
      }

      const res = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, to }),
        signal,
      });

      const data = (await res.json()) as CachedLeg & Partial<ApiErrorBody>;
      if (!res.ok) {
        throw new Error(
          data.error?.message || `Gagal mengambil rute ruas (${res.status}).`
        );
      }

      legCacheRef.current.set(key, {
        distanceM: data.distanceM,
        durationS: data.durationS,
        geometry: data.geometry,
      });

      return {
        fromId: from.id,
        toId: to.id,
        distanceM: data.distanceM,
        durationS: data.durationS,
        geometry: data.geometry,
      };
    },
    []
  );

  const computeRoute = useCallback(
    async (action: ActiveActionMode) => {
      if (stops.length < 3) {
        setError('Pilih 1 titik awal dan minimal 2 titik tujuan terlebih dahulu.');
        return;
      }

      cancelPending();
      const myReqId = requestIdRef.current;
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setWarning(null);
      setLastAction(action);

      try {
        if (dataSource === 'demo') {
          let nextOrdered: RouteResult | null = null;
          let nextGreedy: RouteResult | null = null;
          let demoMatrix: Matrix | null = null;

          if (action === 'ordered' || action === 'compare') {
            const out = runOfflineFixtureNavigation(
              stops,
              'ordered',
              BLUEPRINT_DEMO_GRAPH
            );
            nextOrdered = out.result;
            demoMatrix = out.matrix;
          }
          if (action === 'greedy' || action === 'compare') {
            const out = runOfflineFixtureNavigation(
              stops,
              'greedy',
              BLUEPRINT_DEMO_GRAPH
            );
            nextGreedy = out.result;
            demoMatrix = out.matrix;
          }

          if (myReqId !== requestIdRef.current) return;
          setMatrix(demoMatrix);
          setOrderedResult(nextOrdered);
          setGreedyResult(nextGreedy);
          setIsLoading(false);
          return;
        }

        // Mode Online: 1) Ambil matriks dari /api/matrix
        const matRes = await fetch('/api/matrix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stops }),
          signal: controller.signal,
        });

        const matData = (await matRes.json()) as {
          distancesM?: Matrix;
          durationsS?: Matrix;
        } & Partial<ApiErrorBody>;

        if (!matRes.ok || !matData.distancesM) {
          throw new Error(
            matData.error?.message ||
              `Gagal mengambil matriks jarak (${matRes.status}).`
          );
        }

        if (myReqId !== requestIdRef.current) return;
        const distancesM = matData.distancesM;
        setMatrix(distancesM);

        // 2) Jalankan algoritma lokal (Ordered &/atau Greedy)
        const buildModeResult = async (mode: Mode): Promise<RouteResult> => {
          let indexOrder: number[];
          let trace: RouteResult['trace'] = [];
          let matrixTotalM: number;

          if (mode === 'ordered') {
            const r = ordered(distancesM);
            indexOrder = r.order;
            matrixTotalM = r.totalM;
          } else {
            const r = greedy(distancesM);
            indexOrder = r.order;
            trace = r.trace;
            matrixTotalM = r.totalM;
          }

          const pairs: { from: Stop; to: Stop }[] = [];
          for (let i = 0; i < indexOrder.length - 1; i++) {
            pairs.push({
              from: stops[indexOrder[i]],
              to: stops[indexOrder[i + 1]],
            });
          }

          // Batasi konkurensi = 2 sesuai blueprint
          const legs = await runWithConcurrency(pairs, 2, ({ from, to }) =>
            fetchLegCached(from, to, controller.signal)
          );

          const totalDistanceM = legs.reduce((acc, l) => acc + l.distanceM, 0);
          const totalDurationS = legs.reduce((acc, l) => acc + l.durationS, 0);

          return {
            mode,
            order: indexOrder.map((idx) => stops[idx].id),
            legs,
            totalDistanceM,
            totalDurationS,
            trace,
            matrixTotalM,
          };
        };

        let nextOrdered: RouteResult | null = null;
        let nextGreedy: RouteResult | null = null;

        if (action === 'ordered' || action === 'compare') {
          nextOrdered = await buildModeResult('ordered');
        }
        if (action === 'greedy' || action === 'compare') {
          nextGreedy = await buildModeResult('greedy');
        }

        if (myReqId !== requestIdRef.current) return;

        // Periksa perbedaan besar antara Table Matrix dan Route Geometry (> 15%)
        const checkDiscrepancy = (res: RouteResult | null) => {
          if (!res || !res.matrixTotalM || res.matrixTotalM === 0) return false;
          const diffRatio =
            Math.abs(res.totalDistanceM - res.matrixTotalM) / res.matrixTotalM;
          return diffRatio > 0.15;
        };

        if (checkDiscrepancy(nextOrdered) || checkDiscrepancy(nextGreedy)) {
          setWarning(
            'Terdapat perbedaan signifikan (>15%) antara estimasi OSRM Table dan geometri OSRM Route. Jarak akhir menggunakan hasil Route; hasil Greedy adalah heuristik lokal, bukan optimum global.'
          );
        }

        setOrderedResult(nextOrdered);
        setGreedyResult(nextGreedy);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        if (myReqId !== requestIdRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memproses rute.'
        );
      } finally {
        if (myReqId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [cancelPending, dataSource, fetchLegCached, stops]
  );

  const exportJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dataSource,
      stops,
      orderedResult,
      greedyResult,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multiroute-${dataSource}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [dataSource, greedyResult, orderedResult, stops]);

  const canCompute = stops.length >= 3 && !isLoading;

  return {
    dataSource,
    setDataSource,
    stops,
    addMode,
    setAddMode,
    addStop,
    removeStop,
    moveStop,
    resetAll,
    loadPreset,
    computeRoute,
    canCompute,
    isLoading,
    error,
    warning,
    lastAction,
    matrix,
    orderedResult,
    greedyResult,
    exportJson,
  };
}
