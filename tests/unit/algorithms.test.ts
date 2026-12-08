import { describe, expect, test } from 'vitest';
import { greedy } from '@/lib/algorithms/greedy';
import { compareRoutes, ordered } from '@/lib/algorithms/ordered';
import { dijkstra } from '@/lib/algorithms/dijkstra';
import { bfs } from '@/lib/algorithms/bfs';
import { dfs } from '@/lib/algorithms/dfs';
import { postorder, preorder } from '@/lib/algorithms/tree';
import {
  BLUEPRINT_DEMO_GRAPH,
  BLUEPRINT_DEMO_STOPS,
  LAB_CYCLIC_ISOLATED_GRAPH,
  runOfflineFixtureNavigation,
} from '@/lib/routing/fixtures';

describe('Algoritma Ordered & Greedy Nearest Neighbor', () => {
  // T02: Matriks contoh 4x4 (Ordered 9000 m, Greedy 4000 m)
  test('T02: matriks contoh 4x4 menghasilkan Ordered 9000m dan Greedy 4000m', () => {
    const m = [
      [0, 4000, 1000, 3000],
      [4000, 0, 3000, 1000],
      [1000, 3000, 0, 2000],
      [3000, 1000, 2000, 0],
    ];
    const ord = ordered(m);
    const grd = greedy(m);

    expect(ord.order).toEqual([0, 1, 2, 3]);
    expect(ord.totalM).toBe(9000);
    expect(grd.order).toEqual([0, 2, 3, 1]);
    expect(grd.totalM).toBe(4000);
    expect(grd.trace).toHaveLength(3);

    const cmp = compareRoutes(ord.totalM, grd.totalM);
    expect(cmp.diffM).toBe(5000);
    expect(cmp.savingPercent).toBeCloseTo(55.5556, 3);
    expect(cmp.greedyShorter).toBe(true);
  });

  // T03: Jarak seri -> indeks input terkecil dipilih
  test('T03: jarak seri memilih indeks masukan terkecil', () => {
    const m = [
      [0, 1000, 1000, 2000],
      [1000, 0, 500, 500],
      [1000, 500, 0, 500],
      [2000, 500, 500, 0],
    ];
    const grd = greedy(m);
    expect(grd.order).toEqual([0, 1, 2, 3]);
  });

  // T04: Matriks asimetris -> arah biaya tidak dibalik
  test('T04: matriks berarah asimetris menjaga arah biaya', () => {
    const m = [
      [0, 500, 2000],
      [9000, 0, 100],
      [100, 9000, 0],
    ];
    const ord = ordered(m);
    const grd = greedy(m);
    expect(ord.totalM).toBe(600);
    expect(grd.order).toEqual([0, 1, 2]);
    expect(grd.totalM).toBe(600);
  });

  // T05: Null, kandidat lain tersedia -> pilih kandidat terjangkau
  test('T05: melewati kandidat null jika kandidat lain terjangkau', () => {
    const m = [
      [0, null, 500],
      [500, 0, 500],
      [500, 700, 0],
    ];
    const grd = greedy(m);
    expect(grd.order).toEqual([0, 2, 1]);
    expect(grd.totalM).toBe(1200);
  });

  // T06: Semua kandidat null -> error, tidak klaim selesai
  test('T06: semua kandidat null melempar error', () => {
    const m = [
      [0, null, null],
      [100, 0, 100],
      [100, 100, 0],
    ];
    expect(() => greedy(m)).toThrow('tidak terjangkau');
    expect(() => ordered(m)).toThrow('tidak terjangkau');
  });

  // T07: Bobot negatif, NaN, dimensi salah -> ditolak
  test('T07: menolak bobot negatif, NaN, dan dimensi tidak persegi', () => {
    expect(() => greedy([[0, -10], [10, 0]])).toThrow('Matriks tidak valid');
    expect(() => greedy([[0, Number.NaN], [10, 0]])).toThrow('Matriks tidak valid');
    expect(() => greedy([[0, 10], [10]])).toThrow('Matriks tidak valid');
  });

  // T12: Greedy lebih panjang -> selisih negatif dijelaskan
  test('T12: perbandingan menangani kasus Greedy lebih panjang dari Ordered', () => {
    const cmp = compareRoutes(5000, 6000);
    expect(cmp.diffM).toBe(-1000);
    expect(cmp.savingPercent).toBeCloseTo(-20, 2);
    expect(cmp.greedyLonger).toBe(true);
  });

  // T18: Dua titik tersnap sama -> jarak 0 sah, persentase aman (null/N/A)
  test('T18: jarak 0 sah dan pembagian dengan 0 aman', () => {
    const m = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    const ord = ordered(m);
    const grd = greedy(m);
    expect(ord.totalM).toBe(0);
    expect(grd.totalM).toBe(0);
    const cmp = compareRoutes(ord.totalM, grd.totalM);
    expect(cmp.savingPercent).toBeNull();
  });
});

describe('Algoritma EAS: Dijkstra, BFS, DFS, Tree & Offline Fixture', () => {
  // T13: Dijkstra pada graph siklik & node terisolasi
  test('T13: Dijkstra menghitung jarak benar pada graph siklik dan unreachable pada node terisolasi', () => {
    const resReachable = dijkstra(LAB_CYCLIC_ISOLATED_GRAPH, 'S', 'D');
    expect(resReachable.totalDistance).toBe(4000); // S->A(1200)->C(1800)->D(1000) = 4000
    expect(resReachable.path).toEqual(['S', 'A', 'C', 'D']);

    const resIsolated = dijkstra(LAB_CYCLIC_ISOLATED_GRAPH, 'S', 'Z');
    expect(resIsolated.totalDistance).toBeNull();
    expect(resIsolated.path).toEqual([]);
  });

  test('BFS dan DFS + Tree Preorder/Postorder pada graph blueprint', () => {
    const bfsRes = bfs(BLUEPRINT_DEMO_GRAPH, 'S', 'A');
    expect(bfsRes.path).toEqual(['S', 'A']);
    expect(preorder(bfsRes.tree, 'S')[0]).toBe('S');
    expect(postorder(bfsRes.tree, 'S').at(-1)).toBe('S');

    const dfsRes = dfs(LAB_CYCLIC_ISOLATED_GRAPH, 'S');
    expect(dfsRes.order).not.toContain('Z');
    expect(new Set(dfsRes.order).size).toBe(dfsRes.order.length);
  });

  test('Offline fixture navigation menghasilkan Ordered 9000m dan Greedy 4000m', () => {
    const ord = runOfflineFixtureNavigation(BLUEPRINT_DEMO_STOPS, 'ordered');
    const grd = runOfflineFixtureNavigation(BLUEPRINT_DEMO_STOPS, 'greedy');
    expect(ord.result.totalDistanceM).toBe(9000);
    expect(grd.result.totalDistanceM).toBe(4000);
  });
});
