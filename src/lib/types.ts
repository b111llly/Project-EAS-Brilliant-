export type Stop = {
  id: string;
  label: string;
  lat: number;
  lng: number;
};

export type Matrix = (number | null)[][]; // meter; null = unreachable

export type Mode = 'ordered' | 'greedy';

export type DataSource = 'online' | 'demo';

export type Leg = {
  fromId: string;
  toId: string;
  distanceM: number;
  durationS: number;
  geometry: [number, number][]; // GeoJSON [lng, lat]
};

export type Trace = {
  from: number;
  candidates: { index: number; distanceM: number | null }[];
  chosen: number;
};

export type RouteResult = {
  mode: Mode;
  order: string[];
  legs: Leg[];
  totalDistanceM: number;
  totalDurationS: number;
  trace: Trace[];
  matrixTotalM?: number;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

// Graph Lab Types (EAS: Graph, Tree, BFS, DFS, Dijkstra)
export type GraphNode = {
  id: string;
  label: string;
  x: number;
  y: number;
};

export type GraphEdge = {
  from: string;
  to: string;
  weight: number; // in meters or abstract units
  directed?: boolean;
};

export type WeightedGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type AdjacencyList = Record<string, { to: string; weight: number }[]>;

export type TraversalStep = {
  step: number;
  current: string | null;
  visited: string[];
  frontier: string[]; // queue for BFS, stack for DFS, priority queue for Dijkstra
  distances?: Record<string, number>;
  predecessors?: Record<string, string | null>;
  description: string;
  activeEdge?: { from: string; to: string };
};

export type TraversalTree = Record<string, string[]>;
