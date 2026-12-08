import type { TraversalStep, TraversalTree, WeightedGraph } from '@/lib/types';
import { buildAdjacencyList } from './dijkstra';

export type DfsResult = {
  order: string[];
  tree: TraversalTree;
  predecessors: Record<string, string | null>;
  path: string[];
  steps: TraversalStep[];
};

/**
 * Depth-First Search (DFS) iteratif menggunakan Stack (LIFO).
 * Menggunakan visited set agar aman pada graph bersiklus.
 * Kompleksitas waktu: O(V + E)
 */
export function dfs(
  graph: WeightedGraph,
  startId: string,
  targetId?: string
): DfsResult {
  const adj = buildAdjacencyList(graph);
  if (!(startId in adj)) {
    throw new Error(`Node awal '${startId}' tidak ditemukan pada graph`);
  }

  const visited = new Set<string>();
  const stack: { node: string; parent: string | null }[] = [
    { node: startId, parent: null },
  ];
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
    visited: [],
    frontier: [startId],
    predecessors: { ...predecessors },
    description: `Push node awal ${startId} ke Stack.`,
  });

  while (stack.length > 0) {
    const { node: u, parent } = stack.pop()!;
    if (visited.has(u)) continue;

    visited.add(u);
    order.push(u);
    if (parent !== null) {
      tree[parent].push(u);
      predecessors[u] = parent;
    }

    steps.push({
      step: stepCount++,
      current: u,
      visited: [...visited],
      frontier: stack.map((s) => s.node),
      predecessors: { ...predecessors },
      activeEdge: parent ? { from: parent, to: u } : undefined,
      description: `Pop ${u} dari Stack dan tandai visited.`,
    });

    // Push tetangga secara terbalik agar urutan eksplorasi mengikuti urutan adjacency
    const neighbors = [...(adj[u] ?? [])].reverse();
    for (const { to: v } of neighbors) {
      if (!visited.has(v)) {
        stack.push({ node: v, parent: u });
      }
    }

    if (neighbors.length > 0) {
      steps.push({
        step: stepCount++,
        current: u,
        visited: [...visited],
        frontier: stack.map((s) => s.node),
        predecessors: { ...predecessors },
        description: `Push tetangga belum visited dari ${u} ke Stack.`,
      });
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
