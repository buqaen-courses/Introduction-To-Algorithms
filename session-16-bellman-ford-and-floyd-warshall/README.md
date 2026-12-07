# Session 16: Bellman-Ford & Floyd-Warshall Algorithms

> **Part V — Weighted & Advanced Graph Algorithms** · Estimated study time: 60 minutes

## 1. Intuition First: Handling Negative Weights, Negative Cycles & All-Pairs Routing

Dijkstra is lightning-fast, yet it breaks the moment a graph contains **negative edge weights** (such as financial arbitrage exchange rates, energy regeneration in robotics, or latency credits). Moreover, what if you need shortest paths not from one source, but between **EVERY pair of cities $(i, j)$**?

This final session completes your shortest-path toolkit with two classic Dynamic Programming algorithms:

### A. Bellman-Ford (Single-Source, Allows Negative Weights & Detects Negative Cycles!)
Think of how many edges a simple shortest path (without cycles) can possibly contain in a graph of $V$ vertices: **at most $V - 1$ edges**!
- **Pass 1** (relax ALL $E$ edges once): guarantees every optimal path of **1 edge** is found.
- **Pass 2** (relax ALL $E$ edges again): guarantees every optimal path of **$\le 2$ edges** is found.
- ...
- **Pass $V - 1$**: guarantees **every optimal simple shortest path** (up to $V - 1$ edges) is 100% converged!
- **Pass $V$ (The Negative-Cycle Detector!)**: Run ONE extra relaxation pass over all edges. If **ANY** edge `(u → v, w)` STILL improves `dist[u] + w < dist[v]`, then a path with $V$ edges beat every $(V-1)$-edge path—which is ONLY possible if a **reachable negative-weight cycle** exists (meaning shortest paths can spiral down to $-\infty$)!

### B. Floyd-Warshall (All-Pairs Shortest Paths — $O(V^3)$ Dynamic Programming!)
Instead of running Bellman-Ford $V$ separate times, **Floyd-Warshall** maintains a $V \times V$ matrix `D[i][j]` and unlocks intermediate "layover" vertices one at a time (`k = 0, 1, ..., V - 1`):
> **Recurrence**: Can flying `i → k → j` beat our current best `i → j`?
> $$D[i][j] = \min\big(D[i][j],\ D[i][k] + D[k][j]\big)$$
In just **4 lines of code** (`for k, for i, for j`), Floyd-Warshall computes the shortest path between **every pair of vertices**—even with negative edges (and detects a negative cycle the instant any diagonal entry `D[i][i] < 0`)!

---

## 2. Visual-First: Bellman-Ford Negative Cycle & Floyd-Warshall Pivot `k`

### Inline SVG: Bellman-Ford Pass-V Negative-Cycle Alarm vs. Floyd-Warshall Layover Shortcut

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bellman-Ford negative cycle detection and Floyd-Warshall intermediate vertex relaxation">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">A. Bellman-Ford: Negative Cycle Detection (Pass V)</text>
  <text x="412" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">B. Floyd-Warshall: Unlocking Layover Vertex k</text>
  <line x1="388" y1="16" x2="388" y2="278" stroke="#CBD5E1" stroke-width="1.5"/>
  <line x1="72" y1="145" x2="164" y2="95" stroke="#0284C7" stroke-width="2.4"/>
  <polygon points="144,100 153,101 149,109" fill="#0284C7"/>
  <text x="110" y="108" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#0369A1">3</text>
  <line x1="164" y1="95" x2="306" y2="95" stroke="#DC2626" stroke-width="2.6"/>
  <polygon points="280,90 289,95 280,100" fill="#DC2626"/>
  <text x="235" y="84" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#DC2626">+2</text>
  <line x1="306" y1="95" x2="235" y2="205" stroke="#DC2626" stroke-width="2.6"/>
  <polygon points="242,184 242,194 251,189" fill="#DC2626"/>
  <text x="288" y="160" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#DC2626">-6</text>
  <line x1="235" y1="205" x2="164" y2="95" stroke="#DC2626" stroke-width="2.6"/>
  <polygon points="170,115 170,105 179,110" fill="#DC2626"/>
  <text x="176" y="162" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#DC2626">+1</text>
  <circle cx="72" cy="145" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="72" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">S</text>
  <circle cx="164" cy="95" r="19" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="164" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#991B1B">A</text>
  <circle cx="306" cy="95" r="19" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="306" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#991B1B">B</text>
  <circle cx="235" cy="205" r="19" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="235" y="210" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#991B1B">C</text>
  <text x="195" y="246" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">Cycle A→B→C→A = +2 - 6 + 1 = -3 &lt; 0!</text>
  <text x="195" y="266" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Pass 4 still shrinks dist[] → Negative Cycle Detected!</text>
  <path d="M 455 188 Q 575 232 695 188" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="575" y="226" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" fill="#64748B">Old D[i][j] = 10</text>
  <line x1="455" y1="188" x2="575" y2="95" stroke="#059669" stroke-width="2.8"/>
  <polygon points="554,104 563,104 560,113" fill="#059669"/>
  <text x="498" y="132" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">D[i][k] = 3</text>
  <line x1="575" y1="95" x2="695" y2="188" stroke="#059669" stroke-width="2.8"/>
  <polygon points="675,179 684,180 680,171" fill="#059669"/>
  <text x="652" y="132" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">D[k][j] = 4</text>
  <circle cx="455" cy="188" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="455" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">i</text>
  <circle cx="575" cy="95" r="22" fill="#D1FAE5" stroke="#059669" stroke-width="2.4"/>
  <text x="575" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">k</text>
  <circle cx="695" cy="188" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="695" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">j</text>
  <text x="575" y="256" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#047857">D[i][j] = min(10, 3 + 4) = 7</text>
  <text x="575" y="274" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">CRITICAL: Pivot loop k MUST be the outermost loop!</text>
</svg>

### Mermaid Decision Guide: Choosing the Right Shortest-Path Algorithm (Complete Course Map!)

```mermaid
flowchart TD
    Start["Need Shortest Paths in Graph G = (V, E)"] --> Scope{"Single-Source or<br/>All-Pairs?"}
    Scope -- "All-Pairs (Small/Dense V ≤ 500)" --> FW["Floyd-Warshall<br/>O(V³) time, O(V²) space<br/>Handles negative edges"]
    Scope -- "Single-Source" --> Unw{"All edges unweighted<br/>(weight = 1)?"}
    Unw -- Yes --> BFS["BFS — O(V + E)"]
    Unw -- No --> DAG{"Is graph a DAG?"}
    DAG -- Yes --> Topo["Topo-Sort DP — O(V + E)<br/>Even with negative weights!"]
    DAG -- No --> Neg{"Any negative<br/>edge weights?"}
    Neg -- "No (all w ≥ 0)" --> Dijk["Dijkstra (Min-PQ)<br/>O((V + E) log V)"]
    Neg -- "Yes" --> BF["Bellman-Ford — O(V · E)<br/>Detects negative cycles!"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Tables

### Pseudocode: Bellman-Ford & Floyd-Warshall
```text
function BELLMAN_FORD(V, edges, S):
    dist[0..V-1] ← ∞; dist[S] ← 0
    for pass ← 1 to V - 1:
        changed ← false
        for each (u, v, w) in edges:
            if dist[u] != ∞ and dist[u] + w < dist[v]:
                dist[v] ← dist[u] + w
                changed ← true
        if not changed: break                    // Early convergence optimization!

    // Pass V: Negative-weight cycle check
    for each (u, v, w) in edges:
        if dist[u] != ∞ and dist[u] + w < dist[v]:
            return ERROR("Negative-weight cycle reachable from S!")
    return dist

function FLOYD_WARSHALL(V, W):                   // W[i][j] = weight (0 on diag, ∞ if no edge)
    D ← copy of W
    for k ← 0 to V - 1:                          // k MUST be the OUTERMOST loop!
        for i ← 0 to V - 1:
            for j ← 0 to V - 1:
                if D[i][k] + D[k][j] < D[i][j]:
                    D[i][j] ← D[i][k] + D[k][j]
    // If any D[i][i] < 0, a negative cycle exists!
    return D
```

### Dry-Run State Table 1: Bellman-Ford on Dijkstra's Counterexample (`S=0, A=1, B=2, T=3` with edges `0→1(4), 0→2(5), 2→1(-3), 1→3(2)`)

| Pass | Relaxed Edges (Order: `0→1, 0→2, 2→1, 1→3`) | `dist[S, A, B, T]` After Pass | Changed? |
| :---: | :--- | :--- | :---: |
| Init | — | `[0, ∞, ∞, ∞]` | — |
| Pass 1 | `0→1 (4)`, `0→2 (5)`, `2→1 (5-3=2!)`, `1→3 (2+2=4)` | `[0, 2, 5, 4]` | Yes |
| Pass 2 | No edge improves `dist[]`! | `[0, 2, 5, 4]` | **No → Early Stop!** |
| Pass V (`4`) | No edge improves → **No negative cycle!** | **`[0, 2, 5, 4]`** (Exact!) | — |

### Dry-Run State Table 2: Floyd-Warshall on 3-Vertex Graph (`0→1: 4`, `1→2: -2`, `0→2: 5`, `2→0: 1`)

| Step | Matrix `D` (`rows 0, 1, 2`) | Shortcuts Unlocked |
| :--- | :--- | :--- |
| Initial (`W`) | `0:[0, 4, 5]`, `1:[∞, 0, -2]`, `2:[1, ∞, 0]` | Direct edges only |
| After `k = 0` | `0:[0, 4, 5]`, `1:[∞, 0, -2]`, `2:[1, 5, 0]` | `2→0→1 = 1 + 4 = 5` |
| After `k = 1` | `0:[0, 4, 2]`, `1:[∞, 0, -2]`, `2:[1, 5, 0]` | `0→1→2 = 4 + (-2) = 2` (beats 5!) |
| After `k = 2` | `0:[0, 4, 2]`, `1:[-1, 0, -2]`, `2:[1, 5, 0]` | `1→2→0 = -2 + 1 = -1`! (Diag all `0` → no neg cycle!) |

---

## 4. Simple Big-O Analysis (Grand Comparison of All Shortest-Path Algorithms)

| Algorithm | Scope | Negative Edges? | Negative Cycles? | Time Complexity | Space |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **BFS** | Single-Source (Unweighted) | No | No | **$O(V + E)$** | $O(V)$ |
| **Dijkstra (Binary Heap)** | Single-Source | **No** | **No** | **$O((V + E) \log V)$** | $O(V + E)$ |
| **Bellman-Ford** | Single-Source | **Yes** | **Detects!** | **$O(V \cdot E)$** | $O(V)$ |
| **Floyd-Warshall** | **All-Pairs** | **Yes** | **Detects (`D[i][i] < 0`)!** | **$O(V^3)$** | $O(V^2)$ |

**Plain-English Intuition**:
- **Why is Bellman-Ford $O(V \cdot E)$?** Up to $V - 1$ outer passes, each scanning all $E$ edges in $O(E)$ time! On sparse graphs ($E \approx V$) that is $O(V^2)$; on dense graphs ($E \approx V^2$) that hits $O(V^3)$—which is why Dijkstra's $O((V + E)\log V)$ wins overwhelmingly whenever weights are non-negative.

---

### Additional Worked Samples

#### Sample A — Currency Arbitrage Loop via Bellman-Ford
Suppose exchange rates are `USD → EUR (0.90)`, `EUR → GBP (0.85)`, `GBP → USD (1.35)`:
- Product around the loop: $0.90 \times 0.85 \times 1.35 = \mathbf{1.03275 > 1}$ (+3.275% risk-free profit!).
- Convert weights via $w = -\ln(\text{rate})$:
  - `USD → EUR`: $+0.1054$, `EUR → GBP`: $+0.1625$, `GBP → USD`: $-0.3001$.
  - Cycle sum: $+0.1054 + 0.1625 - 0.3001 = \mathbf{-0.0322 < 0}$ → Pass $V$ of Bellman-Ford flags the arbitrage loop automatically!

#### Sample B — Worst-Case Reverse Edge Order (Why All $V - 1$ Passes Are Needed)
Take a simple 4-node line `0 → 1 (1) → 2 (1) → 3 (1)`, but list the edges **backwards** in the edge array: `[(2→3, 1), (1→2, 1), (0→1, 1)]`:
- **Pass 1**: Only `0→1` relaxes (`dist = [0, 1, ∞, ∞]`).
- **Pass 2**: Only `1→2` relaxes (`dist = [0, 1, 2, ∞]`).
- **Pass 3 (`V - 1`)**: Only `2→3` relaxes (`dist = [0, 1, 2, 3]`).
Because edge order is arbitrary, a path of $V - 1$ edges may propagate only 1 hop per pass—proving why $V - 1$ passes are necessary in the worst case!

#### Sample C — Floyd-Warshall for Transitive Closure (Boolean Reachability)
Replace `min` with `OR` (`||`) and `+` with `AND` (`&&`):
```text
for k ← 0 to V - 1:
    for i ← 0 to V - 1:
        for j ← 0 to V - 1:
            reach[i][j] ← reach[i][j] OR (reach[i][k] AND reach[k][j])
```
In 4 lines, you know whether **every vertex `i` can reach every vertex `j`** (Warshall's Algorithm)!

---

## 5. Common Pitfalls

1. **Putting `k` as the INNERMOST Loop in Floyd-Warshall (`for i, for j, for k`)!** This is the single most famous Floyd-Warshall bug! If `k` is not the **outermost** loop, you try to combine unfinished paths that haven't yet allowed earlier intermediate nodes—producing silently wrong distances! **Always loop `k` outermost: `for k → for i → for j`!**
2. **Overflowing `∞ + w` in Bellman-Ford or Floyd-Warshall**: In C++/Java with `INT_MAX`, adding a positive weight to `INT_MAX` wraps around to `-2,147,483,648`! Always guard with `if (dist[u] != INF)` before adding `w`!
3. **Confusing "Negative Edge" With "Negative Cycle"**: A single negative edge (like `2 → 1 (-3)` above) has perfectly well-defined finite shortest paths! Only a **negative-weight cycle** (sum of weights around a loop `< 0`) makes shortest paths undefined ($-\infty$).
4. **Thinking Pass `V` of Bellman-Ford Detects Unreachable Negative Cycles**: If a negative cycle sits in a disconnected island unreachable from `S`, `dist[u]` stays `∞`, so `dist[u] != ∞` skips it! To detect *any* negative cycle anywhere in $G$, initialize ALL `dist[0..V-1] = 0` (equivalent to a virtual super-source with 0-weight edges to every vertex).

---

## 6. Questions & Answers

**Q1. Why does Bellman-Ford run exactly $V - 1$ relaxation passes before checking for negative cycles on pass $V$?**
<details><summary>Show Answer</summary>

In any $V$-vertex graph without negative cycles, a shortest path never repeats a vertex (a non-negative cycle only adds wasted cost). A simple path visiting at most all $V$ vertices contains at most **$V - 1$ edges**. Since pass $k$ guarantees optimality for all paths of $\le k$ edges, $V - 1$ passes guarantee complete convergence. Any further improvement on pass $V$ mathematically proves a negative cycle!

</details>

**Q2. How do currency trading desks use Bellman-Ford to detect Foreign Exchange Arbitrage (risk-free profit loops like `USD → EUR → JPY → USD > 1.0`)?**
<details><summary>Show Answer</summary>

A profit loop satisfies $r_1 \cdot r_2 \cdot \dots \cdot r_k > 1$. Take $-\ln(\cdot)$ of both sides:
$$-\ln(r_1) - \ln(r_2) - \dots - \ln(r_k) < 0$$
Set each currency edge weight to $w(u, v) = -\ln(\text{rate}(u, v))$! Finding an arbitrage profit loop transforms **identically** into detecting a **negative-weight cycle** via Bellman-Ford!

</details>

**Q3. In Floyd-Warshall, how can you tell after the triple loop finishes whether the graph contains ANY negative-weight cycle?**
<details><summary>Show Answer</summary>

Check the main diagonal `D[i][i]` for every vertex `i = 0..V-1`! Initially `D[i][i] = 0`. If **`D[i][i] < 0`** for any `i`, there is a round-trip path from `i` back to `i` with strictly negative total cost—proving a negative cycle!

</details>

**Q4. You need All-Pairs Shortest Paths on a SPARSE graph with $V = 5{,}000$, $E = 15{,}000$, and all non-negative edge weights. Should you use Floyd-Warshall or run Dijkstra $V$ times?**
<details><summary>Show Answer</summary>

**Run Dijkstra $V$ times!**
- **Floyd-Warshall**: $V^3 = 5{,}000^3 = \mathbf{1.25 \times 10^{11}}$ operations (~100+ seconds!).
- **$V \times$ Dijkstra**: $V \cdot (V + E) \log_2 V \approx 5{,}000 \times 20{,}000 \times 12.3 \approx \mathbf{1.2 \times 10^9}$ operations (**~100× faster!**).
*(And if a sparse graph has negative edges too, **Johnson's Algorithm** runs Bellman-Ford once to reweight edges non-negatively, then runs $V \times$ Dijkstra!)*

</details>

**Q5. How do you reconstruct the actual shortest path between `i` and `j` (not just the distance) in Floyd-Warshall?**
<details><summary>Show Answer</summary>

Maintain a second $V \times V$ matrix `next[i][j]` initialized to `j` whenever edge `(i, j)` exists. Inside the relaxation `if (D[i][k] + D[k][j] < D[i][j])`, set **`next[i][j] = next[i][k]`**! Then to print the path from `i` to `j`, simply walk `curr = next[curr][j]` until `curr == j`!

</details>
