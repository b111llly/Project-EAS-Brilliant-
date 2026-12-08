import type { AdjacencyList, TraversalStep, WeightedGraph } from '@/lib/types';

export type DijkstraResult = {
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
  path: string[];
  totalDistance: number | null;
  steps: TraversalStep[];
};

export function buildAdjacencyList(graph: WeightedGraph): AdjacencyList {
  const adj: AdjacencyList = {};
  for (const node of graph.nodes) {
    adj[node.id] = [];
  }
  for (const edge of graph.edges) {
    if (edge.weight < 0 || !Number.isFinite(edge.weight)) {
      throw new Error('Dijkstra hanya mendukung bobot nonnegatif yang valid');
    }
    if (!adj[edge.from]) adj[edge.from] = [];
    adj[edge.from].push({ to: edge.to, weight: edge.weight });
    if (!edge.directed) {
      if (!adj[edge.to]) adj[edge.to] = [];
      adj[edge.to].push({ to: edge.from, weight: edge.weight });
    }
  }
  return adj;
}

class MinHeap<T> {
  private items: { key: number; value: T }[] = [];

  get size() {
    return this.items.length;
  }

  push(key: number, value: T) {
    this.items.push({ key, value });
    this.bubbleUp(this.items.length - 1);
  }

  pop(): { key: number; value: T } | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      this.bubbleDown(0);
    }
    return top;
  }

  toArray(): T[] {
    return [...this.items]
      .sort((a, b) => a.key - b.key)
      .map((item) => item.value);
  }

  private bubbleUp(idx: number) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.items[parent].key <= this.items[idx].key) break;
      [this.items[parent], this.items[idx]] = [
        this.items[idx],
        this.items[parent],
      ];
      idx = parent;
    }
  }

  private bubbleDown(idx: number) {
    const n = this.items.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < n && this.items[left].key < this.items[smallest].key) {
        smallest = left;
      }
      if (right < n && this.items[right].key < this.items[smallest].key) {
        smallest = right;
      }
      if (smallest === idx) break;
      [this.items[smallest], this.items[idx]] = [
        this.items[idx],
        this.items[smallest],
      ];
      idx = smallest;
    }
  }
}

/**
 * Algoritma Dijkstra menggunakan Adjacency List & Binary Min-Heap.
 * Kompleksitas waktu: O((V + E) log V)
 * Kompleksitas ruang: O(V + E)
 */
export function dijkstra(
  graph: WeightedGraph,
  startId: string,
  targetId?: string
): DijkstraResult {
  const adj = buildAdjacencyList(graph);
  if (!(startId in adj)) {
    throw new Error(`Node awal '${startId}' tidak ditemukan pada graph`);
  }

  const distances: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  const visited = new Set<string>();
  const steps: TraversalStep[] = [];
  let stepCount = 0;

  for (const node of graph.nodes) {
    distances[node.id] = node.id === startId ? 0 : Infinity;
    predecessors[node.id] = null;
  }

  const heap = new MinHeap<string>();
  heap.push(0, startId);

  steps.push({
    step: stepCount++,
    current: startId,
    visited: [],
    frontier: [startId],
    distances: { ...distances },
    predecessors: { ...predecessors },
    description: `Inisialisasi: dist[${startId}] = 0, lainnya ∞. Masukkan ${startId} ke Min-Heap.`,
  });

  while (heap.size > 0) {
    const entry = heap.pop()!;
    const u = entry.value;

    if (visited.has(u)) continue;
    visited.add(u);

    steps.push({
      step: stepCount++,
      current: u,
      visited: [...visited],
      frontier: heap.toArray(),
      distances: { ...distances },
      predecessors: { ...predecessors },
      description: `Ambil node ${u} dengan jarak terkecil (${distances[u]}). Tandai visited.`,
    });

    for (const { to: v, weight } of adj[u] ?? []) {
      if (visited.has(v)) continue;
      const alt = distances[u] + weight;
      if (alt < distances[v]) {
        distances[v] = alt;
        predecessors[v] = u;
        heap.push(alt, v);
        steps.push({
          step: stepCount++,
          current: u,
          visited: [...visited],
          frontier: heap.toArray(),
          distances: { ...distances },
          predecessors: { ...predecessors },
          activeEdge: { from: u, to: v },
          description: `Relaksasi edge ${u} → ${v} (bobot ${weight}): jarak baru dist[${v}] = ${alt}, pred[${v}] = ${u}.`,
        });
      }
    }
  }

  let path: string[] = [];
  let totalDistance: number | null = null;

  if (targetId && targetId in distances && Number.isFinite(distances[targetId])) {
    totalDistance = distances[targetId];
    const rev: string[] = [];
    let curr: string | null = targetId;
    while (curr !== null) {
      rev.push(curr);
      curr = predecessors[curr];
    }
    path = rev.reverse();
  }

  return { distances, predecessors, path, totalDistance, steps };
}
