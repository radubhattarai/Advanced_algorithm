
import { Node, Edge, TreeNode } from './types';

// Q1: Dynamic MST (Kruskal's Algorithm)
class DSU {
  parent: Record<string, string>;
  rank: Record<string, number>;

  constructor(nodeIds: string[]) {
    this.parent = {};
    this.rank = {};
    nodeIds.forEach(id => {
      this.parent[id] = id;
      this.rank[id] = 0;
    });
  }

  find(i: string): string {
    if (this.parent[i] === i) return i;
    return this.parent[i] = this.find(this.parent[i]);
  }

  union(i: string, j: string): boolean {
    let rootI = this.find(i);
    let rootJ = this.find(j);
    if (rootI !== rootJ) {
      if (this.rank[rootI] < this.rank[rootJ]) {
        this.parent[rootI] = rootJ;
      } else if (this.rank[rootI] > this.rank[rootJ]) {
        this.parent[rootJ] = rootI;
      } else {
        this.parent[rootJ] = rootI;
        this.rank[rootI]++;
      }
      return true;
    }
    return false;
  }
}

export function computeMST(nodes: Node[], edges: Edge[]): string[] {
  const activeNodes = nodes.filter(n => !n.isFailed).map(n => n.id);
  const activeEdges = edges.filter(e => {
    const u = nodes.find(n => n.id === e.u);
    const v = nodes.find(n => n.id === e.v);
    return u && v && !u.isFailed && !v.isFailed;
  });

  const dsu = new DSU(activeNodes);
  const mstEdgeIds: string[] = [];
  const sortedEdges = [...activeEdges].sort((a, b) => a.weight - b.weight);

  for (const edge of sortedEdges) {
    if (dsu.union(edge.u, edge.v)) {
      mstEdgeIds.push(edge.id);
    }
  }
  return mstEdgeIds;
}

// Q2: K-Disjoint Paths (Shortest Path Removal Method)
export function dijkstra(edges: Edge[], nodes: Node[], startId: string, endId: string): { path: string[], edgeIds: string[], cost: number } | null {
  const distances: Record<string, number> = {};
  const previous: Record<string, { nodeId: string, edgeId: string } | null> = {};
  const unvisited = new Set(nodes.filter(n => !n.isFailed).map(n => n.id));

  nodes.forEach(n => distances[n.id] = Infinity);
  distances[startId] = 0;

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let minDistance = Infinity;

    unvisited.forEach(id => {
      if (distances[id] < minDistance) {
        minDistance = distances[id];
        currentId = id;
      }
    });

    if (currentId === null || currentId === endId) break;
    unvisited.delete(currentId);

    const neighbors = edges.filter(e => e.u === currentId || e.v === currentId);
    for (const edge of neighbors) {
      const neighborId = edge.u === currentId ? edge.v : edge.u;
      if (!unvisited.has(neighborId)) continue;

      const alt = distances[currentId] + edge.weight;
      if (alt < distances[neighborId]) {
        distances[neighborId] = alt;
        previous[neighborId] = { nodeId: currentId, edgeId: edge.id };
      }
    }
  }

  if (distances[endId] === Infinity) return null;

  const pathNodes: string[] = [];
  const pathEdges: string[] = [];
  let curr: string | null = endId;
  while (curr !== startId && curr !== null) {
    pathNodes.push(curr);
    const prev = previous[curr];
    if (prev) {
      pathEdges.push(prev.edgeId);
      curr = prev.nodeId;
    } else {
      curr = null;
    }
  }
  pathNodes.push(startId);

  return { path: pathNodes.reverse(), edgeIds: pathEdges, cost: distances[endId] };
}

export function findKDisjointPaths(nodes: Node[], edges: Edge[], start: string, end: string, k: number): { edgeIds: string[][], totalCost: number } {
  let tempEdges = [...edges].filter(e => !e.isVulnerable);
  const allPaths: string[][] = [];
  let totalCost = 0;

  for (let i = 0; i < k; i++) {
    const result = dijkstra(tempEdges, nodes, start, end);
    if (!result) break;
    allPaths.push(result.edgeIds);
    totalCost += result.cost;
    // Remove edges used to ensure disjointedness
    tempEdges = tempEdges.filter(e => !result.edgeIds.includes(e.id));
  }

  return { edgeIds: allPaths, totalCost };
}

// Q3: Command Hierarchy Optimizer (BST Rebalancing)
export function flattenTree(root: TreeNode | null, nodes: TreeNode[] = []): TreeNode[] {
  if (!root) return nodes;
  flattenTree(root.left, nodes);
  nodes.push({ ...root, left: null, right: null });
  flattenTree(root.right, nodes);
  return nodes;
}

export function buildBalancedTree(nodes: TreeNode[], start: number, end: number): TreeNode | null {
  if (start > end) return null;
  const mid = Math.floor((start + end) / 2);
  const node = nodes[mid];
  node.left = buildBalancedTree(nodes, start, mid - 1);
  node.right = buildBalancedTree(nodes, mid + 1, end);
  return node;
}

// Q4: Failure Simulation (BFS for connectivity)
export function getDisconnectedNodes(nodes: Node[], edges: Edge[], failedNodeId: string, hqId: string): string[] {
  const activeNodes = nodes.filter(n => n.id !== failedNodeId && !n.isFailed);
  const activeEdges = edges.filter(e => e.u !== failedNodeId && e.v !== failedNodeId);
  
  const visited = new Set<string>();
  const queue = [hqId];
  visited.add(hqId);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors = activeEdges.filter(e => e.u === curr || e.v === curr);
    neighbors.forEach(e => {
      const neighbor = e.u === curr ? e.v : e.u;
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }

  return nodes
    .filter(n => n.id !== failedNodeId && !visited.has(n.id))
    .map(n => n.id);
}

// Bonus: Greedy Graph Coloring
export function assignFrequencies(nodes: Node[], edges: Edge[]): Record<string, number> {
  const colors: Record<string, number> = {};
  // Sort nodes by degree (degree heuristic)
  const degrees: Record<string, number> = {};
  nodes.forEach(n => {
    degrees[n.id] = edges.filter(e => e.u === n.id || e.v === n.id).length;
  });

  const sortedNodes = [...nodes].sort((a, b) => (degrees[b.id] || 0) - (degrees[a.id] || 0));

  sortedNodes.forEach(node => {
    const neighborColors = new Set<number>();
    edges.forEach(e => {
      const neighborId = e.u === node.id ? e.v : (e.v === node.id ? e.u : null);
      if (neighborId && colors[neighborId] !== undefined) {
        neighborColors.add(colors[neighborId]);
      }
    });

    let color = 0;
    while (neighborColors.has(color)) color++;
    colors[node.id] = color;
  });

  return colors;
}
