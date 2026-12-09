'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { TraversalStep, WeightedGraph } from '@/lib/types';
import {
  BLUEPRINT_DEMO_GRAPH,
  JATIM_OFFLINE_GRAPH,
  LAB_CYCLIC_ISOLATED_GRAPH,
} from '@/lib/routing/fixtures';
import { dijkstra } from '@/lib/algorithms/dijkstra';
import { bfs } from '@/lib/algorithms/bfs';
import { dfs } from '@/lib/algorithms/dfs';
import { postorder, preorder } from '@/lib/algorithms/tree';

type LabAlgorithm = 'dijkstra' | 'bfs' | 'dfs';

const GRAPH_PRESETS: { id: string; name: string; graph: WeightedGraph }[] = [
  {
    id: 'blueprint',
    name: 'Fixture Blueprint (S, A, B, C)',
    graph: BLUEPRINT_DEMO_GRAPH,
  },
  {
    id: 'cyclic-isolated',
    name: 'Graph Siklik & Node Terisolasi (Z)',
    graph: LAB_CYCLIC_ISOLATED_GRAPH,
  },
  {
    id: 'jatim-offline',
    name: 'Graph Jawa Timur (DEMO DATA)',
    graph: JATIM_OFFLINE_GRAPH,
  },
];

export function GraphLab() {
  const [presetId, setPresetId] = useState('blueprint');
  const [algo, setAlgo] = useState<LabAlgorithm>('dijkstra');
  const [startId, setStartId] = useState('S');
  const [targetId, setTargetId] = useState('A');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activePreset =
    GRAPH_PRESETS.find((g) => g.id === presetId) ?? GRAPH_PRESETS[0];
  const graph = activePreset.graph;

  // Sinkronkan start/target saat preset berubah
  const validStart = graph.nodes.some((n) => n.id === startId)
    ? startId
    : graph.nodes[0].id;
  const validTarget = graph.nodes.some((n) => n.id === targetId)
    ? targetId
    : graph.nodes[graph.nodes.length - 1].id;

  const computation = useMemo(() => {
    if (algo === 'dijkstra') {
      const res = dijkstra(graph, validStart, validTarget);
      return {
        steps: res.steps,
        path: res.path,
        totalDistance: res.totalDistance,
        order: null as string[] | null,
        preorderList: null as string[] | null,
        postorderList: null as string[] | null,
      };
    }
    if (algo === 'bfs') {
      const res = bfs(graph, validStart, validTarget);
      return {
        steps: res.steps,
        path: res.path,
        totalDistance: null as number | null,
        order: res.order,
        preorderList: preorder(res.tree, validStart),
        postorderList: postorder(res.tree, validStart),
      };
    }
    const res = dfs(graph, validStart, validTarget);
    return {
      steps: res.steps,
      path: res.path,
      totalDistance: null as number | null,
      order: res.order,
      preorderList: preorder(res.tree, validStart),
      postorderList: postorder(res.tree, validStart),
    };
  }, [algo, graph, validStart, validTarget]);

  const clampedStepIdx = Math.min(
    stepIdx,
    Math.max(0, computation.steps.length - 1)
  );
  const currentStep: TraversalStep | undefined =
    computation.steps[clampedStepIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIdx >= computation.steps.length - 1) {
      const timer = setTimeout(() => setIsPlaying(false), 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, computation.steps.length - 1));
    }, 850);
    return () => clearTimeout(timer);
  }, [isPlaying, clampedStepIdx, computation.steps.length]);

  const nodeMap = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, n])),
    [graph]
  );

  const pathEdgeSet = useMemo(() => {
    const set = new Set<string>();
    if (clampedStepIdx < computation.steps.length - 1) return set;
    for (let i = 0; i < computation.path.length - 1; i++) {
      const a = computation.path[i];
      const b = computation.path[i + 1];
      set.add(`${a}-${b}`);
      set.add(`${b}-${a}`);
    }
    return set;
  }, [clampedStepIdx, computation.path, computation.steps.length]);

  const handleChangePreset = (id: string) => {
    const p = GRAPH_PRESETS.find((g) => g.id === id) ?? GRAPH_PRESETS[0];
    setPresetId(id);
    setStartId(p.graph.nodes[0].id);
    setTargetId(p.graph.nodes[1]?.id ?? p.graph.nodes[0].id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleChangeAlgo = (nextAlgo: LabAlgorithm) => {
    setAlgo(nextAlgo);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const frontierLabel =
    algo === 'bfs'
      ? 'Queue (FIFO)'
      : algo === 'dfs'
        ? 'Stack (LIFO)'
        : 'Min-Heap (Priority Queue)';

  const complexityLabel =
    algo === 'dijkstra' ? 'O((V + E) log V)' : 'O(V + E)';

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-6">
      {/* Header Lab */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Laboratorium Algoritma EAS — Graph, Tree, BFS, DFS & Dijkstra
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Visualisasi langkah demi langkah berbasis Adjacency List. Dijkstra
              lokal di sini digunakan untuk pembelajaran dan routing fixture
              offline (bukan mesin internal OSRM).
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
            Kompleksitas: {complexityLabel}
          </span>
        </div>

        {/* Kontrol */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="lab-graph-select"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Pilih Graph Demo
            </label>
            <select
              id="lab-graph-select"
              value={presetId}
              onChange={(e) => handleChangePreset(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              {GRAPH_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lab-algo-select"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Algoritma
            </label>
            <select
              id="lab-algo-select"
              value={algo}
              onChange={(e) => handleChangeAlgo(e.target.value as LabAlgorithm)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              <option value="dijkstra">Dijkstra (Shortest Path Berbobot)</option>
              <option value="bfs">BFS (Queue + Traversal Tree)</option>
              <option value="dfs">DFS (Stack + Traversal Tree)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="lab-start-select"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Node Awal
            </label>
            <select
              id="lab-start-select"
              value={validStart}
              onChange={(e) => {
                setStartId(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lab-target-select"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Node Tujuan
            </label>
            <select
              id="lab-target-select"
              value={validTarget}
              onChange={(e) => {
                setTargetId(e.target.value);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Konten Utama: SVG Graph + Panel Status */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Visualisasi SVG */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Langkah {clampedStepIdx + 1} / {computation.steps.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                }}
                aria-label="Reset animasi"
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={clampedStepIdx === 0}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((p) => Math.max(0, p - 1));
                }}
                aria-label="Langkah sebelumnya"
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (clampedStepIdx >= computation.steps.length - 1) {
                    setStepIdx(0);
                  }
                  setIsPlaying((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Jeda
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Putar
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={clampedStepIdx >= computation.steps.length - 1}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((p) =>
                    Math.min(computation.steps.length - 1, p + 1)
                  );
                }}
                aria-label="Langkah berikutnya"
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <svg
            viewBox="0 0 600 360"
            className="w-full rounded-lg border border-slate-100 bg-slate-50 dark:bg-slate-950"
            role="img"
            aria-label={`Visualisasi ${algo.toUpperCase()} pada ${activePreset.name}`}
          >
            {graph.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const edgeKey = `${edge.from}-${edge.to}`;
              const isActive =
                currentStep?.activeEdge &&
                ((currentStep.activeEdge.from === edge.from &&
                  currentStep.activeEdge.to === edge.to) ||
                  (currentStep.activeEdge.from === edge.to &&
                    currentStep.activeEdge.to === edge.from));
              const isOnPath = pathEdgeSet.has(edgeKey);
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2;

              return (
                <g key={`${edgeKey}-${idx}`}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={
                      isActive ? '#ea580c' : isOnPath ? '#16a34a' : '#cbd5e1'
                    }
                    strokeWidth={isActive || isOnPath ? 5 : 3}
                  />
                  <rect
                    x={midX - 24}
                    y={midY - 11}
                    width={48}
                    height={20}
                    rx={5}
                    fill="#ffffff"
                    stroke="#94a3b8"
                  />
                  <text
                    x={midX}
                    y={midY + 3}
                    textAnchor="middle"
                    className="fill-slate-800 text-[10px] font-semibold"
                  >
                    {edge.weight >= 1000
                      ? `${(edge.weight / 1000).toFixed(1)}k`
                      : edge.weight}
                  </text>
                </g>
              );
            })}

            {graph.nodes.map((node) => {
              const isCurrent = currentStep?.current === node.id;
              const isVisited = currentStep?.visited.includes(node.id);
              const isTarget = node.id === validTarget;
              const fill = isCurrent
                ? '#ea580c'
                : isVisited
                  ? '#2563eb'
                  : isTarget
                    ? '#7c3aed'
                    : '#475569';

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={22}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth={3}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className="fill-white text-xs font-bold"
                  >
                    {node.id}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 38}
                    textAnchor="middle"
                    className="fill-slate-800 text-[11px] font-semibold"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Penjelasan langkah aktif */}
          {currentStep && (
            <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-950">
              <strong>Deskripsi Langkah:</strong> {currentStep.description}
            </div>
          )}
        </div>

        {/* Panel Struktur Data & Tabel */}
        <div className="space-y-4 lg:col-span-5">
          {/* Visited & Frontier */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              Status Struktur Data
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Visited Set:{' '}
                </span>
                <span className="font-mono text-blue-700">
                  {currentStep?.visited.length
                    ? `[ ${currentStep.visited.join(', ')} ]`
                    : '[ kosong ]'}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {frontierLabel}:{' '}
                </span>
                <span className="font-mono text-orange-700">
                  {currentStep?.frontier.length
                    ? `[ ${currentStep.frontier.join(', ')} ]`
                    : '[ kosong ]'}
                </span>
              </div>
            </div>

            {/* Jalur hasil */}
            <div className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-950 p-2.5 text-xs">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Jalur {validStart} → {validTarget}:
              </p>
              {computation.path.length > 0 ? (
                <p className="mt-1 font-mono font-bold text-emerald-700">
                  {computation.path.join(' → ')}
                  {computation.totalDistance !== null &&
                    ` (Total: ${computation.totalDistance.toLocaleString('id-ID')} m)`}
                </p>
              ) : (
                <p className="mt-1 font-semibold text-rose-700">
                  Tidak terjangkau (unreachable / node terisolasi)
                </p>
              )}
            </div>

            {/* Tree Traversal (BFS/DFS) */}
            {computation.preorderList && computation.postorderList && (
              <div className="mt-3 space-y-1 rounded-lg border border-indigo-200 bg-indigo-50/60 p-2.5 text-xs">
                <p className="font-bold text-indigo-950">
                  Traversal Tree hasil {algo.toUpperCase()} (bukan otomatis MST):
                </p>
                <p className="font-mono text-indigo-900">
                  Preorder: {computation.preorderList.join(' → ')}
                </p>
                <p className="font-mono text-indigo-900">
                  Postorder: {computation.postorderList.join(' → ')}
                </p>
              </div>
            )}
          </div>

          {/* Tabel Jarak & Predecessor */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              Tabel Jarak & Predecessor
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <th className="py-1.5 font-semibold">Node</th>
                    {algo === 'dijkstra' && (
                      <th className="py-1.5 text-right font-semibold">
                        dist[]
                      </th>
                    )}
                    <th className="py-1.5 text-right font-semibold">pred[]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {graph.nodes.map((node) => {
                    const dist = currentStep?.distances?.[node.id];
                    const pred = currentStep?.predecessors?.[node.id];
                    return (
                      <tr key={node.id}>
                        <td className="py-1.5 font-semibold text-slate-900 dark:text-slate-100">
                          {node.label}
                        </td>
                        {algo === 'dijkstra' && (
                          <td className="py-1.5 text-right font-mono text-slate-800 dark:text-slate-200">
                            {dist === undefined || !Number.isFinite(dist)
                              ? '∞'
                              : `${dist.toLocaleString('id-ID')} m`}
                          </td>
                        )}
                        <td className="py-1.5 text-right font-mono text-slate-700 dark:text-slate-300">
                          {pred ?? '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
