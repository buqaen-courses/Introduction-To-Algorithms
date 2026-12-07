# TASK-LIST — Introduction to Algorithms: Trees & Graphs

Master execution checklist for authoring all 16 university-level sessions, guided workshops, and the interactive Course Reader + Algorithm Lab web application.

## Phase 0 — Governance & Project Scaffolding
- [x] Read initial `README.md` curriculum specification and design requirements
- [x] Create `TASK-LIST.md` master execution checklist
- [x] Create `AGENTS.md` curriculum & engineering contract
- [x] Initialize `metadata.json`, `package.json`, `tsconfig.json`, `vite.config.ts`, and `index.html`

## Phase 1 — Part I: Tree Foundations (Sessions 01–03)
- [x] **Session 01 (`session-01-tree-fundamentals`)**: Rooted trees, height/depth/degree, recursive subtrees, array vs node-pointer representations
  - [x] `session-01-tree-fundamentals/README.md` (SVGs, Mermaid, dry-run table, walkthrough, Big-O, pitfalls, 5+ Q&A)
  - [x] `session-01-tree-fundamentals/workshop/PRACTICE.md` (guided traces & coding exercises)
- [x] **Session 02 (`session-02-tree-traversals`)**: Preorder, Inorder, Postorder (DFS call stack trace) and Level-order (BFS queue trace)
  - [x] `session-02-tree-traversals/README.md`
  - [x] `session-02-tree-traversals/workshop/PRACTICE.md`
- [x] **Session 03 (`session-03-binary-search-trees`)**: BST invariant, Search, Insert, Delete (0/1/2-child successor cases), O(n) skew degradation
  - [x] `session-03-binary-search-trees/README.md`
  - [x] `session-03-binary-search-trees/workshop/PRACTICE.md`

## Phase 2 — Part II: Balanced & Disk-Optimized Search Trees (Sessions 04–06)
- [x] **Session 04 (`session-04-avl-trees`)**: Balance factors (-1, 0, +1), LL/RR/LR/RL rotations with before/after SVGs, O(log n) height intuition
  - [x] `session-04-avl-trees/README.md`
  - [x] `session-04-avl-trees/workshop/PRACTICE.md`
- [x] **Session 05 (`session-05-red-black-trees`)**: 5 Red-Black invariants, black-height intuition, recoloring vs rotations, AVL vs RB trade-offs
  - [x] `session-05-red-black-trees/README.md`
  - [x] `session-05-red-black-trees/workshop/PRACTICE.md`
- [x] **Session 06 (`session-06-b-trees-and-b-plus-trees`)**: Disk block motivation, B-Tree vs B+ Tree routing & linked leaves, splits/merges, range queries
  - [x] `session-06-b-trees-and-b-plus-trees/README.md`
  - [x] `session-06-b-trees-and-b-plus-trees/workshop/PRACTICE.md`

## Phase 3 — Part III: Heaps & Priority Queues (Sessions 07–08)
- [x] **Session 07 (`session-07-binary-heaps`)**: Array-backed complete binary tree (`2i+1`, `2i+2`), Min/Max-Heap, `siftUp`, `siftDown`, Floyd's O(n) `buildHeap`
  - [x] `session-07-binary-heaps/README.md`
  - [x] `session-07-binary-heaps/workshop/PRACTICE.md`
- [x] **Session 08 (`session-08-heap-sort-and-priority-queues`)**: In-place Heap Sort trace, O(1) extra space, stability, Priority Queue patterns (Top-K, scheduling, event simulation)
  - [x] `session-08-heap-sort-and-priority-queues/README.md`
  - [x] `session-08-heap-sort-and-priority-queues/workshop/PRACTICE.md`

## Phase 4 — Part IV: Graph Foundations & Traversals (Sessions 09–12)
- [x] **Session 09 (`session-09-graph-representations`)**: Directed/undirected, weighted/unweighted, sparse vs dense, Adjacency List vs Matrix vs Edge List Big-O
  - [x] `session-09-graph-representations/README.md`
  - [x] `session-09-graph-representations/workshop/PRACTICE.md`
- [x] **Session 10 (`session-10-bfs-shortest-paths`)**: BFS Queue + `visited` + `dist`/`parent` trace, unweighted shortest paths proof intuition, bipartiteness check
  - [x] `session-10-bfs-shortest-paths/README.md`
  - [x] `session-10-bfs-shortest-paths/workshop/PRACTICE.md`
- [x] **Session 11 (`session-11-dfs-cycles-and-topological-sort`)**: DFS discovery/finish times, tree/back/forward/cross edges, cycle detection, Kahn's & DFS Topological Sort
  - [x] `session-11-dfs-cycles-and-topological-sort/README.md`
  - [x] `session-11-dfs-cycles-and-topological-sort/workshop/PRACTICE.md`
- [x] **Session 12 (`session-12-connected-components-and-scc`)**: Undirected components, Bridges & Articulation Points intuition, Kosaraju's two-pass SCC trace
  - [x] `session-12-connected-components-and-scc/README.md`
  - [x] `session-12-connected-components-and-scc/workshop/PRACTICE.md`

## Phase 5 — Part V: Weighted & Advanced Graph Algorithms (Sessions 13–16)
- [x] **Session 13 (`session-13-union-find-and-kruskal-mst`)**: DSU with Path Compression & Union by Rank (α(n)), Cut Property intuition, Kruskal's MST trace
  - [x] `session-13-union-find-and-kruskal-mst/README.md`
  - [x] `session-13-union-find-and-kruskal-mst/workshop/PRACTICE.md`
- [x] **Session 14 (`session-14-prim-mst`)**: Prim's growing-tree algorithm with Min-PQ, step-by-step comparison of Prim vs Kruskal
  - [x] `session-14-prim-mst/README.md`
  - [x] `session-14-prim-mst/workshop/PRACTICE.md`
- [x] **Session 15 (`session-15-dijkstra-shortest-path`)**: Greedy edge relaxation with PQ state table, O((V + E) log V), negative-edge counterexample
  - [x] `session-15-dijkstra-shortest-path/README.md`
  - [x] `session-15-dijkstra-shortest-path/workshop/PRACTICE.md`
- [x] **Session 16 (`session-16-bellman-ford-and-floyd-warshall`)**: Bellman-Ford V-1 passes, negative cycle detection on pass V, Floyd-Warshall DP table intuition
  - [x] `session-16-bellman-ford-and-floyd-warshall/README.md`
  - [x] `session-16-bellman-ford-and-floyd-warshall/workshop/PRACTICE.md`

## Phase 6 — Interactive Web Application (Course Reader + Algorithm Lab)
- [x] Express backend (`server.ts`) serving session catalog, lesson/practice Markdown APIs, full-text search index, and Vite/static frontend
- [x] **Course Reader View**:
  - [x] Sidebar grouped by Parts I–V with progress checkboxes persisted in `localStorage`
  - [x] Instant keyword search across all 16 lessons and workshops
  - [x] Clean toggle between Lesson (`README.md`) and Practice (`workshop/PRACTICE.md`)
  - [x] Crisp academic typography, syntax-highlighted pseudocode/code (`highlight.js`), auto-rendered Mermaid diagrams (`mermaid`), and inline SVGs via `marked`
- [x] **Interactive Algorithm Lab View**:
  - [x] **Tree Sandbox**: Interactive Insert, Delete, Reset, Presets, and step-by-step animation playback for **BST**, **AVL** (highlighting exact LL/RR/LR/RL rotation triggers & balance factors), and **Binary Min-Heap / Heap Sort** (synced tree SVG + flat array index view `0..n-1`)
  - [x] **Graph & Shortest-Path Stepper**: Preset weighted/unweighted graphs + interactive edge editor, step forward/backward/play/pause for **BFS**, **DFS**, **Kruskal's MST**, and **Dijkstra's Algorithm**, displaying live Queue/Stack/Priority Queue/DSU state, `dist[]` & `parent[]` table, and highlighted nodes/edges

## Phase 7 — Verification & Documentation Finalization
- [x] Validate all 16 `README.md` and `workshop/PRACTICE.md` files (zero blank lines inside `<svg>`, valid Mermaid syntax, >= 5 Q&A `<details>` blocks per lesson)
- [x] Run `compile_applet` and `lint_applet` to confirm zero TypeScript or bundle errors
- [x] Verify Express API endpoints serve all 16 sessions cleanly
- [x] Update root `README.md` and mark all tasks complete in `TASK-LIST.md`
