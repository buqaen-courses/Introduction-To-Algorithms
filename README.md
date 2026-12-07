# Introduction to Algorithms — Trees & Graphs

A complete, university-level interactive BS Computer Science course and algorithm laboratory covering **Trees, Balanced & Disk-Optimized Search Trees, Binary Heaps, and Graph Algorithms** across 16 progressive sessions.

Every lesson is written in clear, intuition-first plain English before introducing pseudocode or Big-O formulas, complete with custom inline SVG diagrams, Mermaid flowcharts, step-by-step dry-run state tables, complexity analyses, common student pitfalls, collapsible Q&As, and a paired guided practice workshop.

---

## Course Syllabus (16 Sessions)

### Part I — Tree Foundations
| # | Session | Key Topics | Lesson | Workshop |
| :-: | :--- | :--- | :-: | :-: |
| 01 | **Tree Fundamentals** | Rooted trees, height/depth/degree, recursive subtrees, pointer vs. array layouts | [Lesson](./session-01-tree-fundamentals/README.md) | [Practice](./session-01-tree-fundamentals/workshop/PRACTICE.md) |
| 02 | **Tree Traversals** | Preorder, Inorder, Postorder (DFS call stack trace) & Level-Order (BFS queue trace) | [Lesson](./session-02-tree-traversals/README.md) | [Practice](./session-02-tree-traversals/workshop/PRACTICE.md) |
| 03 | **Binary Search Trees** | BST invariant, Search, Insert, Delete (0/1/2-child successor), $O(n)$ skew | [Lesson](./session-03-binary-search-trees/README.md) | [Practice](./session-03-binary-search-trees/workshop/PRACTICE.md) |

### Part II — Balanced & Disk-Optimized Search Trees
| # | Session | Key Topics | Lesson | Workshop |
| :-: | :--- | :--- | :-: | :-: |
| 04 | **AVL Trees** | Balance factors (`-1, 0, +1`), LL/RR/LR/RL rotations, $1.44 \log_2 n$ Fibonacci bound | [Lesson](./session-04-avl-trees/README.md) | [Practice](./session-04-avl-trees/workshop/PRACTICE.md) |
| 05 | **Red-Black Trees** | 5 invariants, black-height intuition, Red/Black uncle fixups, AVL vs. RB workloads | [Lesson](./session-05-red-black-trees/README.md) | [Practice](./session-05-red-black-trees/workshop/PRACTICE.md) |
| 06 | **B-Trees & B+ Trees** | Disk blocks, internal routing vs. linked leaf pages, copy-up/push-up splits, range scans | [Lesson](./session-06-b-trees-and-b-plus-trees/README.md) | [Practice](./session-06-b-trees-and-b-plus-trees/workshop/PRACTICE.md) |

### Part III — Heaps & Priority Queues
| # | Session | Key Topics | Lesson | Workshop |
| :-: | :--- | :--- | :-: | :-: |
| 07 | **Binary Heaps** | 0-indexed array math (`2i+1`, `2i+2`), `siftUp`, `siftDown`, Floyd's $O(n)$ `buildHeap` | [Lesson](./session-07-binary-heaps/README.md) | [Practice](./session-07-binary-heaps/workshop/PRACTICE.md) |
| 08 | **Heap Sort & Priority Queues** | In-place Heap Sort ($O(1)$ space), instability, Top-K streaming & event scheduling | [Lesson](./session-08-heap-sort-and-priority-queues/README.md) | [Practice](./session-08-heap-sort-and-priority-queues/workshop/PRACTICE.md) |

### Part IV — Graph Foundations & Traversals
| # | Session | Key Topics | Lesson | Workshop |
| :-: | :--- | :--- | :-: | :-: |
| 09 | **Graph Representations** | Directed/weighted, sparse vs. dense, Adjacency List vs. Matrix vs. Edge List | [Lesson](./session-09-graph-representations/README.md) | [Practice](./session-09-graph-representations/workshop/PRACTICE.md) |
| 10 | **BFS & Shortest Paths** | FIFO Queue + `visited` on enqueue + `dist`/`parent`, unweighted optimality, 2-coloring | [Lesson](./session-10-bfs-shortest-paths/README.md) | [Practice](./session-10-bfs-shortest-paths/workshop/PRACTICE.md) |
| 11 | **DFS, Cycles & Topological Sort** | Discovery/finish times, tree/back/forward/cross edges, 3-color cycles, Kahn & DFS Topo Sort | [Lesson](./session-11-dfs-cycles-and-topological-sort/README.md) | [Practice](./session-11-dfs-cycles-and-topological-sort/workshop/PRACTICE.md) |
| 12 | **Connected Components & SCC** | Undirected components, Bridges & Articulation Points (`low[]`), Kosaraju's 2-pass SCC | [Lesson](./session-12-connected-components-and-scc/README.md) | [Practice](./session-12-connected-components-and-scc/workshop/PRACTICE.md) |

### Part V — Weighted & Advanced Graph Algorithms
| # | Session | Key Topics | Lesson | Workshop |
| :-: | :--- | :--- | :-: | :-: |
| 13 | **Union-Find & Kruskal's MST** | DSU Path Compression & Union by Rank ($\alpha(n)$), Cut Property, Kruskal's trace | [Lesson](./session-13-union-find-and-kruskal-mst/README.md) | [Practice](./session-13-union-find-and-kruskal-mst/workshop/PRACTICE.md) |
| 14 | **Prim's MST** | Growing-tree Min-PQ frontier, dense $O(V^2)$ vs. sparse $O(E \log V)$, Prim vs. Kruskal | [Lesson](./session-14-prim-mst/README.md) | [Practice](./session-14-prim-mst/workshop/PRACTICE.md) |
| 15 | **Dijkstra's Shortest Path** | Greedy edge relaxation, lazy-deletion Min-PQ, negative-edge counterexample | [Lesson](./session-15-dijkstra-shortest-path/README.md) | [Practice](./session-15-dijkstra-shortest-path/workshop/PRACTICE.md) |
| 16 | **Bellman-Ford & Floyd-Warshall** | $V-1$ passes, Pass-$V$ negative cycle detection, All-Pairs $O(V^3)$ DP matrix | [Lesson](./session-16-bellman-ford-and-floyd-warshall/README.md) | [Practice](./session-16-bellman-ford-and-floyd-warshall/workshop/PRACTICE.md) |

---

## Interactive Web Application Features

1. **Course Reader View**:
   - Sidebar grouped by Parts I–V with reading progress checkboxes saved to `localStorage`.
   - Instant full-text keyword search across all 16 lessons and practice workshops (`/api/search`).
   - One-click switching between **Concept Lesson** (`README.md`) and **Workshop Practice** (`workshop/PRACTICE.md`).
   - Automatic syntax highlighting (`highlight.js`), live Mermaid diagram rendering (`mermaid`), crisp inline SVGs, and formatted math notation.
2. **Interactive Algorithm Lab**:
   - **Tree & Heap Sandbox**: Interactively insert, delete, replay presets, and step through **BST**, **AVL Trees** (with live balance factors and explicit `LL` / `RR` / `LR` / `RL` rotation triggers), **Binary Min-Heap**, and **In-Place Heap Sort** (synchronized binary tree SVG + 0-indexed flat array view).
   - **Graph & Shortest-Path Stepper**: Choose from curated presets or edit graph edges & weights interactively, then step forward/backward/auto-play through **BFS**, **DFS**, **Kruskal's MST**, and **Dijkstra's Algorithm** with live Queue / Stack / Min-PQ / DSU visualization and vertex `dist[]` / `parent[]` state tables.

---

## Running Locally

```bash
npm install
npm run dev      # Starts Express API + Vite dev server on http://localhost:3000
npm run build    # Builds production frontend bundle into dist/
npm run lint     # Runs TypeScript type-checking across frontend and server.ts
npm start        # Serves production build via Node.js
```

## Project Governance & Checklist
- See [`TASK-LIST.md`](./TASK-LIST.md) for the complete curriculum & engineering checklist.
- See [`AGENTS.md`](./AGENTS.md) for the Lesson Contract, Workshop Contract, and architecture rules.
