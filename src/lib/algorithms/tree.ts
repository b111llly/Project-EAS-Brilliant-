import type { TraversalTree } from '@/lib/types';

/**
 * Tree Traversal: Preorder (Root -> Children)
 * Kompleksitas waktu: O(V)
 */
export function preorder(tree: TraversalTree, rootId: string): string[] {
  const result: string[] = [];
  const visited = new Set<string>();

  function visit(nodeId: string) {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    result.push(nodeId);
    for (const child of tree[nodeId] ?? []) {
      visit(child);
    }
  }

  if (rootId in tree) {
    visit(rootId);
  }
  return result;
}

/**
 * Tree Traversal: Postorder (Children -> Root)
 * Kompleksitas waktu: O(V)
 */
export function postorder(tree: TraversalTree, rootId: string): string[] {
  const result: string[] = [];
  const visited = new Set<string>();

  function visit(nodeId: string) {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    for (const child of tree[nodeId] ?? []) {
      visit(child);
    }
    result.push(nodeId);
  }

  if (rootId in tree) {
    visit(rootId);
  }
  return result;
}
