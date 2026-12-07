import type { GraphAlgorithm, GraphEdgeDef, GraphNodeDef, GraphPreset, GraphStep } from '../types/course';

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'city-network',
    name: 'Weighted City Network (6 Nodes)',
    description: 'Classic weighted undirected network ideal for Dijkstra, Kruskal MST, BFS, and DFS.',
    directed: false,
    weighted: true,
    defaultStart: 'A',
    nodes: [
      { id: 'A', x: 95, y: 165 },
      { id: 'B', x: 245, y: 78 },
      { id: 'C', x: 245, y: 252 },
      { id: 'D', x: 430, y: 78 },
      { id: 'E', x: 430, y: 252 },
      { id: 'F', x: 580, y: 165 },
    ],
    edges: [
      { id: 'e1', u: 'A', v: 'B', weight: 2 },
      { id: 'e2', u: 'A', v: 'C', weight: 6 },
      { id: 'e3', u: 'B', v: 'C', weight: 3 },
      { id: 'e4', u: 'B', v: 'D', weight: 7 },
      { id: 'e5', u: 'C', v: 'D', weight: 1 },
      { id: 'e6', u: 'C', v: 'E', weight: 5 },
      { id: 'e7', u: 'D', v: 'F', weight: 2 },
      { id: 'e8', u: 'E', v: 'F', weight: 3 },
    ],
  },
  {
    id: 'mst-fiber-grid',
    name: 'Fiber Backbone MST Grid (6 Nodes)',
    description: 'Highlights Kruskal cycle rejections and greedy Cut Property edge selection.',
    directed: false,
    weighted: true,
    defaultStart: 'A',
    nodes: [
      { id: 'A', x: 110, y: 88 },
      { id: 'B', x: 335, y: 65 },
      { id: 'C', x: 560, y: 88 },
      { id: 'D', x: 110, y: 245 },
      { id: 'E', x: 335, y: 265 },
      { id: 'F', x: 560, y: 245 },
    ],
    edges: [
      { id: 'm1', u: 'A', v: 'B', weight: 1 },
      { id: 'm2', u: 'B', v: 'C', weight: 2 },
      { id: 'm3', u: 'A', v: 'D', weight: 3 },
      { id: 'm4', u: 'D', v: 'E', weight: 4 },
      { id: 'm5', u: 'E', v: 'F', weight: 5 },
      { id: 'm6', u: 'B', v: 'E', weight: 6 },
      { id: 'm7', u: 'C', v: 'F', weight: 7 },
      { id: 'm8', u: 'A', v: 'E', weight: 8 },
    ],
  },
  {
    id: 'directed-dag-cycle',
    name: 'Directed Routing Graph (6 Nodes)',
    description: 'Directed weighted graph demonstrating directed BFS/DFS, back edges, and Dijkstra relaxations.',
    directed: true,
    weighted: true,
    defaultStart: 'S',
    nodes: [
      { id: 'S', x: 90, y: 165 },
      { id: 'A', x: 245, y: 78 },
      { id: 'B', x: 245, y: 252 },
      { id: 'C', x: 425, y: 78 },
      { id: 'D', x: 425, y: 252 },
      { id: 'T', x: 580, y: 165 },
    ],
    edges: [
      { id: 'd1', u: 'S', v: 'A', weight: 4 },
      { id: 'd2', u: 'S', v: 'B', weight: 2 },
      { id: 'd3', u: 'B', v: 'A', weight: 1 },
      { id: 'd4', u: 'A', v: 'C', weight: 5 },
      { id: 'd5', u: 'B', v: 'D', weight: 8 },
      { id: 'd6', u: 'C', v: 'D', weight: 2 },
      { id: 'd7', u: 'C', v: 'T', weight: 3 },
      { id: 'd8', u: 'D', v: 'T', weight: 1 },
    ],
  },
  {
    id: 'dijkstra-lazy-pq',
    name: 'Dijkstra Multi-Relaxation Diamond (5 Nodes)',
    description: 'Triggers three successive relaxations of target T to showcase lazy PQ deletion.',
    directed: true,
    weighted: true,
    defaultStart: 'S',
    nodes: [
      { id: 'S', x: 95, y: 165 },
      { id: 'A', x: 255, y: 80 },
      { id: 'B', x: 425, y: 245 },
      { id: 'C', x: 255, y: 245 },
      { id: 'T', x: 575, y: 165 },
    ],
    edges: [
      { id: 'dl1', u: 'S', v: 'T', weight: 20 },
      { id: 'dl2', u: 'S', v: 'A', weight: 2 },
      { id: 'dl3', u: 'A', v: 'T', weight: 10 },
      { id: 'dl4', u: 'A', v: 'C', weight: 2 },
      { id: 'dl5', u: 'C', v: 'B', weight: 1 },
      { id: 'dl6', u: 'B', v: 'T', weight: 4 },
    ],
  },
  {
    id: 'dfs-cycle-digraph',
    name: 'Cyclic Dependency Digraph (Back-Edge Demo)',
    description: 'Directed graph with a back edge closing a dependency cycle (auth → db → cache → auth).',
    directed: true,
    weighted: false,
    defaultStart: 'A',
    nodes: [
      { id: 'A', x: 100, y: 165 },
      { id: 'B', x: 255, y: 82 },
      { id: 'C', x: 435, y: 82 },
      { id: 'D', x: 435, y: 248 },
      { id: 'E', x: 255, y: 248 },
      { id: 'F', x: 575, y: 165 },
    ],
    edges: [
      { id: 'cy1', u: 'A', v: 'B', weight: 1 },
      { id: 'cy2', u: 'B', v: 'C', weight: 1 },
      { id: 'cy3', u: 'C', v: 'D', weight: 1 },
      { id: 'cy4', u: 'D', v: 'B', weight: 1 },
      { id: 'cy5', u: 'A', v: 'E', weight: 1 },
      { id: 'cy6', u: 'E', v: 'D', weight: 1 },
      { id: 'cy7', u: 'C', v: 'F', weight: 1 },
    ],
  },
  {
    id: 'bipartite-layers',
    name: 'Bipartite Layered Graph (6 Nodes)',
    description: 'Clean even-cycle graph where BFS layers alternate teams with zero intra-layer conflicts.',
    directed: false,
    weighted: true,
    defaultStart: 'A',
    nodes: [
      { id: 'A', x: 115, y: 105 },
      { id: 'B', x: 115, y: 225 },
      { id: 'C', x: 335, y: 80 },
      { id: 'D', x: 335, y: 250 },
      { id: 'E', x: 555, y: 105 },
      { id: 'F', x: 555, y: 225 },
    ],
    edges: [
      { id: 'bp1', u: 'A', v: 'C', weight: 2 },
      { id: 'bp2', u: 'A', v: 'D', weight: 4 },
      { id: 'bp3', u: 'B', v: 'C', weight: 3 },
      { id: 'bp4', u: 'B', v: 'D', weight: 1 },
      { id: 'bp5', u: 'C', v: 'E', weight: 5 },
      { id: 'bp6', u: 'D', v: 'F', weight: 2 },
      { id: 'bp7', u: 'C', v: 'F', weight: 6 },
    ],
  },
  {
    id: 'disconnected-forest',
    name: 'Disconnected Archipelago (Spanning Forest)',
    description: 'Two separate islands demonstrating BFS unreachability and Kruskal Minimum Spanning Forest.',
    directed: false,
    weighted: true,
    defaultStart: 'A',
    nodes: [
      { id: 'A', x: 110, y: 100 },
      { id: 'B', x: 255, y: 100 },
      { id: 'C', x: 182, y: 235 },
      { id: 'D', x: 430, y: 100 },
      { id: 'E', x: 575, y: 100 },
      { id: 'F', x: 502, y: 235 },
    ],
    edges: [
      { id: 'df1', u: 'A', v: 'B', weight: 2 },
      { id: 'df2', u: 'B', v: 'C', weight: 3 },
      { id: 'df3', u: 'A', v: 'C', weight: 6 },
      { id: 'df4', u: 'D', v: 'E', weight: 1 },
      { id: 'df5', u: 'E', v: 'F', weight: 4 },
      { id: 'df6', u: 'D', v: 'F', weight: 5 },
    ],
  },
];

function buildAdjacency(
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  directed: boolean
): Map<string, Array<{ to: string; weight: number; edgeId: string }>> {
  const adj = new Map<string, Array<{ to: string; weight: number; edgeId: string }>>();
  for (const n of nodes) adj.set(n.id, []);
  for (const e of edges) {
    adj.get(e.u)?.push({ to: e.v, weight: e.weight, edgeId: e.id });
    if (!directed) {
      adj.get(e.v)?.push({ to: e.u, weight: e.weight, edgeId: e.id });
    }
  }
  for (const list of adj.values()) {
    list.sort((a, b) => a.to.localeCompare(b.to));
  }
  return adj;
}

export function generateGraphSteps(
  algorithm: GraphAlgorithm,
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  directed: boolean,
  startNode: string
): GraphStep[] {
  const validStart = nodes.some((n) => n.id === startNode) ? startNode : nodes[0]?.id ?? '';
  if (!validStart) return [];

  switch (algorithm) {
    case 'bfs':
      return runBFS(nodes, edges, directed, validStart);
    case 'dfs':
      return runDFS(nodes, edges, directed, validStart);
    case 'kruskal':
      return runKruskal(nodes, edges);
    case 'dijkstra':
      return runDijkstra(nodes, edges, directed, validStart);
  }
}

function runBFS(
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  directed: boolean,
  start: string
): GraphStep[] {
  const adj = buildAdjacency(nodes, edges, directed);
  const steps: GraphStep[] = [];
  const visited = new Set<string>([start]);
  const settled = new Set<string>();
  const dist: Record<string, string> = {};
  const parent: Record<string, string> = {};
  for (const n of nodes) {
    dist[n.id] = n.id === start ? '0' : '∞';
    parent[n.id] = '–';
  }
  const treeEdges: string[] = [];
  const queue: string[] = [start];

  steps.push({
    title: `Initialize BFS at ${start}`,
    description: `Marked visited[${start}] = true, set dist[${start}] = 0, and enqueued ${start} into the FIFO Queue.`,
    activeNode: start,
    activeEdgeId: null,
    visitedNodes: Array.from(visited),
    frontierNodes: [...queue],
    settledNodes: [],
    acceptedEdgeIds: [],
    rejectedEdgeIds: [],
    auxLabel: 'FIFO Queue (Front → Back)',
    auxItems: [...queue],
    distMap: { ...dist },
    parentMap: { ...parent },
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    settled.add(u);
    steps.push({
      title: `Dequeue ${u} (dist = ${dist[u]})`,
      description: `Popped ${u} from the front of the queue. Now scanning all outgoing neighbors of ${u}.`,
      activeNode: u,
      activeEdgeId: null,
      visitedNodes: Array.from(visited),
      frontierNodes: [...queue],
      settledNodes: Array.from(settled),
      acceptedEdgeIds: [...treeEdges],
      rejectedEdgeIds: [],
      auxLabel: 'FIFO Queue (Front → Back)',
      auxItems: [...queue],
      distMap: { ...dist },
      parentMap: { ...parent },
    });

    for (const nbr of adj.get(u) ?? []) {
      if (!visited.has(nbr.to)) {
        visited.add(nbr.to);
        dist[nbr.to] = String(Number(dist[u]) + 1);
        parent[nbr.to] = u;
        treeEdges.push(nbr.edgeId);
        queue.push(nbr.to);
        steps.push({
          title: `Discover ${nbr.to} via ${u} → ${nbr.to}`,
          description: `${nbr.to} is unvisited! Marked visited[${nbr.to}] = true immediately on enqueue, dist[${nbr.to}] = ${dist[nbr.to]}, parent[${nbr.to}] = ${u}.`,
          activeNode: nbr.to,
          activeEdgeId: nbr.edgeId,
          visitedNodes: Array.from(visited),
          frontierNodes: [...queue],
          settledNodes: Array.from(settled),
          acceptedEdgeIds: [...treeEdges],
          rejectedEdgeIds: [],
          auxLabel: 'FIFO Queue (Front → Back)',
          auxItems: [...queue],
          distMap: { ...dist },
          parentMap: { ...parent },
        });
      }
    }
  }

  steps.push({
    title: 'BFS Complete',
    description: `Queue is empty. Every reachable vertex now holds its exact minimum unweighted hop distance from ${start}.`,
    activeNode: null,
    activeEdgeId: null,
    visitedNodes: Array.from(visited),
    frontierNodes: [],
    settledNodes: Array.from(settled),
    acceptedEdgeIds: [...treeEdges],
    rejectedEdgeIds: [],
    auxLabel: 'FIFO Queue (Front → Back)',
    auxItems: [],
    distMap: { ...dist },
    parentMap: { ...parent },
  });
  return steps;
}

function runDFS(
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  directed: boolean,
  start: string
): GraphStep[] {
  const adj = buildAdjacency(nodes, edges, directed);
  const steps: GraphStep[] = [];
  const color: Record<string, 'WHITE' | 'GRAY' | 'BLACK'> = {};
  const disc: Record<string, string> = {};
  const fin: Record<string, string> = {};
  const parent: Record<string, string> = {};
  for (const n of nodes) {
    color[n.id] = 'WHITE';
    disc[n.id] = '–';
    fin[n.id] = '–';
    parent[n.id] = '–';
  }

  const stack: string[] = [];
  const treeEdges: string[] = [];
  const backEdges: string[] = [];
  let timer = 0;

  const snapshot = (title: string, description: string, activeNode: string | null, activeEdgeId: string | null) => {
    const visitedNodes = Object.keys(color).filter((k) => color[k] !== 'WHITE');
    const frontierNodes = Object.keys(color).filter((k) => color[k] === 'GRAY');
    const settledNodes = Object.keys(color).filter((k) => color[k] === 'BLACK');
    const timestamps: Record<string, string> = {};
    for (const n of nodes) timestamps[n.id] = `${disc[n.id]} / ${fin[n.id]}`;
    steps.push({
      title,
      description,
      activeNode,
      activeEdgeId,
      visitedNodes,
      frontierNodes,
      settledNodes,
      acceptedEdgeIds: [...treeEdges],
      rejectedEdgeIds: [...backEdges],
      auxLabel: 'DFS Call Stack (Bottom → Top)',
      auxItems: [...stack],
      distMap: timestamps,
      parentMap: { ...parent },
      extraLabel: 'Color',
      extraMap: { ...color },
    });
  };

  snapshot(
    `Initialize DFS at ${start}`,
    `All vertices start WHITE (unvisited). Starting recursive depth-first exploration from ${start}.`,
    start,
    null
  );

  const dfsVisit = (u: string, prevEdgeParent: string | null) => {
    timer++;
    color[u] = 'GRAY';
    disc[u] = String(timer);
    stack.push(u);
    snapshot(
      `Discover ${u} (disc = ${timer})`,
      `Entered ${u}: marked GRAY (active on recursion stack) with discovery timestamp ${timer}.`,
      u,
      null
    );

    for (const nbr of adj.get(u) ?? []) {
      if (!directed && nbr.to === prevEdgeParent) continue;
      if (color[nbr.to] === 'WHITE') {
        parent[nbr.to] = u;
        treeEdges.push(nbr.edgeId);
        snapshot(
          `Tree Edge ${u} → ${nbr.to}`,
          `${nbr.to} is WHITE. Following tree edge (${u}, ${nbr.to}) deeper into the graph.`,
          nbr.to,
          nbr.edgeId
        );
        dfsVisit(nbr.to, u);
      } else if (color[nbr.to] === 'GRAY') {
        backEdges.push(nbr.edgeId);
        snapshot(
          `Back Edge Detected (${u} → ${nbr.to})`,
          `${nbr.to} is currently GRAY on the active call stack! Edge (${u}, ${nbr.to}) closes a cycle.`,
          u,
          nbr.edgeId
        );
      }
    }

    timer++;
    color[u] = 'BLACK';
    fin[u] = String(timer);
    stack.pop();
    snapshot(
      `Finish ${u} (fin = ${timer})`,
      `All neighbors of ${u} explored. Marked BLACK with finish timestamp ${timer} and popped from call stack.`,
      u,
      null
    );
  };

  dfsVisit(start, null);

  snapshot(
    'DFS Traversal Complete',
    `Finished exploring all vertices reachable from ${start}. Green edges form the DFS tree; red dashed edges are cycle-closing back edges.`,
    null,
    null
  );

  return steps;
}

function runKruskal(nodes: GraphNodeDef[], edges: GraphEdgeDef[]): GraphStep[] {
  const steps: GraphStep[] = [];
  const sorted = [...edges].sort((a, b) => a.weight - b.weight || a.id.localeCompare(b.id));
  const dsuParent: Record<string, string> = {};
  const dsuRank: Record<string, number> = {};
  for (const n of nodes) {
    dsuParent[n.id] = n.id;
    dsuRank[n.id] = 0;
  }

  const find = (x: string): string => {
    if (dsuParent[x] !== x) dsuParent[x] = find(dsuParent[x]);
    return dsuParent[x];
  };

  const getGroupLabels = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const n of nodes) out[n.id] = find(n.id);
    return out;
  };

  const getComponentSummary = (): string[] => {
    const groups = new Map<string, string[]>();
    for (const n of nodes) {
      const r = find(n.id);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r)!.push(n.id);
    }
    return Array.from(groups.values()).map((g) => `{${g.join(',')}}`);
  };

  const accepted: string[] = [];
  const rejected: string[] = [];
  const touchedNodes = new Set<string>();
  let totalWeight = 0;

  steps.push({
    title: 'Sort All Edges by Weight Ascending',
    description: `Kruskal starts with ${nodes.length} isolated DSU components and inspects edges lightest-first: ${sorted.map((e) => `${e.u}-${e.v}(${e.weight})`).join(', ')}.`,
    activeNode: null,
    activeEdgeId: null,
    visitedNodes: [],
    frontierNodes: [],
    settledNodes: [],
    acceptedEdgeIds: [],
    rejectedEdgeIds: [],
    auxLabel: 'Disjoint Sets (DSU Components)',
    auxItems: getComponentSummary(),
    distMap: getGroupLabels(),
    parentMap: { ...dsuParent },
    totalWeight: 0,
  });

  for (const e of sorted) {
    const ru = find(e.u);
    const rv = find(e.v);
    if (ru !== rv) {
      if (dsuRank[ru] < dsuRank[rv]) {
        dsuParent[ru] = rv;
      } else if (dsuRank[ru] > dsuRank[rv]) {
        dsuParent[rv] = ru;
      } else {
        dsuParent[rv] = ru;
        dsuRank[ru]++;
      }
      accepted.push(e.id);
      touchedNodes.add(e.u);
      touchedNodes.add(e.v);
      totalWeight += e.weight;

      steps.push({
        title: `ACCEPT Edge ${e.u} — ${e.v} (w = ${e.weight})`,
        description: `find(${e.u})=${ru} ≠ find(${e.v})=${rv}: endpoints lie in separate components! Merged via DSU union. MST weight = ${totalWeight}.`,
        activeNode: e.v,
        activeEdgeId: e.id,
        visitedNodes: Array.from(touchedNodes),
        frontierNodes: [e.u, e.v],
        settledNodes: Array.from(touchedNodes),
        acceptedEdgeIds: [...accepted],
        rejectedEdgeIds: [...rejected],
        auxLabel: 'Disjoint Sets (DSU Components)',
        auxItems: getComponentSummary(),
        distMap: getGroupLabels(),
        parentMap: { ...dsuParent },
        totalWeight,
      });

      if (accepted.length === nodes.length - 1) {
        steps.push({
          title: `MST Complete (${accepted.length} Edges, Total Weight = ${totalWeight})`,
          description: `Reached V - 1 = ${nodes.length - 1} edges! All vertices belong to one spanning tree — early exit.`,
          activeNode: null,
          activeEdgeId: null,
          visitedNodes: Array.from(touchedNodes),
          frontierNodes: [],
          settledNodes: Array.from(touchedNodes),
          acceptedEdgeIds: [...accepted],
          rejectedEdgeIds: [...rejected],
          auxLabel: 'Disjoint Sets (DSU Components)',
          auxItems: getComponentSummary(),
          distMap: getGroupLabels(),
          parentMap: { ...dsuParent },
          totalWeight,
        });
        return steps;
      }
    } else {
      rejected.push(e.id);
      steps.push({
        title: `REJECT Edge ${e.u} — ${e.v} (w = ${e.weight}) — Cycle!`,
        description: `find(${e.u}) == find(${e.v}) == ${ru}! Both endpoints are already connected, so adding (${e.u}, ${e.v}) would form a cycle.`,
        activeNode: null,
        activeEdgeId: e.id,
        visitedNodes: Array.from(touchedNodes),
        frontierNodes: [],
        settledNodes: Array.from(touchedNodes),
        acceptedEdgeIds: [...accepted],
        rejectedEdgeIds: [...rejected],
        auxLabel: 'Disjoint Sets (DSU Components)',
        auxItems: getComponentSummary(),
        distMap: getGroupLabels(),
        parentMap: { ...dsuParent },
        totalWeight,
      });
    }
  }

  steps.push({
    title: `Minimum Spanning Forest Complete (Weight = ${totalWeight})`,
    description: `Inspected all edges. Accepted ${accepted.length} edges with total weight ${totalWeight}.`,
    activeNode: null,
    activeEdgeId: null,
    visitedNodes: Array.from(touchedNodes),
    frontierNodes: [],
    settledNodes: Array.from(touchedNodes),
    acceptedEdgeIds: [...accepted],
    rejectedEdgeIds: [...rejected],
    auxLabel: 'Disjoint Sets (DSU Components)',
    auxItems: getComponentSummary(),
    distMap: getGroupLabels(),
    parentMap: { ...dsuParent },
    totalWeight,
  });

  return steps;
}

function runDijkstra(
  nodes: GraphNodeDef[],
  edges: GraphEdgeDef[],
  directed: boolean,
  start: string
): GraphStep[] {
  const adj = buildAdjacency(nodes, edges, directed);
  const steps: GraphStep[] = [];
  const distNum: Record<string, number> = {};
  const parent: Record<string, string> = {};
  const parentEdge: Record<string, string | null> = {};
  const settled = new Set<string>();

  for (const n of nodes) {
    distNum[n.id] = n.id === start ? 0 : Infinity;
    parent[n.id] = '–';
    parentEdge[n.id] = null;
  }

  const pq: Array<{ d: number; u: string }> = [{ d: 0, u: start }];

  const formatDistMap = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const n of nodes) out[n.id] = distNum[n.id] === Infinity ? '∞' : String(distNum[n.id]);
    return out;
  };

  const formatPQ = (): string[] =>
    [...pq]
      .sort((a, b) => a.d - b.d || a.u.localeCompare(b.u))
      .map((item) => `(${item.d}, ${item.u})`);

  const getTreeEdgeIds = (): string[] =>
    Object.values(parentEdge).filter((id): id is string => id !== null);

  steps.push({
    title: `Initialize Dijkstra at ${start}`,
    description: `Set dist[${start}] = 0 and all others = ∞. Pushed (0, ${start}) into the Min-Priority Queue.`,
    activeNode: start,
    activeEdgeId: null,
    visitedNodes: [start],
    frontierNodes: [start],
    settledNodes: [],
    acceptedEdgeIds: [],
    rejectedEdgeIds: [],
    auxLabel: 'Min-Priority Queue (dist, node)',
    auxItems: formatPQ(),
    distMap: formatDistMap(),
    parentMap: { ...parent },
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d || a.u.localeCompare(b.u));
    const { d, u } = pq.shift()!;

    if (d > distNum[u]) {
      steps.push({
        title: `Skip Stale PQ Entry (${d}, ${u})`,
        description: `Lazy deletion guard: popped (${d}, ${u}), but dist[${u}] is already ${distNum[u]} < ${d}. Ignoring stale entry in O(1)!`,
        activeNode: u,
        activeEdgeId: null,
        visitedNodes: nodes.filter((n) => distNum[n.id] < Infinity).map((n) => n.id),
        frontierNodes: pq.map((p) => p.u),
        settledNodes: Array.from(settled),
        acceptedEdgeIds: getTreeEdgeIds(),
        rejectedEdgeIds: [],
        auxLabel: 'Min-Priority Queue (dist, node)',
        auxItems: formatPQ(),
        distMap: formatDistMap(),
        parentMap: { ...parent },
      });
      continue;
    }

    settled.add(u);
    steps.push({
      title: `Settle ${u} at Optimal Distance ${d}`,
      description: `Popped minimum (${d}, ${u}). Because all edge weights are non-negative, dist[${u}] = ${d} is now permanently optimal! Relaxing outgoing edges of ${u}.`,
      activeNode: u,
      activeEdgeId: parentEdge[u] ?? null,
      visitedNodes: nodes.filter((n) => distNum[n.id] < Infinity).map((n) => n.id),
      frontierNodes: pq.map((p) => p.u),
      settledNodes: Array.from(settled),
      acceptedEdgeIds: getTreeEdgeIds(),
      rejectedEdgeIds: [],
      auxLabel: 'Min-Priority Queue (dist, node)',
      auxItems: formatPQ(),
      distMap: formatDistMap(),
      parentMap: { ...parent },
    });

    for (const nbr of adj.get(u) ?? []) {
      const candidate = distNum[u] + nbr.weight;
      if (candidate < distNum[nbr.to]) {
        const oldVal = distNum[nbr.to] === Infinity ? '∞' : String(distNum[nbr.to]);
        distNum[nbr.to] = candidate;
        parent[nbr.to] = u;
        parentEdge[nbr.to] = nbr.edgeId;
        pq.push({ d: candidate, u: nbr.to });

        steps.push({
          title: `Relax ${u} → ${nbr.to}: ${oldVal} → ${candidate}`,
          description: `Shortcut found! dist[${u}] (${distNum[u]}) + w(${nbr.weight}) = ${candidate} < ${oldVal}. Updated dist[${nbr.to}] = ${candidate}, parent[${nbr.to}] = ${u}, and pushed (${candidate}, ${nbr.to}).`,
          activeNode: nbr.to,
          activeEdgeId: nbr.edgeId,
          visitedNodes: nodes.filter((n) => distNum[n.id] < Infinity).map((n) => n.id),
          frontierNodes: pq.map((p) => p.u),
          settledNodes: Array.from(settled),
          acceptedEdgeIds: getTreeEdgeIds(),
          rejectedEdgeIds: [],
          auxLabel: 'Min-Priority Queue (dist, node)',
          auxItems: formatPQ(),
          distMap: formatDistMap(),
          parentMap: { ...parent },
        });
      }
    }
  }

  steps.push({
    title: 'Dijkstra Complete — Shortest-Path Tree Locked',
    description: `Priority Queue is empty. Green edges show the exact Shortest-Path Tree rooted at ${start}.`,
    activeNode: null,
    activeEdgeId: null,
    visitedNodes: Array.from(settled),
    frontierNodes: [],
    settledNodes: Array.from(settled),
    acceptedEdgeIds: getTreeEdgeIds(),
    rejectedEdgeIds: [],
    auxLabel: 'Min-Priority Queue (dist, node)',
    auxItems: [],
    distMap: formatDistMap(),
    parentMap: { ...parent },
  });

  return steps;
}
