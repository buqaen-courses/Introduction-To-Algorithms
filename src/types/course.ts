export type AppView = 'reader' | 'tree-lab' | 'graph-lab' | 'syllabus';

export type DocType = 'lesson' | 'practice';

export type TreeLabMode = 'bst' | 'avl' | 'min-heap' | 'heap-sort';

export type GraphAlgorithm = 'bfs' | 'dfs' | 'kruskal' | 'dijkstra';

export interface SessionMeta {
  id: number;
  slug: string;
  title: string;
  partNumber: string;
  partTitle: string;
  summary: string;
  labTarget?: {
    view: 'tree-lab' | 'graph-lab';
    mode: string;
    label: string;
  };
}

export interface SessionDocument extends SessionMeta {
  doc: DocType;
  markdown: string;
}

export interface SearchResult {
  id: number;
  slug: string;
  title: string;
  partNumber: string;
  doc: DocType;
  snippet: string;
  score: number;
}

export interface VisualTreeNode {
  id: string;
  key: number;
  height?: number;
  bf?: number;
  left: VisualTreeNode | null;
  right: VisualTreeNode | null;
}

export type RotationKind = 'LL' | 'RR' | 'LR' | 'RL' | null;

export interface TreeStep {
  title: string;
  description: string;
  tree: VisualTreeNode | null;
  highlightKeys: number[];
  pivotKeys: number[];
  imbalanceKey?: number | null;
  rotation?: RotationKind;
  arrayView?: number[];
  heapBoundary?: number;
  compareIndices?: number[];
  swapIndices?: number[];
}

export interface GraphNodeDef {
  id: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  id: string;
  u: string;
  v: string;
  weight: number;
}

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  directed: boolean;
  weighted: boolean;
  defaultStart: string;
  nodes: GraphNodeDef[];
  edges: GraphEdgeDef[];
}

export interface GraphStep {
  title: string;
  description: string;
  activeNode: string | null;
  activeEdgeId: string | null;
  visitedNodes: string[];
  frontierNodes: string[];
  settledNodes: string[];
  acceptedEdgeIds: string[];
  rejectedEdgeIds: string[];
  auxLabel: string;
  auxItems: string[];
  distMap: Record<string, string>;
  parentMap: Record<string, string>;
  extraMap?: Record<string, string>;
  extraLabel?: string;
  totalWeight?: number;
}
