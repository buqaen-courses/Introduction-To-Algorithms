# Session 14: Prim's Minimum Spanning Tree Algorithm

> **Part V — Weighted & Advanced Graph Algorithms** · Estimated study time: 50 minutes

## 1. Intuition First: Growing One Single Tree Outward Like Moss

Kruskal's algorithm builds an MST by grabbing the globally cheapest edges anywhere in the graph, stitching separate islands together until one tree forms.

**Prim's Algorithm** takes the opposite, vertex-centric approach—**growing ONE single connected tree outward from a starting vertex `S`**, one cheapest boundary edge at a time!
1. Start with tree set `inMST = {S}`.
2. Look at all edges **crossing the frontier** from vertices inside `inMST` to vertices outside `inMST`.
3. By the **Cut Property** (Session 13!), the single **cheapest frontier edge `(u, v)`** is guaranteed to belong to an MST!
4. Add `v` and `(u, v)` to the MST, push all of `v`'s outgoing edges to unvisited neighbors into a **Min-Priority Queue**, and repeat until all $V$ vertices are inside `inMST`!

### Prim vs. Kruskal: When Should You Choose Each?
- **Kruskal** sorts ALL edges up front (`O(E log E)`) using an **Edge List + DSU**. Fantastic for **sparse graphs** or when edges arrive as a flat list!
- **Prim (with Min-Heap)** works on an **Adjacency List** in **$O((V + E) \log V)$**—never needing to sort edges that aren't even reachable!
- **Prim (without Heap, scanning `minKey[]` linearly)** runs in **$O(V^2)$**—which **beats Kruskal's $O(V^2 \log V)$** on **dense graphs** where $E \approx V^2$!

---

## 2. Visual-First: Prim's Expanding Frontier Cut

### Inline SVG: Prim's Algorithm Mid-Run Showing Inside Tree (`S`), Frontier Cut, and Cheapest Crossing Edge

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Prim MST expanding frontier cut highlighting in-MST nodes and cheapest crossing edge">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Prim's Growing Tree From A: Frontier Cut Between In-MST {A, B, D} and Outside {C, E, F}</text>
  <rect x="30" y="50" width="275" height="205" rx="16" fill="#EFF6FF" stroke="#0284C7" stroke-dasharray="6 4" stroke-width="2"/>
  <text x="167" y="242" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0369A1">In-MST Set S = {A, B, D}</text>
  <line x1="90" y1="108" x2="225" y2="92" stroke="#059669" stroke-width="3.2"/>
  <text x="155" y="88" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">1</text>
  <line x1="90" y1="108" x2="145" y2="195" stroke="#059669" stroke-width="3.2"/>
  <text x="102" y="160" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">3</text>
  <line x1="225" y1="92" x2="415" y2="92" stroke="#D97706" stroke-width="3.2"/>
  <text x="330" y="82" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#B45309">2 ← MIN CUT EDGE!</text>
  <line x1="225" y1="92" x2="415" y2="195" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 3"/>
  <text x="338" y="142" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">6</text>
  <line x1="145" y1="195" x2="415" y2="195" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 3"/>
  <text x="330" y="214" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">4</text>
  <line x1="415" y1="92" x2="540" y2="145" stroke="#CBD5E1" stroke-width="2"/>
  <text x="488" y="108" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">7</text>
  <line x1="415" y1="195" x2="540" y2="145" stroke="#CBD5E1" stroke-width="2"/>
  <text x="488" y="186" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">5</text>
  <circle cx="90" cy="108" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="90" y="113" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">A</text>
  <circle cx="225" cy="92" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="225" y="97" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">B</text>
  <circle cx="145" cy="195" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="145" y="200" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">D</text>
  <circle cx="415" cy="92" r="20" fill="#FEF3C7" stroke="#D97706" stroke-width="2.4"/>
  <text x="415" y="97" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#92400E">C</text>
  <circle cx="415" cy="195" r="20" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
  <text x="415" y="200" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">E</text>
  <circle cx="540" cy="145" r="20" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>
  <text x="540" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">F</text>
  <rect x="582" y="54" width="156" height="200" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
  <text x="598" y="78" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F172A">Min-PQ Frontier</text>
  <text x="598" y="106" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#B45309">(w=2, B→C) ★</text>
  <text x="598" y="130" font-family="IBM Plex Mono, monospace" font-size="12" fill="#334155">(w=4, D→E)</text>
  <text x="598" y="154" font-family="IBM Plex Mono, monospace" font-size="12" fill="#64748B">(w=6, B→E)</text>
  <text x="598" y="192" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#047857">Pop (2, C) next!</text>
  <text x="598" y="210" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Later when (6, E)</text>
  <text x="598" y="226" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">pops, skip if E∈S.</text>
  <text x="24" y="280" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Notice how Prim looks almost identical to Dijkstra — the ONLY difference is Priority = edge weight w(u,v), NOT cumulative dist[u] + w(u,v)!</text>
</svg>

### Mermaid View: Prim's Lazy-PQ Loop vs. Kruskal's Global-Sort Loop

```mermaid
flowchart LR
    subgraph Prim["Prim's Algorithm (Vertex-Centric)"]
        P1["Push (0, start) to Min-PQ"] --> P2["Pop min (w, u)"]
        P2 --> P3{"inMST[u]?"}
        P3 -- Yes --> P2
        P3 -- No --> P4["Mark inMST[u]=true, add w<br/>Push (w(u,v), v) for unvisited v"]
        P4 --> P2
    end
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Pseudocode (`PRIM_MST` Using Lazy Min-Priority Queue)
```text
function PRIM_MST(V, adj, start = 0):
    inMST[0..V-1] ← false
    pq ← MinPriorityQueue()            // stores (edgeWeight, vertex, parent)
    pq.push((0, start, NULL))
    mstEdges ← []
    totalWeight ← 0

    while not pq.isEmpty() and length(mstEdges) < V:
        (w, u, p) ← pq.popMin()
        if inMST[u]: continue          // Lazy deletion: skip stale entries!
        inMST[u] ← true
        totalWeight ← totalWeight + w
        if p != NULL: mstEdges.append((p, u, w))
        for each (v, weight) in adj[u]:
            if not inMST[v]:
                pq.push((weight, v, u))
    return (mstEdges, totalWeight)
```

### Dry-Run State Table: Prim Starting at `A` on the 6-Node Graph Above

| Step | Popped `(w, u, p)` | Action | `inMST` Set | Min-PQ Frontier After Step | Total Weight |
| :---: | :---: | :--- | :--- | :--- | :---: |
| Init | — | Push `(0, A, -)` | `{}` | `[(0, A)]` | `0` |
| 1 | `(0, A, -)` | Add `A`; push `(1, B, A)`, `(3, D, A)` | `{A}` | `[(1,B,A), (3,D,A)]` | `0` |
| 2 | `(1, B, A)` | Accept `A–B (1)`; push `(2, C, B)`, `(6, E, B)` | `{A, B}` | `[(2,C,B), (3,D,A), (6,E,B)]` | `1` |
| 3 | `(2, C, B)` | Accept `B–C (2)`; push `(7, F, C)` | `{A, B, C}` | `[(3,D,A), (6,E,B), (7,F,C)]` | `3` |
| 4 | `(3, D, A)` | Accept `A–D (3)`; push `(4, E, D)` | `{A, B, C, D}` | `[(4,E,D), (6,E,B), (7,F,C)]` | `6` |
| 5 | `(4, E, D)` | Accept `D–E (4)`; push `(5, F, E)` | `{A, B, C, D, E}` | `[(5,F,E), (6,E,B), (7,F,C)]` | `10` |
| 6 | `(5, F, E)` | Accept `E–F (5)` → All 6 in MST! | `{A,B,C,D,E,F}` | Stale `(6,E), (7,F)` ignored! | **`15`** |

---

## 4. Simple Big-O Analysis & Prim vs. Kruskal Head-to-Head

| Implementation | Time Complexity | Space | Best Graph Type |
| :--- | :---: | :---: | :--- |
| **Prim (Binary Min-Heap + Adj List)** | **$O((V + E) \log V) = O(E \log V)$** | $O(V + E)$ | General & Medium-Dense |
| **Prim (Unsorted Array + Adj Matrix)** | **$O(V^2)$** | $O(V^2)$ | **Very Dense ($E \approx V^2$)** |
| **Prim (Fibonacci Heap)** | $O(E + V \log V)$ | $O(V + E)$ | Theoretical optimal |
| **Kruskal (Sort + DSU)** | **$O(E \log E) = O(E \log V)$** | $O(V + E)$ | **Sparse ($E \approx V$) / Edge Lists** |

**Plain-English Intuition**:
- **Why does lazy-PQ Prim still run in $O(E \log V)$ even though duplicate vertex entries enter the heap?** At most **one entry per edge** ($E$ pushes total) ever enters the heap, so heap size is $\le E \le V^2$, and $\log(E) \le 2 \log V = O(\log V)$. Thus $E$ pushes + $E$ pops take $O(E \log V)$—matching an indexed decrease-key heap with half the code complexity!

---

### Additional Worked Samples

#### Sample A — Prim's MST vs. Dijkstra's Shortest-Path Tree Divergence
Consider a 3-node triangle: `S–A (weight 6)`, `S–B (weight 6)`, `A–B (weight 1)`:
- **Prim starting at `S`**: Pops `S–A (6)`, then immediately grabs `A–B (1)` → MST total weight = **`7`**, though path `S→A→B` costs `7`.
- **Dijkstra starting at `S`**: Pops `S–A (6)` AND `S–B (6)` (since `6 + 1 = 7 > 6`) → Shortest-path tree total weight = **`12`**, giving distance `6` to `B`!

#### Sample B — Starting Prim From Two Different Vertices (`A` vs. `F`)
On the 6-node graph in Section 2 (`A-B:1, B-C:2, A-D:3, D-E:4, E-F:5, B-E:6, C-F:7`):
- **Start at `A`**: Acceptance order is `A–B(1) → B–C(2) → A–D(3) → D–E(4) → E–F(5)` (Total = `15`).
- **Start at `F`**: Acceptance order is `F–E(5) → E–D(4) → D–A(3) → A–B(1) → B–C(2)` (Total = **`15`** — exact same 5 edges in a different order!).

#### Sample C — Multiple Valid MSTs Under Tied Weights
Take a square `A–B (5)`, `B–C (5)`, `C–D (5)`, `D–A (5)` with diagonal `A–C (8)`:
- Removing *any* one of the 4 outer edges gives a valid MST of total weight **`15`**. Prim and Kruskal may pick different tied edges, yet both are guaranteed to produce the exact same optimal weight `15`.

---

## 5. Common Pitfalls

1. **Confusing Prim's Priority (`w(u, v)`) With Dijkstra's Priority (`dist[u] + w(u, v)`)**: Prim wants the cheapest *single edge* connecting a new vertex to the existing tree; Dijkstra wants the shortest *cumulative path* from the source `S`! Mixing them up produces completely wrong trees!
2. **Marking `inMST[v] = true` When *Pushing* Into the PQ (BFS Habit!)**: NEVER mark `inMST[v] = true` on push! A cheaper edge to `v` might arrive later before `v` is popped (like `(4, E, D)` beating `(6, E, B)` in Step 4 above!). Only mark `inMST[u] = true` when `u` is **popped** from the PQ!
3. **Forgetting the `if inMST[u]: continue` Guard**: Without skipping already-settled vertices on pop, stale entries like `(6, E, B)` get added a second time, creating cycles and inflating `totalWeight`!
4. **Assuming Prim Finds a Minimum Spanning Forest Automatically**: Starting Prim from a single vertex `0` only spans `0`'s connected component. Loop over all unvisited vertices if the graph may be disconnected.

---

## 6. Questions & Answers

**Q1. Why is it a fatal bug in Prim's Algorithm to mark `inMST[v] = true` when pushing `v` into the Priority Queue (unlike BFS)?**
<details><summary>Show Answer</summary>

In BFS, every edge has weight 1, so the first time you see `v` is guaranteed to be optimal. In weighted graphs, the first edge you see touching `v` might be expensive (e.g., weight `6` from `B`), while a later edge (weight `4` from `D`) is cheaper! Waiting to mark `inMST[u] = true` until `u` is **popped as the global minimum** guarantees we lock in only the cheapest possible frontier edge to `u`.

</details>

**Q2. On a complete graph with $V = 2{,}000$ vertices ($E \approx 2{,}000{,}000$ edges), which MST algorithm is faster: Kruskal ($O(E \log E)$) or array-based Prim ($O(V^2)$)?**
<details><summary>Show Answer</summary>

**Array-based Prim ($O(V^2)$)**!
- Kruskal must sort $2{,}000{,}000$ edges: $2 \times 10^6 \times \log_2(2 \times 10^6) \approx 4.2 \times 10^7$ comparisons.
- Array-based Prim does $V^2 = 4 \times 10^6$ simple array scans—roughly **10× fewer operations** with zero heap or sorting overhead!

</details>

**Q3. Can the Minimum Spanning Tree produced by Prim differ from the Shortest-Path Tree produced by Dijkstra starting at the exact same source `S`?**
<details><summary>Show Answer</summary>

**Yes!** Take a triangle `S–A (weight 5)`, `S–B (weight 5)`, `A–B (weight 2)`:
- **Prim's MST** picks `S–A (5)` and `A–B (2)` → total tree weight = **7**, but path `S→A→B` costs `7`!
- **Dijkstra's Shortest-Path Tree** picks `S–A (5)` and `S–B (5)` → shortest path to `B` is **5**, even though the total tree weight is **10**!

</details>

**Q4. Does starting Prim's Algorithm from a different root vertex `S'` ever change the total weight of the MST?**
<details><summary>Show Answer</summary>

**Never!** Every connected undirected graph has a unique optimal MST total weight. Starting from any vertex `S'` always produces an MST of that exact minimum total weight (and the exact same set of edges if all weights are distinct).

</details>

**Q5. How do you test whether a graph is connected after running Prim's Algorithm from vertex `0`?**
<details><summary>Show Answer</summary>

Count how many vertices were marked `inMST[u] = true` (or check `mstEdges.length === V - 1`). If fewer than $V$ vertices were settled before the PQ emptied, the remaining vertices lie in disconnected component(s).

</details>
