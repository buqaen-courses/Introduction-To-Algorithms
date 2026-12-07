# Session 10: Breadth-First Search (BFS) & Shortest Paths

> **Part IV — Graph Foundations & Traversals** · Estimated study time: 55 minutes

## 1. Intuition First: Ripples Expanding Across a Pond

Drop a pebble into a still pond at source vertex `S`. A circular ripple spreads outward:
- **Wave 0** hits `S` itself (distance `0`).
- **Wave 1** hits every neighbor `1` hop away from `S`.
- **Wave 2** hits every unvisited vertex `2` hops away from `S`.
- **Wave $k$** hits every vertex whose shortest path from `S` uses exactly $k$ edges!

**Breadth-First Search (BFS)** simulates this exact expanding wavefront using a **FIFO Queue** (`Q`) plus three clean arrays:
- `visited[v]` (boolean): Prevents revisiting vertices or looping infinitely around cycles!
- `dist[v]`: Minimum number of edges from `S` to `v` (initialized to `∞`, with `dist[S] = 0`).
- `parent[v]`: The vertex that first discovered `v`—letting us reconstruct the exact shortest path backwards from any target to `S`!

### Why Does BFS Guarantee Shortest Paths on Unweighted Graphs?
Because the queue is strictly **First-In, First-Out**, BFS finishes exploring **every** vertex at distance $d$ before dequeuing *any* vertex at distance $d + 1$. Therefore, the very **first time** vertex `v` is discovered from some vertex `u` at distance $d$, no shorter path to `v` can possibly exist—otherwise `v` would already have been discovered in an earlier wave!

### Bonus Superpower: Bipartiteness (2-Coloring) Testing
Can you split a graph's vertices into **two teams (Blue & Amber)** so every edge connects opposite teams (no internal team edges)? Run BFS and color the source `Blue`; whenever you discover an unvisited neighbor, give it the **opposite color**. If you ever see an edge connecting two vertices of the **same color**, the graph contains an **odd-length cycle** and is **NOT bipartite**!

---

## 2. Visual-First: BFS Distance Ripples & Shortest-Path Tree

### Inline SVG: Expanding BFS Waves From Source `A`

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BFS traversal showing distance layers 0, 1, 2, 3 and shortest path tree edges">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">BFS From Source A: Expanding Distance Layers &amp; Shortest-Path Tree (Solid = Tree Edge)</text>
  <rect x="34" y="48" width="120" height="206" rx="10" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
  <rect x="174" y="48" width="145" height="206" rx="10" fill="#F0FDF4" stroke="#BBF7D0" stroke-width="1"/>
  <rect x="339" y="48" width="145" height="206" rx="10" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1"/>
  <rect x="504" y="48" width="120" height="206" rx="10" fill="#FEF2F2" stroke="#FECACA" stroke-width="1"/>
  <text x="94" y="70" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#1D4ED8">dist = 0</text>
  <text x="246" y="70" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">dist = 1</text>
  <text x="411" y="70" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#B45309">dist = 2</text>
  <text x="564" y="70" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#B91C1C">dist = 3</text>
  <line x1="94" y1="154" x2="246" y2="112" stroke="#0284C7" stroke-width="2.5"/>
  <line x1="94" y1="154" x2="246" y2="198" stroke="#0284C7" stroke-width="2.5"/>
  <line x1="246" y1="112" x2="246" y2="198" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 4"/>
  <line x1="246" y1="112" x2="411" y2="112" stroke="#059669" stroke-width="2.5"/>
  <line x1="246" y1="198" x2="411" y2="198" stroke="#059669" stroke-width="2.5"/>
  <line x1="246" y1="198" x2="411" y2="112" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 4"/>
  <line x1="411" y1="112" x2="564" y2="154" stroke="#D97706" stroke-width="2.5"/>
  <line x1="411" y1="198" x2="564" y2="154" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5 4"/>
  <circle cx="94" cy="154" r="22" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="94" y="159" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#FFFFFF">A</text>
  <circle cx="246" cy="112" r="21" fill="#FFFFFF" stroke="#059669" stroke-width="2.2"/>
  <text x="246" y="117" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">B</text>
  <circle cx="246" cy="198" r="21" fill="#FFFFFF" stroke="#059669" stroke-width="2.2"/>
  <text x="246" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">C</text>
  <circle cx="411" cy="112" r="21" fill="#FFFFFF" stroke="#D97706" stroke-width="2.2"/>
  <text x="411" y="117" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#92400E">D</text>
  <circle cx="411" cy="198" r="21" fill="#FFFFFF" stroke="#D97706" stroke-width="2.2"/>
  <text x="411" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#92400E">E</text>
  <circle cx="564" cy="154" r="22" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="564" y="159" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#991B1B">F</text>
  <text x="642" y="110" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F172A">Shortest Path</text>
  <text x="642" y="132" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">A → B → D → F</text>
  <text x="642" y="154" font-family="IBM Plex Mono, monospace" font-size="12" fill="#475569">Length = 3</text>
  <text x="642" y="190" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#64748B">Dashed = non-tree</text>
  <text x="642" y="206" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#64748B">edges (B–C shows</text>
  <text x="642" y="222" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#B91C1C">NOT bipartite!)</text>
  <text x="24" y="278" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Notice edge B–C connects two nodes in the SAME layer (dist=1) → triangle A–B–C (odd cycle of length 3) proves graph is NOT bipartite!</text>
</svg>

### Mermaid View: BFS Discovery & Queue Lifecycle

```mermaid
flowchart LR
    Start["Mark visited[S]=true<br/>dist[S]=0, parent[S]=NULL<br/>Q.enqueue(S)"] --> Loop{"Queue Q empty?"}
    Loop -- No --> Deq["u ← Q.dequeue()"]
    Deq --> ForNbr["For each neighbor v in adj[u]"]
    ForNbr --> Vis{"visited[v] == false?"}
    Vis -- Yes --> Mark["Mark visited[v] = true NOW!<br/>dist[v] = dist[u] + 1<br/>parent[v] = u<br/>Q.enqueue(v)"]
    Vis -- No --> Skip["Skip v (already discovered)"]
    Mark --> Loop
    Skip --> Loop
    Loop -- Yes --> Done["Done: dist[] & parent[] complete!"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Pseudocode (`BFS` & Path Reconstruction)
```text
function BFS(adj, S):
    visited[0..V-1] ← false
    dist[0..V-1]    ← ∞
    parent[0..V-1]  ← NULL

    visited[S] ← true               // CRITICAL: mark BEFORE pushing to queue!
    dist[S] ← 0
    Q ← empty Queue
    Q.enqueue(S)

    while not Q.isEmpty():
        u ← Q.dequeue()
        for each v in adj[u]:
            if not visited[v]:
                visited[v] ← true   // Prevents duplicate pushes into Q!
                dist[v] ← dist[u] + 1
                parent[v] ← u
                Q.enqueue(v)
    return (dist, parent)
```

### Dry-Run State Table on the 6-Node Graph (A–F above, neighbors sorted alphabetically)

| Step | Dequeued `u` | Newly Discovered Neighbors | Queue `Q` After Step (Front → Back) | `dist` `[A, B, C, D, E, F]` | `parent` `[A, B, C, D, E, F]` |
| :---: | :---: | :--- | :--- | :--- | :--- |
| Init | — | `A` | `[A]` | `[0, ∞, ∞, ∞, ∞, ∞]` | `[-, -, -, -, -, -]` |
| 1 | `A` | `B, C` | `[B, C]` | `[0, 1, 1, ∞, ∞, ∞]` | `[-, A, A, -, -, -]` |
| 2 | `B` | `D` (`A, C` already visited!) | `[C, D]` | `[0, 1, 1, 2, ∞, ∞]` | `[-, A, A, B, -, -]` |
| 3 | `C` | `E` (`A, B, D` already visited!) | `[D, E]` | `[0, 1, 1, 2, 2, ∞]` | `[-, A, A, B, C, -]` |
| 4 | `D` | `F` (`B, C` already visited!) | `[E, F]` | `[0, 1, 1, 2, 2, 3]` | `[-, A, A, B, C, D]` |
| 5 | `E` | none (`C, F` already visited!) | `[F]` | `[0, 1, 1, 2, 2, 3]` | `[-, A, A, B, C, D]` |
| 6 | `F` | none (`D, E` already visited!) | `[]` (Done!) | **`[0, 1, 1, 2, 2, 3]`** | **`[-, A, A, B, C, D]`** |

Trace backwards from `F` via `parent[]`: `F ← D ← B ← A` → Shortest path **`A → B → D → F`** (3 hops).

---

## 4. Simple Big-O Analysis

| Metric | Adjacency List | Adjacency Matrix |
| :--- | :---: | :---: |
| **Time Complexity** | **$O(V + E)$** | $O(V^2)$ |
| **Auxiliary Space** (`Q`, `visited`, `dist`, `parent`) | **$O(V)$** | $O(V)$ |
| Shortest Path Reconstruction (`S → T`) | $O(V)$ | $O(V)$ |

**Plain-English Intuition**:
- **Why is BFS $O(V + E)$?** Because we set `visited[v] = true` the instant `v` is enqueued, **every vertex enters and leaves the queue at most once** ($O(V)$), and **every edge in `adj[u]` is scanned at most twice** (once from each endpoint in an undirected graph, or once in a directed graph → $O(E)$). Total work = $O(V + E)$!

---

### Additional Worked Samples

#### Sample A — Multi-Source BFS (Distance to Nearest Exit in a 1D/2D Grid)
Suppose exits sit at `(0, 0)` and `(2, 3)` in a `3 × 4` open room:
- **Init**: Push BOTH `(0, 0)` and `(2, 3)` into Queue `Q` at once with `dist = 0`!
- **Wave 1**: Marks every cell 1 step from *either* exit with `dist = 1`.
- **Wave 2**: Marks every cell 2 steps away with `dist = 2`.
- Result: Every cell learns its distance to the **closest exit** in a single **$O(R \cdot C)$** pass!

#### Sample B — Word Ladder (`HIT → COG` Changing 1 Letter per Step)
Dictionary: `{HIT, HOT, DOT, DOG, LOT, LOG, COG}`. Connect two words by an undirected edge if they differ in exactly 1 character:
- Layer 0: `HIT` (`dist = 0`)
- Layer 1: `HOT` (`dist = 1`)
- Layer 2: `DOT, LOT` (`dist = 2`)
- Layer 3: `DOG, LOG` (`dist = 3`)
- Layer 4: **`COG` (`dist = 4`)** → Shortest transformation: **`HIT → HOT → DOT → DOG → COG`**!

#### Sample C — Bipartite Check: 4-Cycle (Pass) vs. 5-Cycle (Fail)
- **Square `A—B—C—D—A` (length 4, even)**: `A=Blue`, `B,D=Amber`, `C=Blue`. Every edge connects Blue to Amber → **Bipartite!**
- **Pentagon `A—B—C—D—E—A` (length 5, odd)**: `A=Blue`, `B,E=Amber`, `C,D=Blue` → edge `C—D` connects **Blue to Blue** → **NOT Bipartite!**

---

## 5. Common Pitfalls

1. **Marking `visited[u] = true` on `DEQUEUE` Instead of `ENQUEUE`!** This is the #1 BS CS exam & coding bug. If you wait until `dequeue()` to mark `visited`, multiple nodes in the same layer will enqueue the same neighbor `F` over and over—exploding queue size and blowing up runtime on dense graphs! **Always mark `visited[v] = true` right when you enqueue `v`.**
2. **Running BFS on a Weighted Graph Expecting Shortest Weighted Paths**: BFS only counts **edge hops**! A 2-hop path of total weight `2` loses to a 1-hop edge of weight `100` under BFS. Use **Dijkstra's Algorithm** (Session 15) for non-negative edge weights.
3. **Forgetting Disconnected Graphs When Testing Bipartiteness**: Starting BFS from only vertex `0` misses disconnected components! Loop `for v = 0..V-1: if color[v] == UNCOLORED: run BFS(v)`.
4. **Using `O(n)` `Array.shift()` for the Queue**: Use a ring buffer or a moving `head` index (`queue[head++]`) so every dequeue stays $O(1)$.

---

## 6. Questions & Answers

**Q1. Why does marking `visited[v] = true` at `enqueue` time (instead of `dequeue` time) matter so much?**
<details><summary>Show Answer</summary>

Suppose vertices `B` and `C` (both at distance 1) both point to `D`. When `B` is dequeued, `B` pushes `D` into the queue. If `D` is *not* marked visited immediately, when `C` is dequeued next, `C` sees `visited[D] == false` and pushes a **duplicate copy of `D`** into the queue (and overwrites `parent[D]`). On complete or layered graphs, duplicates can multiply exponentially! Marking on enqueue guarantees every vertex is enqueued **at most once**.

</details>

**Q2. Can a single BFS run find the shortest path from MULTIPLE sources simultaneously (e.g., distance from every cell in a city grid to the nearest hospital)?**
<details><summary>Show Answer</summary>

**Yes — Multi-Source BFS!** Simply enqueue **all** hospital cells at initialization with `dist[h] = 0` and `visited[h] = true`, then run standard BFS! The ripples spread outward from all hospitals simultaneously in **$O(V + E)$** total time—no need to run separate BFS calls from each hospital!

</details>

**Q3. Is every Tree guaranteed to be Bipartite?**
<details><summary>Show Answer</summary>

**Yes!** A graph is bipartite if and only if it contains **no odd-length cycles**. Trees have **no cycles at all**, so coloring nodes by depth parity (`depth % 2 == 0` Blue, `depth % 2 == 1` Amber) is always a valid 2-coloring!

</details>

**Q4. In an undirected graph, if BFS discovers an edge `(u, v)` to an already-visited node `v`, what can `|dist[u] - dist[v]|` possibly be?**
<details><summary>Show Answer</summary>

Only **`0` or `1`**! Why? If `dist[v] <= dist[u] - 2`, then when `v` was dequeued earlier, `u` would have been discovered immediately at distance `dist[v] + 1 <= dist[u] - 1`, contradicting `dist[u]`. And if `dist[u] == dist[v]` (same layer!), that edge closes an **odd cycle**!

</details>

**Q5. Give a 3-vertex weighted graph where BFS fails to find the cheapest path from `A` to `C`.**
<details><summary>Show Answer</summary>

Edges: `A — C (weight 10)`, `A — B (weight 1)`, `B — C (weight 2)`.
- **BFS** picks the 1-hop edge `A → C` (total weight **10**).
- The true shortest weighted path is `A → B → C` (total weight **3**)!

</details>
