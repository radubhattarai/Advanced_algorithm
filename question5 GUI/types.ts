
export enum NodeType {
  Normal = 'Normal',
  Hub = 'Hub',
  SupplyCenter = 'SupplyCenter'
}

export interface Node {
  id: string;
  name: string;
  x: number;
  y: number;
  type: NodeType;
  isFailed: boolean;
  color?: number; // For graph coloring bonus
}

export interface Edge {
  id: string;
  u: string;
  v: string;
  weight: number;
  isVulnerable: boolean;
  isMST: boolean;
  isPath: boolean;
}

export interface TreeNode {
  id: string;
  value: string;
  left: TreeNode | null;
  right: TreeNode | null;
  x?: number;
  y?: number;
}

export interface GraphState {
  nodes: Node[];
  edges: Edge[];
}

export interface SimulationResult {
  disconnectedNodes: string[];
  affectedPaths: string[];
}
