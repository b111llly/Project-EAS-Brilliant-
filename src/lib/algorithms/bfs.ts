import type { TraversalStep, TraversalTree, WeightedGraph } from '@/lib/types';
import { buildAdjacencyList } from './dijkstra';

export type BfsResult = {
  order: string[];
  tree: TraversalTree;
  predecessors: Record<string, string | null>;
  path: string[];
  steps: TraversalStep[];
};

/**
 * Breadth-First Search (BFS) menggunakan Queue (FIFO).
 * Menandai node sebagai visited saat enqueue agar tidak duplikat.
 * Kompleksitas waktu: O(V + E)
 */
export function bfs(
  graph: WeightedGraph,
  startId: string,
  targetId?: string
): BfsResult {
  const adj = buildAdjacencyList(graph);
  if (!(startId in adj)) {
    throw new Error(`Node awal '${startId}' tidak ditemukan pada graph`);
  }

  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];
  const order: string[] = [];
  const tree: TraversalTree = {};
  const predecessors: Record<string, string | null> = {};
  const steps: TraversalStep[] = [];
  let stepCount = 0;

  for (const node of graph.nodes) {
    tree[node.id] = [];
    predecessors[node.id] = null;
  }

  steps.push({
    step: stepCount++,
    current: startId,
    visited: [...visited],
    frontier: [...queue],
    predecessors: { ...predecessors },
    description: `Enqueue node awal ${startId} dan tandai visited.`,
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);

    steps.push({
      step: stepCount++,
      current: u,
      visited: [...visited],
      frontier: [...queue],
      predecessors: { ...predecessors },
      description: `Dequeue ${u}. Kunjungi tetangga yang belum visited.`,
    });

    for (const { to: v } of adj[u] ?? []) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        tree[u].push(v);
        predecessors[v] = u;
        steps.push({
          step: stepCount++,
          current: u,
          visited: [...visited],
          frontier: [...queue],
          predecessors: { ...predecessors },
          activeEdge: { from: u, to: v },
          description: `Temukan tetangga ${v} dari ${u}: enqueue ${v}, tandai visited, tambah ke BFS tree.`,
        });
      }
    }
  }

  let path: string[] = [];
  if (targetId && visited.has(targetId)) {
    const rev: string[] = [];
    let curr: string | null = targetId;
    while (curr !== null) {
      rev.push(curr);
      curr = predecessors[curr];
    }
    path = rev.reverse();
  }

  return { order, tree, predecessors, path, steps };
}
