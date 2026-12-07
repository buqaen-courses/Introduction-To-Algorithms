# Session 13: Disjoint Set Union (Union-Find) & Kruskal's MST

> **Part V — Weighted & Advanced Graph Algorithms** · Estimated study time: 60 minutes

## 1. Intuition First: Wiring Cities Together for Minimum Cost

Suppose an electrical utility must connect $V$ towns with fiber cables. Every candidate link $(u, v)$ has a construction cost $w(u, v)$. We want a subset of edges that:
1. Connects **all $V$ vertices** into a single connected network.
2. Uses **no cycles** (a cycle wastes cable!), meaning exactly **$V - 1$ edges** — a **Spanning Tree**.
3. Achieves the **smallest possible sum of edge weights** — a **Minimum Spanning Tree (MST)**.

### Why Greedy Works: The Cut Property Intuition
Slice the vertices into ANY two non-empty groups $(S, V \setminus S)$ (a **cut**). Look at all edges crossing the gap between $S$ and $V \setminus S$. **The Cut Property guarantees that the single cheapest edge crossing that cut MUST belong to some MST!** (If an MST skipped it and used a pricier crossing edge instead, swapping in the cheaper edge would still connect both halves at strictly lower total cost!)

**Kruskal's Algorithm** exploits the Cut Property with astonishing simplicity:
1. **Sort all edges** in ascending order of weight (cheapest first).
2. Walk through the sorted edges one by one. For each edge `(u, v)`:
   - If `u` and `v` are currently in **different components**, **ACCEPT** `(u, v)` into the MST and merge their components!
   - If `u` and `v` are already in the **same component**, adding `(u, v)` would create a cycle → **REJECT** it!
3. Stop as soon as you have accepted **$V - 1$ edges**!

### The Secret Engine: Disjoint Set Union (DSU / Union-Find)
How do we test *"Are `u` and `v` in the same component?"* and *"Merge their components"* millions of times in nearly **$O(1)$**?
Represent each component as a rooted up-tree stored in a flat `parent[]` array, supercharged with two tiny optimizations:
1. **Union by Rank (or Size)**: Always attach the **shorter** tree under the root of the **taller** tree (keeps tree height $\le \log_2 V$).
2. **Path Compression**: Inside `find(x)`, point **every node on the path directly to the root**!

Combined, `find` and `union` run in amortized **$O(\alpha(V))$** time, where $\alpha$ is the **Inverse Ackermann Function**—for every input size smaller than the number of atoms in the observable universe ($10^{80}$), **$\alpha(V) \le 4$**! Practically **$O(1)$**!

---

## 2. Visual-First: DSU Path Compression & Kruskal's Edge Selection

### Inline SVG: DSU Path Compression (Before → After `find(4)`) & Resulting Kruskal MST

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DSU Path Compression flattening a chain and Kruskal MST edge selection">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">A. DSU Path Compression: find(4) Flattens the Chain</text>
  <text x="415" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">B. Kruskal's MST (6 Nodes, Total Weight = 15)</text>
  <line x1="388" y1="16" x2="388" y2="278" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="90" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#64748B">Before find(4)</text>
  <line x1="90" y1="128" x2="90" y2="94" stroke="#64748B" stroke-width="2"/>
  <line x1="90" y1="180" x2="90" y2="146" stroke="#64748B" stroke-width="2"/>
  <line x1="90" y1="232" x2="90" y2="198" stroke="#64748B" stroke-width="2"/>
  <circle cx="90" cy="80" r="17" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="90" y="85" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">0</text>
  <circle cx="90" cy="132" r="17" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="90" y="137" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">1</text>
  <circle cx="90" cy="184" r="17" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="90" y="189" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">2</text>
  <circle cx="90" cy="236" r="17" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
  <text x="90" y="241" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">4</text>
  <text x="166" y="152" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#059669">find(4)</text>
  <text x="166" y="168" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">─────►</text>
  <text x="285" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#047857">After Compression (Depth = 1!)</text>
  <line x1="230" y1="168" x2="275" y2="96" stroke="#059669" stroke-width="2.2"/>
  <line x1="285" y1="168" x2="285" y2="98" stroke="#059669" stroke-width="2.2"/>
  <line x1="340" y1="168" x2="295" y2="96" stroke="#059669" stroke-width="2.2"/>
  <circle cx="285" cy="84" r="18" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="285" y="89" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">0</text>
  <circle cx="230" cy="180" r="17" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="230" y="185" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">1</text>
  <circle cx="285" cy="180" r="17" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="285" y="185" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">2</text>
  <circle cx="340" cy="180" r="17" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="340" y="185" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">4</text>
  <text x="285" y="230" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">All future find(4) calls take 1 hop!</text>
  <line x1="450" y1="95" x2="570" y2="75" stroke="#059669" stroke-width="3"/>
  <text x="510" y="75" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">1</text>
  <line x1="570" y1="75" x2="695" y2="95" stroke="#059669" stroke-width="3"/>
  <text x="635" y="75" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">2</text>
  <line x1="450" y1="95" x2="450" y2="215" stroke="#059669" stroke-width="3"/>
  <text x="434" y="158" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">3</text>
  <line x1="570" y1="75" x2="570" y2="215" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="584" y="148" font-family="IBM Plex Mono, monospace" font-size="11" fill="#DC2626">6 (skip)</text>
  <line x1="450" y1="215" x2="570" y2="215" stroke="#059669" stroke-width="3"/>
  <text x="510" y="236" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">4</text>
  <line x1="570" y1="215" x2="695" y2="215" stroke="#059669" stroke-width="3"/>
  <text x="632" y="236" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">5</text>
  <line x1="695" y1="95" x2="695" y2="215" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="720" y="158" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#DC2626">7</text>
  <circle cx="450" cy="95" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="450" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">A</text>
  <circle cx="570" cy="75" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="570" y="80" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">B</text>
  <circle cx="695" cy="95" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="695" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">C</text>
  <circle cx="450" cy="215" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="450" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">D</text>
  <circle cx="570" cy="215" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="570" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">E</text>
  <circle cx="695" cy="215" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="695" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">F</text>
  <text x="575" y="274" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="600" fill="#047857">Solid green = MST edges (1+2+3+4+5 = 15) · Dashed red = Cycle skipped</text>
</svg>

### Mermaid View: Kruskal's Pipeline With DSU Cycle Guard

```mermaid
flowchart LR
    Sort["Sort all E edges by weight ascending<br/>O(E log E)"] --> Loop["Next lightest edge (u, v, w)"]
    Loop --> Check{"find(u) == find(v)?"}
    Check -- "Yes (Cycle!)" --> Reject["Reject edge"]
    Check -- "No (Safe Cut Edge!)" --> Accept["union(u, v) & Add to MST<br/>mstEdges++"]
    Accept --> Done{"mstEdges == V - 1?"}
    Reject --> Loop
    Done -- No --> Loop
    Done -- Yes --> End["Complete MST Found!"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Pseudocode (DSU + Kruskal's MST)
```text
function FIND(parent, x):
    if parent[x] != x:
        parent[x] ← FIND(parent, parent[x])     // Path Compression!
    return parent[x]

function UNION(parent, rank, a, b):
    ra ← FIND(parent, a); rb ← FIND(parent, b)
    if ra == rb: return false                   // Already in same set (cycle!)
    if rank[ra] < rank[rb]: SWAP(ra, rb)
    parent[rb] ← ra                             // Attach shorter tree under taller!
    if rank[ra] == rank[rb]: rank[ra] ← rank[ra] + 1
    return true

function KRUSKAL_MST(V, edges):
    SORT edges by weight ascending              // O(E log E)
    parent ← [0, 1, ..., V-1]; rank ← [0, ..., 0]
    mst ← []
    for each (u, v, w) in edges:
        if UNION(parent, rank, u, v):
            mst.append((u, v, w))
            if length(mst) == V - 1: break      // Early exit!
    return mst
```

### Dry-Run State Table: Kruskal's Algorithm on the 6-Node Graph (A–F above)

| Step | Candidate Edge `(u, v, w)` | `find(u)` vs `find(v)` | Decision | Disjoint Sets After Step | MST Weight |
| :---: | :---: | :---: | :---: | :--- | :---: |
| Init | — | — | — | `{A}, {B}, {C}, {D}, {E}, {F}` | `0` |
| 1 | `(A, B, 1)` | `A ≠ B` | **ACCEPT** | `{A, B}, {C}, {D}, {E}, {F}` | `1` |
| 2 | `(B, C, 2)` | `A ≠ C` | **ACCEPT** | `{A, B, C}, {D}, {E}, {F}` | `3` |
| 3 | `(A, D, 3)` | `A ≠ D` | **ACCEPT** | `{A, B, C, D}, {E}, {F}` | `6` |
| 4 | `(D, E, 4)` | `A ≠ E` | **ACCEPT** | `{A, B, C, D, E}, {F}` | `10` |
| 5 | `(E, F, 5)` | `A ≠ F` | **ACCEPT** | `{A, B, C, D, E, F}` (`V-1=5` edges → **STOP!**) | **`15`** |
| (Skip) | `(B, E, 6)`, `(C, F, 7)` | Already connected! | Not even needed (early exit) | `{A, B, C, D, E, F}` | `15` |

---

## 4. Simple Big-O Analysis

| Operation / Algorithm | Time Complexity | Auxiliary Space |
| :--- | :---: | :---: |
| DSU `find(x)` / `union(a, b)` (both optimizations) | **$O(\alpha(V)) \approx O(1)$ amortized** | $O(V)$ |
| DSU `find(x)` (Union by Rank ONLY, no compression) | $O(\log V)$ | $O(V)$ |
| **Kruskal's MST** (Sorting edges + DSU) | **$O(E \log E) = O(E \log V)$** | $O(V + E)$ |

**Plain-English Intuition**:
- **Why is $O(E \log E)$ equal to $O(E \log V)$?** Because in a simple graph, $E \le V^2$, so $\log_2 E \le \log_2(V^2) = 2 \log_2 V = \Theta(\log V)$!
- **What dominates Kruskal's runtime?** Sorting the $E$ edges ($O(E \log E)$)! The DSU calls themselves take only $O(E \cdot \alpha(V))$, which is practically linear!

---

### Additional Worked Samples

#### Sample A — Kruskal With Negative Edge Weights (Still 100% Optimal!)
Edges on `{A, B, C, D}`: `(A, B, -5)`, `(B, C, -2)`, `(C, D, 4)`, `(A, C, -1)`, `(B, D, 6)`:
- Sorted ascending: `(-5: A-B)`, `(-2: B-C)`, `(-1: A-C)`, `(4: C-D)`, `(6: B-D)`.
- Accept `A–B (-5)`, accept `B–C (-2)`, **reject** `A–C (-1)` (cycle `A-B-C`!), accept `C–D (4)` → **Total MST weight = `-3`**!

#### Sample B — Disconnected Graph Producing a Minimum Spanning Forest
Edges on `{0, 1, 2, 3, 4}`: `(0,1,2), (1,2,3), (0,2,5)` and `(3,4,1)`:
- Kruskal accepts `(3,4,1)`, `(0,1,2)`, `(1,2,3)`, rejects `(0,2,5)`.
- Stops with **`3` edges (`< V - 1 = 4`)** and 2 components `{0,1,2}` and `{3,4}` — a valid **Minimum Spanning Forest** of weight `6`!

#### Sample C — Maximum Spanning Tree for High-Bandwidth Backbone
Given fiber link capacities in Gbps: `(A,B,10), (B,C,40), (A,C,25), (C,D,30), (B,D,15)`:
- Sort **descending**: `(B,C,40)`, `(C,D,30)`, `(A,C,25)`, `(B,D,15)`, `(A,B,10)`.
- Accept `(B,C,40)`, `(C,D,30)`, `(A,C,25)` → `3 = V - 1` edges! Total max bandwidth = **`95 Gbps`**.

---

## 5. Common Pitfalls

1. **Forgetting `parent[x] = FIND(parent, parent[x])` (Path Compression)**: Merely calling `return FIND(parent, parent[x])` without assigning back to `parent[x]` disables path compression completely!
2. **Updating `rank[ra]++` Even When `rank[ra] != rank[rb]`**: Only increment `rank[ra]` when two trees of **equal** rank merge! Merging a shorter tree under a taller tree does **not** increase height!
3. **Comparing `parent[u] == parent[v]` Directly Instead of `FIND(u) == FIND(v)`**: Two nodes in the same component can have different immediate parents until `FIND` walks up to their shared root!
4. **Running Kruskal on a Disconnected Graph Expecting an MST**: On a disconnected graph, Kruskal naturally computes a **Minimum Spanning Forest** with fewer than $V - 1$ edges—always check `mst.length === V - 1` if full connectivity is required!

---

## 6. Questions & Answers

**Q1. Does Kruskal's Algorithm still work correctly if some edges have NEGATIVE weights?**
<details><summary>Show Answer</summary>

**Yes!** Unlike Dijkstra's Shortest Path, MST algorithms (both Kruskal and Prim) work effortlessly with **negative, zero, and positive weights**! Adding a constant $+C$ to every edge weight shifts every spanning tree's total cost by $(V - 1)C$, leaving the relative ordering of all spanning trees completely unchanged.

</details>

**Q2. When is a graph guaranteed to have a UNIQUE Minimum Spanning Tree?**
<details><summary>Show Answer</summary>

Whenever **all edge weights are distinct**! (If ties exist, different tie-breaking orders can yield different MSTs that all share the exact same optimal total weight.)

</details>

**Q3. If the edges of a graph are ALREADY sorted by weight (or weights are small integers `1..100` sortable with Counting Sort in $O(E)$), what is Kruskal's time complexity?**
<details><summary>Show Answer</summary>

**$O(E \cdot \alpha(V))$** — practically **linear time**! Without the $O(E \log E)$ comparison sort bottleneck, Kruskal reduces to a single linear scan of the edges paired with near-$O(1)$ Union-Find operations.

</details>

**Q4. Suppose you want a *Maximum* Spanning Tree (maximizing total network bandwidth instead of minimizing cost). How do you adapt Kruskal's Algorithm?**
<details><summary>Show Answer</summary>

Simply sort the edges in **descending order** (heaviest first) and run the exact same DSU cycle check!

</details>

**Q5. After running `UNION(0, 1)`, `UNION(2, 3)`, `UNION(0, 2)` with Union by Rank (all initial ranks `0`), what is the final rank of root `0`?**
<details><summary>Show Answer</summary>

- `UNION(0, 1)`: equal rank `0` → `parent[1] = 0`, `rank[0] = 1`.
- `UNION(2, 3)`: equal rank `0` → `parent[3] = 2`, `rank[2] = 1`.
- `UNION(0, 2)`: equal rank `1` → `parent[2] = 0`, **`rank[0] = 2`**.

</details>
