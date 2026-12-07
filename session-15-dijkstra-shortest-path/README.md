# Session 15: Dijkstra's Shortest Path Algorithm

> **Part V — Weighted & Advanced Graph Algorithms** · Estimated study time: 60 minutes

## 1. Intuition First: Weighted BFS With a Greedy Guarantee

In Session 10, BFS found shortest paths when every road took `1` minute. Now suppose every road has a **non-negative** travel time $w(u, v) \ge 0$ (minutes, miles, or network milliseconds). How does GPS navigation compute the fastest route from your home `S` to every other intersection?

**Edsger Dijkstra (1956)** invented the single most famous shortest-path algorithm using one core operation—**Edge Relaxation**—paired with a **Min-Priority Queue**:

> **Edge Relaxation on `(u → v, w)`**:
> *"Right now, our best-known trip to `v` costs `dist[v]`. What if we travel to `u` (`dist[u]`) and then cross `(u → v)`? If `dist[u] + w < dist[v]`, we found a shortcut—update `dist[v] = dist[u] + w` and `parent[v] = u`!"*

At every step, Dijkstra **pops the unsettled vertex `u` with the globally smallest `dist[u]`** from the Min-Priority Queue and **locks `dist[u]` in permanently**!

### Why Is Locking `u` Permanently Guaranteed Correct When All $w \ge 0$?
Suppose `u` has the smallest `dist[u]` among all unsettled vertices. Could some *other* longer detour through an unsettled vertex `x` (`dist[x] >= dist[u]`) ever loop around and arrive at `u` with a smaller total distance?
**NO!** Because every remaining edge on that detour has weight **$\ge 0$**, a path starting at cost `dist[x] >= dist[u]` can only stay the same or grow *larger*—it can **never shrink**!

### Concrete Counterexample: How ONE Negative Edge Breaks Dijkstra!
Now drop the non-negative assumption! Look at the 3-node graph on the right of the SVG below:
- `S → A` (weight `4`)
- `S → B` (weight `5`)
- `B → A` (weight **`-3`**!)

Dijkstra pops `A` first (`dist[A] = 4 < 5`) and **permanently settles `A = 4`**. Next it pops `B` (`dist[B] = 5`) and sees `B → A` giving `5 + (-3) = 2 < 4`—too late! Dijkstra already locked `A` as settled (or if you re-open settled nodes, worst-case runtime explodes exponentially!). That exact failure motivates **Bellman-Ford** in Session 16!

---

## 2. Visual-First: Edge Relaxation & The Negative-Edge Counterexample

### Inline SVG: Dijkstra Relaxation Graph (Left) vs. Negative-Edge Failure Counterexample (Right)

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dijkstra shortest path example and negative weight edge counterexample">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">A. Working Weighted Graph (All w ≥ 0 → Optimal)</text>
  <text x="455" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#B91C1C">B. Negative Edge Breaks Dijkstra!</text>
  <line x1="432" y1="16" x2="432" y2="278" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="80" y1="150" x2="178" y2="85" stroke="#059669" stroke-width="2.8"/>
  <polygon points="157,93 166,93 162,102" fill="#059669"/>
  <text x="118" y="106" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">2</text>
  <line x1="80" y1="150" x2="178" y2="215" stroke="#94A3B8" stroke-width="2"/>
  <polygon points="157,207 166,207 162,198" fill="#94A3B8"/>
  <text x="118" y="202" font-family="IBM Plex Mono, monospace" font-size="12" fill="#475569">6</text>
  <line x1="178" y1="85" x2="178" y2="215" stroke="#059669" stroke-width="2.8"/>
  <polygon points="173,189 178,198 183,189" fill="#059669"/>
  <text x="190" y="155" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">3</text>
  <line x1="178" y1="85" x2="315" y2="85" stroke="#94A3B8" stroke-width="2"/>
  <polygon points="289,80 298,85 289,90" fill="#94A3B8"/>
  <text x="246" y="75" font-family="IBM Plex Mono, monospace" font-size="12" fill="#475569">7</text>
  <line x1="178" y1="215" x2="315" y2="85" stroke="#059669" stroke-width="2.8"/>
  <polygon points="295,97 304,95 301,104" fill="#059669"/>
  <text x="260" y="158" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">1</text>
  <line x1="178" y1="215" x2="315" y2="215" stroke="#059669" stroke-width="2.8"/>
  <polygon points="289,210 298,215 289,220" fill="#059669"/>
  <text x="246" y="236" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">5</text>
  <line x1="315" y1="85" x2="386" y2="150" stroke="#059669" stroke-width="2.8"/>
  <polygon points="366,138 375,140 372,131" fill="#059669"/>
  <text x="364" y="106" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">2</text>
  <line x1="315" y1="215" x2="386" y2="150" stroke="#94A3B8" stroke-width="2"/>
  <polygon points="366,162 375,160 372,169" fill="#94A3B8"/>
  <text x="364" y="202" font-family="IBM Plex Mono, monospace" font-size="12" fill="#475569">3</text>
  <circle cx="80" cy="150" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="80" y="155" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">S:0</text>
  <circle cx="178" cy="85" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="178" y="90" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">A:2</text>
  <circle cx="178" cy="215" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="178" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">B:5</text>
  <circle cx="315" cy="85" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="315" y="90" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">C:6</text>
  <circle cx="315" cy="215" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="315" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">D:10</text>
  <circle cx="386" cy="150" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="386" y="155" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">T:8</text>
  <text x="225" y="274" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#047857">Shortest Path S→T: S→A→B→C→T = 2+3+1+2 = 8</text>
  <line x1="485" y1="145" x2="595" y2="85" stroke="#0284C7" stroke-width="2.4"/>
  <polygon points="574,90 583,91 579,99" fill="#0284C7"/>
  <text x="530" y="102" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#0369A1">4</text>
  <line x1="485" y1="145" x2="595" y2="205" stroke="#64748B" stroke-width="2.4"/>
  <polygon points="574,200 583,199 579,191" fill="#64748B"/>
  <text x="530" y="196" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#475569">5</text>
  <line x1="595" y1="205" x2="595" y2="85" stroke="#DC2626" stroke-width="2.8" stroke-dasharray="5 3"/>
  <polygon points="590,111 595,102 600,111" fill="#DC2626"/>
  <text x="615" y="150" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#DC2626">-3 !!</text>
  <circle cx="485" cy="145" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="485" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">S:0</text>
  <circle cx="595" cy="85" r="20" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="595" y="90" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#991B1B">A:4?</text>
  <circle cx="595" cy="205" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="595" y="210" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">B:5</text>
  <text x="645" y="110" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#B91C1C">Dijkstra locks</text>
  <text x="645" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#B91C1C">A = 4 first,</text>
  <text x="645" y="142" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">missing true</text>
  <text x="645" y="158" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#059669">S→B→A = 2!</text>
</svg>

### Mermaid View: Dijkstra's Lazy-Deletion Priority Queue Flow

```mermaid
flowchart LR
    Init["dist[S]=0, others=∞<br/>PQ.push((0, S))"] --> Pop["Pop min (d, u) from Min-PQ"]
    Pop --> Stale{"d > dist[u]?<br/>(Stale duplicate?)"}
    Stale -- Yes --> Pop
    Stale -- No --> Relax["For each (v, w) in adj[u]:<br/>if dist[u] + w < dist[v]:<br/>  dist[v] = dist[u] + w<br/>  parent[v] = u<br/>  PQ.push((dist[v], v))"]
    Relax --> Done{"PQ empty?"}
    Done -- No --> Pop
    Done -- Yes --> End["Optimal dist[] & parent[] Ready!"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Pseudocode (`DIJKSTRA` With Lazy Min-Priority Queue)
```text
function DIJKSTRA(V, adj, S):
    dist[0..V-1]   ← ∞
    parent[0..V-1] ← NULL
    dist[S] ← 0
    pq ← MinPriorityQueue()
    pq.push((0, S))

    while not pq.isEmpty():
        (d, u) ← pq.popMin()
        if d > dist[u]: continue               // CRITICAL: Skip stale PQ entry!

        for each (v, w) in adj[u]:
            if dist[u] + w < dist[v]:          // Edge Relaxation!
                dist[v]   ← dist[u] + w
                parent[v] ← u
                pq.push((dist[v], v))
    return (dist, parent)
```

### Dry-Run State Table on the 6-Node Graph (A above: `S, A, B, C, D, T`)

| Step | Popped `(d, u)` | Relaxations Performed | Min-PQ After Step | `dist` `[S, A, B, C, D, T]` |
| :---: | :---: | :--- | :--- | :--- |
| Init | — | `dist[S] = 0` | `[(0, S)]` | `[0, ∞, ∞, ∞, ∞, ∞]` |
| 1 | `(0, S)` | `A: ∞→2`, `B: ∞→6` | `[(2, A), (6, B)]` | `[0, 2, 6, ∞, ∞, ∞]` |
| 2 | `(2, A)` | `B: 6→5` (improved!), `C: ∞→9` | `[(5, B), (6, B*), (9, C)]` | `[0, 2, 5, 9, ∞, ∞]` |
| 3 | `(5, B)` | `C: 9→6` (improved!), `D: ∞→10` | `[(6, B*), (6, C), (9, C*), (10, D)]` | `[0, 2, 5, 6, 10, ∞]` |
| 4 | `(6, B*)` | **`6 > dist[B]=5` → SKIP STALE!** | `[(6, C), (9, C*), (10, D)]` | `[0, 2, 5, 6, 10, ∞]` |
| 5 | `(6, C)` | `T: ∞→8` | `[(8, T), (9, C*), (10, D)]` | `[0, 2, 5, 6, 10, 8]` |
| 6 | `(8, T)` | No outgoing edges | `[(9, C*), (10, D)]` | `[0, 2, 5, 6, 10, 8]` |
| 7 | `(9, C*)` | `9 > 6` → SKIP STALE | `[(10, D)]` | `[0, 2, 5, 6, 10, 8]` |
| 8 | `(10, D)` | `T: 10+3=13 ≥ 8` (no improve) → Done! | `[]` | **`[0, 2, 5, 6, 10, 8]`** |

Look at Step 4: `(6, B*)` is a textbook example of **lazy deletion**—we pushed `(5, B)` without hunting down `(6, B)` inside the heap, and skipped `(6, B)` in $O(1)$ when it eventually popped!

---

## 4. Simple Big-O Analysis

| Implementation | Time Complexity | Auxiliary Space |
| :--- | :---: | :---: |
| **Binary Min-Heap + Adj List** (Standard) | **$O((V + E) \log V)$** | $O(V + E)$ |
| Unsorted Array + Adj Matrix (Dense) | $O(V^2)$ | $O(V^2)$ |
| Fibonacci Heap + Adj List | $O(E + V \log V)$ | $O(V + E)$ |

**Plain-English Intuition**:
- **Why is each edge relaxed at most once?** Because we skip stale entries (`if d > dist[u]: continue`), every vertex `u` has its outgoing adjacency list `adj[u]` scanned **at most once** across the entire algorithm! Therefore, at most **$E$ pushes** and **$E$ pops** ever happen in the binary heap, taking $O((V + E) \log V)$ time!

---

### Additional Worked Samples

#### Sample A — One Vertex Relaxed THREE Times Before Settling (Lazy Deletion in Action)
Edges from `S`: `S→T (20)`, `S→A (2)`, `A→T (10)`, `A→B (3)`, `B→T (4)`:
1. Pop `S (0)` → `dist[T] = 20`, push `(20, T)`, `(2, A)`.
2. Pop `A (2)` → `2 + 10 = 12 < 20`, update `dist[T] = 12`, push `(12, T)`, `(5, B)`.
3. Pop `B (5)` → `5 + 4 = 9 < 12`, update `dist[T] = 9`, push `(9, T)`.
4. Pop `(9, T)` → **Settled at `9`!** Later pops `(12, T)` and `(20, T)` both fail `d > dist[T]` and are skipped in $O(1)$!

#### Sample B — Zero-Weight Edges (Still Valid for Dijkstra!)
Suppose a subway transfer between `Platform_1` and `Platform_2` has weight **`0`** (`dist[u] + 0 < dist[v]`):
- Does weight `0` break Dijkstra? **NO!** Dijkstra only requires **$w(u, v) \ge 0$** (non-negative). Zero-weight edges never shrink a path below the currently popped minimum!

#### Sample C — Why Early Exit Only Works on `POP`, Never on `PUSH`
In Sample A, `T` was first pushed into the PQ at Step 1 with distance `20`. Stopping as soon as `T` entered the PQ would return **`20`** (wrong!). Waiting until `T` is **popped** as the minimum element returns the true optimal distance **`9`**.

---

## 5. Common Pitfalls

1. **Forgetting `if d > dist[u]: continue` (Stale-Entry Guard)**: Without this one line, every stale duplicate re-scans all outgoing edges of `u`—degrading runtime to $O(E^2 \log V)$ on dense graphs!
2. **Running Dijkstra on Graphs With Negative Edge Weights**: Even ONE negative edge can cause permanently settled vertices to hold wrong distances! Use **Bellman-Ford** (Session 16) whenever negative weights exist.
3. **Stopping Immediately When `v == target` Is *Relaxed* Instead of *Popped***: Just because you *saw* an edge to `T` (say `dist[T] = 15`) doesn't mean it's the shortest path! You may ONLY early-exit when `u == target` is **popped from the Min-PQ** (settled!).
4. **Assuming "Adding $+100$ to Every Edge Fixes Negative Weights"**: NO! Adding $+100$ to every edge penalizes a 3-edge path by $+300$ while penalizing a 1-edge path by only $+100$—completely changing which path is shortest!

---

## 6. Questions & Answers

**Q1. Suppose all edge weights in a directed graph are either `0` or `1`. Can you beat Dijkstra's $O((V + E)\log V)$?**
<details><summary>Show Answer</summary>

**Yes — 0-1 BFS in $O(V + E)$!** Replace the Priority Queue with a **Deque (double-ended queue)**. Whenever relaxing a `0`-weight edge improves `dist[v]`, push `v` to the **FRONT** of the deque; whenever relaxing a `1`-weight edge improves `dist[v]`, push `v` to the **BACK**! Every operation is $O(1)$, eliminating the $\log V$ heap factor!

</details>

**Q2. Explain why "shifting all edge weights by $+|w_{\min}|$" does NOT fix Dijkstra for negative weights.**
<details><summary>Show Answer</summary>

Because different paths contain **different numbers of edges**! Take path 1: `S → T` (1 edge of weight `5`) vs. path 2: `S → A → B → T` (3 edges of weights `1, 1, -2`, total = `0`). Adding `+2` to every edge turns path 1 into `7` and path 2 into `3 + 3 + 0 = 6` — okay, now try adding `+10`: path 1 becomes `15` while path 2 becomes `11 + 11 + 8 = 30`, flipping the winner!

</details>

**Q3. If you only need the shortest distance from `S` to ONE destination `T`, at what exact moment is it 100% safe to terminate Dijkstra early?**
<details><summary>Show Answer</summary>

The exact moment `T` is **popped from the Min-Priority Queue** (after passing the stale check `d == dist[T]`). At that moment, `T` has the smallest distance of all remaining unsettled vertices, so its distance can never be improved further.

</details>

**Q4. In a weighted graph with all positive weights, what happens if you accidentally use a Max-Heap instead of a Min-Heap in Dijkstra?**
<details><summary>Show Answer</summary>

Dijkstra would settle the *farthest* discovered vertex first—breaking the greedy optimality invariant completely! Once settled, a shorter path discovered later would be ignored (or cause wrong `dist[]` values).

</details>

**Q5. How do you find the shortest path that minimizes `(totalCost, numberOfHops)` (breaking equal-cost ties by fewest edges)?**
<details><summary>Show Answer</summary>

Store a tuple `(dist[u], hops[u])` in the Min-PQ and compare lexicographically: relax `(u → v, w)` if `dist[u] + w < dist[v]` OR (`dist[u] + w == dist[v]` AND `hops[u] + 1 < hops[v]`). Runtime remains **$O((V + E) \log V)$**!

</details>
