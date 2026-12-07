import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

const SESSIONS: SessionMeta[] = [
  {
    id: 1,
    slug: 'session-01-tree-fundamentals',
    title: 'Tree Fundamentals',
    partNumber: 'Part I',
    partTitle: 'Tree Foundations',
    summary: 'Rooted trees, height/depth/degree, recursive subtrees, array vs node-pointer layouts.',
    labTarget: { view: 'tree-lab', mode: 'bst', label: 'Explore in Tree Sandbox' },
  },
  {
    id: 2,
    slug: 'session-02-tree-traversals',
    title: 'Tree Traversals (DFS & BFS)',
    partNumber: 'Part I',
    partTitle: 'Tree Foundations',
    summary: 'Preorder, Inorder, Postorder recursion stack traces and Level-Order BFS queue trace.',
    labTarget: { view: 'tree-lab', mode: 'bst', label: 'Inspect Tree Traversals' },
  },
  {
    id: 3,
    slug: 'session-03-binary-search-trees',
    title: 'Binary Search Trees',
    partNumber: 'Part I',
    partTitle: 'Tree Foundations',
    summary: 'BST invariant, Search, Insert, 0/1/2-child Delete, and why skewed trees degrade to O(n).',
    labTarget: { view: 'tree-lab', mode: 'bst', label: 'Try BST Sandbox' },
  },
  {
    id: 4,
    slug: 'session-04-avl-trees',
    title: 'AVL Trees',
    partNumber: 'Part II',
    partTitle: 'Balanced & Disk-Optimized Search Trees',
    summary: 'Balance factors (-1, 0, +1), LL/RR/LR/RL rotations, and O(log n) height intuition.',
    labTarget: { view: 'tree-lab', mode: 'avl', label: 'Animate AVL Rotations' },
  },
  {
    id: 5,
    slug: 'session-05-red-black-trees',
    title: 'Red-Black Trees',
    partNumber: 'Part II',
    partTitle: 'Balanced & Disk-Optimized Search Trees',
    summary: '5 Red-Black invariants, black-height intuition, recoloring vs rotations, AVL comparison.',
    labTarget: { view: 'tree-lab', mode: 'avl', label: 'Compare Balanced Trees' },
  },
  {
    id: 6,
    slug: 'session-06-b-trees-and-b-plus-trees',
    title: 'B-Trees & B+ Trees',
    partNumber: 'Part II',
    partTitle: 'Balanced & Disk-Optimized Search Trees',
    summary: 'Disk block I/O, B+ Tree routing vs linked leaf pages, node splits, range queries.',
  },
  {
    id: 7,
    slug: 'session-07-binary-heaps',
    title: 'Binary Heaps',
    partNumber: 'Part III',
    partTitle: 'Heaps & Priority Queues',
    summary: '0-indexed array heap math, siftUp, siftDown, and Floyd bottom-up O(n) buildHeap.',
    labTarget: { view: 'tree-lab', mode: 'min-heap', label: 'Open Min-Heap Sandbox' },
  },
  {
    id: 8,
    slug: 'session-08-heap-sort-and-priority-queues',
    title: 'Heap Sort & Priority Queues',
    partNumber: 'Part III',
    partTitle: 'Heaps & Priority Queues',
    summary: 'In-place Heap Sort trace, O(1) space, stability, Top-K streaming and task scheduling.',
    labTarget: { view: 'tree-lab', mode: 'heap-sort', label: 'Run Heap Sort Visualizer' },
  },
  {
    id: 9,
    slug: 'session-09-graph-representations',
    title: 'Graph Representations',
    partNumber: 'Part IV',
    partTitle: 'Graph Foundations & Traversals',
    summary: 'Directed/weighted graphs, sparse vs dense trade-offs, Adjacency List vs Matrix vs Edge List.',
    labTarget: { view: 'graph-lab', mode: 'bfs', label: 'Edit Graphs in Lab' },
  },
  {
    id: 10,
    slug: 'session-10-bfs-shortest-paths',
    title: 'BFS & Unweighted Shortest Paths',
    partNumber: 'Part IV',
    partTitle: 'Graph Foundations & Traversals',
    summary: 'FIFO Queue + visited + dist/parent trace, shortest-path optimality, bipartiteness testing.',
    labTarget: { view: 'graph-lab', mode: 'bfs', label: 'Step Through BFS' },
  },
  {
    id: 11,
    slug: 'session-11-dfs-cycles-and-topological-sort',
    title: 'DFS, Cycles & Topological Sort',
    partNumber: 'Part IV',
    partTitle: 'Graph Foundations & Traversals',
    summary: 'Discovery/finish timestamps, tree/back/forward/cross edges, cycle checks, Kahn & DFS Topo Sort.',
    labTarget: { view: 'graph-lab', mode: 'dfs', label: 'Step Through DFS' },
  },
  {
    id: 12,
    slug: 'session-12-connected-components-and-scc',
    title: 'Connected Components & SCC',
    partNumber: 'Part IV',
    partTitle: 'Graph Foundations & Traversals',
    summary: 'Undirected components, Bridges & Articulation Points, Kosaraju two-pass SCC trace.',
    labTarget: { view: 'graph-lab', mode: 'dfs', label: 'Explore Graph DFS' },
  },
  {
    id: 13,
    slug: 'session-13-union-find-and-kruskal-mst',
    title: 'Union-Find & Kruskal MST',
    partNumber: 'Part V',
    partTitle: 'Weighted & Advanced Graph Algorithms',
    summary: 'DSU Path Compression & Union by Rank (α(n)), Cut Property, Kruskal MST trace.',
    labTarget: { view: 'graph-lab', mode: 'kruskal', label: 'Step Through Kruskal MST' },
  },
  {
    id: 14,
    slug: 'session-14-prim-mst',
    title: "Prim's MST Algorithm",
    partNumber: 'Part V',
    partTitle: 'Weighted & Advanced Graph Algorithms',
    summary: 'Growing-tree Min-PQ algorithm and dense vs sparse comparison against Kruskal.',
    labTarget: { view: 'graph-lab', mode: 'kruskal', label: 'Explore MST in Lab' },
  },
  {
    id: 15,
    slug: 'session-15-dijkstra-shortest-path',
    title: "Dijkstra's Shortest Path",
    partNumber: 'Part V',
    partTitle: 'Weighted & Advanced Graph Algorithms',
    summary: 'Greedy edge relaxation with Min-PQ state table, O((V+E) log V), negative-edge counterexample.',
    labTarget: { view: 'graph-lab', mode: 'dijkstra', label: 'Step Through Dijkstra' },
  },
  {
    id: 16,
    slug: 'session-16-bellman-ford-and-floyd-warshall',
    title: 'Bellman-Ford & Floyd-Warshall',
    partNumber: 'Part V',
    partTitle: 'Weighted & Advanced Graph Algorithms',
    summary: 'V-1 relaxation passes, negative cycle detection on pass V, and All-Pairs DP matrix.',
    labTarget: { view: 'graph-lab', mode: 'dijkstra', label: 'Compare Shortest Paths' },
  },
];

const SESSION_MAP = new Map<string, SessionMeta>(SESSIONS.map((s) => [s.slug, s]));

function stripMarkupForSearch(markdown: string): string {
  return markdown
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/```mermaid[\s\S]*?```/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*`|_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function readSessionFile(slug: string, doc: 'lesson' | 'practice'): Promise<string> {
  const relPath = doc === 'lesson' ? path.join(slug, 'README.md') : path.join(slug, 'workshop', 'PRACTICE.md');
  const fullPath = path.join(__dirname, relPath);
  return fs.readFile(fullPath, 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/sessions', (_req, res) => {
    res.json({ sessions: SESSIONS });
  });

  app.get('/api/sessions/:slug/:doc', async (req, res) => {
    const { slug, doc } = req.params;
    const meta = SESSION_MAP.get(slug);
    if (!meta) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    if (doc !== 'lesson' && doc !== 'practice') {
      res.status(400).json({ error: 'Invalid document type. Use "lesson" or "practice".' });
      return;
    }
    try {
      const markdown = await readSessionFile(slug, doc);
      res.json({
        ...meta,
        doc,
        markdown,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load session document.' });
    }
  });

  app.get('/api/search', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (rawQuery.length < 2) {
      res.json({ query: rawQuery, results: [] });
      return;
    }
    const qLower = rawQuery.toLowerCase();
    const results: Array<{
      id: number;
      slug: string;
      title: string;
      partNumber: string;
      doc: 'lesson' | 'practice';
      snippet: string;
      score: number;
    }> = [];

    for (const session of SESSIONS) {
      for (const doc of ['lesson', 'practice'] as const) {
        try {
          const md = await readSessionFile(session.slug, doc);
          const clean = stripMarkupForSearch(md);
          const lower = clean.toLowerCase();
          const titleHit = session.title.toLowerCase().includes(qLower) ? 10 : 0;
          const idx = lower.indexOf(qLower);
          if (idx !== -1 || titleHit > 0) {
            const start = Math.max(0, (idx === -1 ? 0 : idx) - 65);
            const end = Math.min(clean.length, (idx === -1 ? 0 : idx) + rawQuery.length + 110);
            const snippet = (start > 0 ? '...' : '') + clean.slice(start, end) + (end < clean.length ? '...' : '');
            let count = 0;
            let pos = 0;
            while ((pos = lower.indexOf(qLower, pos)) !== -1 && count < 20) {
              count++;
              pos += qLower.length;
            }
            results.push({
              id: session.id,
              slug: session.slug,
              title: session.title,
              partNumber: session.partNumber,
              doc,
              snippet,
              score: titleHit + count + (doc === 'lesson' ? 2 : 0),
            });
          }
        } catch {
          // Skip unreadable files
        }
      }
    }

    results.sort((a, b) => b.score - a.score || a.id - b.id);
    res.json({ query: rawQuery, results: results.slice(0, 24) });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.join(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Course server running on http://localhost:${PORT}`);
  });
}

startServer();
