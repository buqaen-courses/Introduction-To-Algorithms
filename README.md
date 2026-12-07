# Introduction-To-Algorithms
Build a complete university-level interactive course web application titled "Introduction to Algorithms — Trees & Graphs" for BS Computer Science students. Act as a clear, engaging university algorithms professor: explain every concept in plain, intuition-first English before introducing pseudocode or formulas, use rich visuals everywhere, and include an interactive Course Reader + Algorithm Lab in the web app.

### 1. Curriculum Structure (Clean Subfolders, Easy → Advanced)
Create sequential session subfolders (`session-01-...` through `session-16-...`), each containing `README.md` (concept lesson) and `workshop/PRACTICE.md` (guided trace problems & coding exercises):

**Part I — Tree Foundations**
1. `session-01-tree-fundamentals`: Rooted trees, height/depth/degree, recursive subtrees, array vs node-pointer representations.
2. `session-02-tree-traversals`: Step-by-step Preorder, Inorder, Postorder (DFS recursion stack trace) and Level-order (BFS queue trace).
3. `session-03-binary-search-trees`: BST invariant, Search, Insert, Delete (0, 1, and 2-child successor cases), and why skewed trees degrade to O(n).

**Part II — Balanced & Disk-Optimized Search Trees**
4. `session-04-avl-trees`: Balance factors (-1, 0, +1), why skew breaks search, step-by-step LL, RR, LR, RL rotations, and O(log n) height proof intuition.
5. `session-05-red-black-trees`: The 5 Red-Black invariants, black-height intuition, insertion recoloring vs rotations step-by-step, and practical comparison against AVL trees (lookup-heavy vs insert-heavy workloads).
6. `session-06-b-trees-and-b-plus-trees`: Disk page / block motivation (RAM vs SSD), B-Tree keys vs B+ Tree separation of internal routing keys & linked leaf data pages, node splitting/merging traces, and why databases use B+ Trees for range queries.

**Part III — Heaps & Priority Queues**
7. `session-07-binary-heaps`: Complete binary tree stored flat in an array (`parent`, `left = 2i+1`, `right = 2i+2`), Min-Heap vs Max-Heap, `siftUp` (`insert`), `siftDown` (`extract`), and why Floyd's bottom-up `buildHeap` runs in O(n) instead of O(n log n).
8. `session-08-heap-sort-and-priority-queues`: Step-by-step in-place Heap Sort trace (build max-heap → swap root with end → shrink heap), O(1) extra space analysis, stability discussion, and Priority Queue patterns (task scheduling, Top-K streaming, event simulation).

**Part IV — Graph Foundations & Traversals**
9. `session-09-graph-representations`: Directed/undirected, weighted/unweighted graphs, sparse vs dense trade-offs, Adjacency List vs Adjacency Matrix vs Edge List space & edge-lookup Big-O comparison.
10. `session-10-bfs-shortest-paths`: Breadth-First Search with step-by-step Queue + `visited` + `dist`/`parent` trace, why BFS finds unweighted shortest paths, and bipartiteness testing.
11. `session-11-dfs-cycles-and-topological-sort`: Depth-First Search with discovery/finish timestamps, tree/back/forward/cross edges, cycle detection (undirected vs directed), and Kahn's / DFS-based Topological Sort on DAGs.
12. `session-12-connected-components-and-scc`: Undirected components, Bridges / Articulation Points intuition, and Strongly Connected Components (Kosaraju's two-pass trace).

**Part V — Weighted & Advanced Graph Algorithms**
13. `session-13-union-find-and-kruskal-mst`: Disjoint Set Union (DSU) with Path Compression & Union by Rank (near-O(1) amortized α(n)), Cut Property intuition, and Kruskal's MST step-by-step trace.
14. `session-14-prim-mst`: Prim's growing-tree algorithm using a Min-Priority Queue, step-by-step comparison of Prim (dense/adjacency) vs Kruskal (sparse/edge-list).
15. `session-15-dijkstra-shortest-path`: Greedy edge relaxation trace with Priority Queue state table, why Dijkstra's O((V + E) log V) works on non-negative weights, and concrete counterexample showing how negative edges break Dijkstra.
16. `session-16-bellman-ford-and-floyd-warshall`: Bellman-Ford `V-1` relaxation passes, negative-weight cycle detection on pass `V`, and All-Pairs Shortest Paths (Floyd-Warshall DP table intuition).

### 2. Lesson Contract (Every `README.md` Must Follow Strictly)
- **Visual-First Explanation**: Never introduce a rotation, split, or graph relaxation purely in prose or symbols. Include **custom inline SVGs and Mermaid diagrams** before formulas:
  - AVL / Red-Black / B+ Tree node-and-pointer SVGs showing before-and-after rotations and splits with color-coded highlights.
  - Step-by-step Dry-Run State Tables (showing Queue / Stack / Priority Queue / `dist[]` / Array indices at each step).
  - Keep every `<svg>` block free of blank lines inside so Markdown renders SVG natively without breaking tags, and ensure generous spacing so no labels overlap.
- **Step-by-Step Algorithm Walkthrough**: Numbered plain-English steps + clean pseudocode + worked trace on a small concrete example (5–8 nodes).
- **Simple Big-O Analysis Section**: Dedicated complexity table for every operation (Best / Average / Worst Time + Auxiliary Space) paired with plain-English intuition explaining *why* (e.g., "why height stays ≤ 1.44 log₂ n", "why each edge is relaxed at most once").
- **Common Pitfalls**: 3–5 concrete mistakes BS CS students make (e.g., 0-indexed vs 1-indexed heap math, modifying priority keys without lazy deletion, confusing AVL double rotations, forgetting `visited` on queue push vs pop in BFS).
- **Questions & Answers**: At least 5 conceptual + trace + complexity questions per session with detailed step-by-step answers hidden inside `<details><summary>Show Answer</summary>...</details>`.

### 3. Web Application Requirements (Course Reader + Interactive Visualizer Lab)
Build a responsive single-page web application (Node.js/Express backend serving the session Markdown files + static frontend using `marked` and `mermaid`):
- **Course Reader View**:
  - Sidebar grouped by Parts I–V showing session progression, reading progress checkboxes (`localStorage`), and keyword search across all 16 lessons.
  - Switch cleanly between Lesson (`README.md`) and Practice (`workshop/PRACTICE.md`) for every session.
  - Crisp typography, syntax-highlighted code/pseudocode blocks, auto-rendered Mermaid diagrams, and inline SVGs.
- **Interactive Algorithm Lab View** (built-in tab in the app):
  - **Tree Sandbox**: Insert/delete keys interactively and step through animations/states for **BST**, **AVL** (highlighting exact LL/RR/LR/RL rotation triggers), and **Binary Min-Heap / Heap Sort** (showing both tree view and synced array index view `0..n-1`).
  - **Graph & Shortest-Path Stepper**: Choose preset weighted/unweighted graphs or edit edges, then step forward/backward through **BFS**, **DFS**, **Kruskal's MST**, and **Dijkstra's Algorithm**, displaying the live Queue/Stack/Priority Queue contents, `dist[]` table, and currently highlighted node/edge at every step.

Verify after building that all 16 sessions load cleanly, every Mermaid diagram and inline SVG renders with zero syntax or clipping errors, and the interactive Tree & Graph visualizers work smoothly in the browser.
