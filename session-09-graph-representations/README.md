# Session 09: Graph Representations

> **Part IV — Graph Foundations & Traversals** · Estimated study time: 50 minutes

## 1. Intuition First: Breaking Free From Tree Hierarchies

Trees are wonderful, yet they forbid cycles and restrict every node to a single parent. Real networks refuse to stay hierarchical:
- **Road maps** have intersections, one-way streets, loops, and travel times.
- **Social networks** link millions of people in dense clusters of friendships.
- **Software dependency graphs** link packages to shared libraries.
- **Internet routers** connect fiber links with varying latencies.

A **Graph** $G = (V, E)$ consists of a set of **vertices (nodes)** $V$ and a set of **edges (links)** $E$:
- **Undirected vs. Directed (Digraph)**: Undirected edges $\{u, v\}$ are two-way roads; directed edges $(u \to v)$ are one-way streets (giving each vertex an **in-degree** and an **out-degree**).
- **Unweighted vs. Weighted**: Weighted edges attach a numerical cost $w(u, v)$ (distance, latency, dollar cost).
- **Sparse vs. Dense**: A simple graph with $|V|$ vertices can have up to $|V|(|V|-1)$ directed edges (or $\frac{|V|(|V|-1)}{2}$ undirected).
  - **Sparse**: $|E| \approx O(|V|)$ (e.g., road networks—each intersection connects to ~3–4 streets, even with 10 million intersections!).
  - **Dense**: $|E| \approx \Theta(|V|^2)$ (e.g., all-pairs airline flight distance matrices).

---

## 2. Visual-First: Adjacency List vs. Adjacency Matrix vs. Edge List

### Inline SVG: One Weighted Directed Graph Shown in All Three Memory Representations

<svg viewBox="0 0 760 310" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Weighted directed graph represented as Adjacency List, Adjacency Matrix, and Edge List">
  <rect x="0" y="0" width="760" height="310" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Same Graph (V = 4, E = 5) Stored Three Ways in Memory</text>
  <rect x="20" y="46" width="215" height="244" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
  <text x="128" y="68" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0369A1">Directed Weighted Graph</text>
  <line x1="82" y1="115" x2="174" y2="115" stroke="#0284C7" stroke-width="2.2"/>
  <polygon points="154,110 163,115 154,120" fill="#0284C7"/>
  <text x="128" y="106" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">4</text>
  <line x1="82" y1="115" x2="82" y2="215" stroke="#0284C7" stroke-width="2.2"/>
  <polygon points="77,194 82,203 87,194" fill="#0284C7"/>
  <text x="68" y="168" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">2</text>
  <line x1="174" y1="115" x2="174" y2="215" stroke="#0284C7" stroke-width="2.2"/>
  <polygon points="169,194 174,203 179,194" fill="#0284C7"/>
  <text x="188" y="168" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">5</text>
  <line x1="82" y1="215" x2="174" y2="115" stroke="#059669" stroke-width="2"/>
  <polygon points="156,127 165,125 162,134" fill="#059669"/>
  <text x="118" y="160" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#047857">1</text>
  <line x1="82" y1="215" x2="174" y2="215" stroke="#D97706" stroke-width="2.2"/>
  <polygon points="154,210 163,215 154,220" fill="#D97706"/>
  <text x="128" y="236" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#B45309">7</text>
  <circle cx="82" cy="115" r="18" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="82" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">0</text>
  <circle cx="174" cy="115" r="18" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="174" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">1</text>
  <circle cx="82" cy="215" r="18" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="82" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">2</text>
  <circle cx="174" cy="215" r="18" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="174" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">3</text>
  <rect x="250" y="46" width="235" height="145" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
  <text x="266" y="68" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#047857">1. Adjacency List — O(V + E)</text>
  <text x="266" y="96" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">0: [(1, w=4), (2, w=2)]</text>
  <text x="266" y="120" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">1: [(3, w=5)]</text>
  <text x="266" y="144" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">2: [(1, w=1), (3, w=7)]</text>
  <text x="266" y="168" font-family="IBM Plex Mono, monospace" font-size="12" fill="#64748B">3: []</text>
  <rect x="250" y="203" width="235" height="87" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
  <text x="266" y="225" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B45309">3. Edge List — O(E) (Kruskal / BF)</text>
  <text x="266" y="250" font-family="IBM Plex Mono, monospace" font-size="11" fill="#0F172A">[(0,1,4), (0,2,2), (1,3,5),</text>
  <text x="266" y="270" font-family="IBM Plex Mono, monospace" font-size="11" fill="#0F172A"> (2,1,1), (2,3,7)]</text>
  <rect x="500" y="46" width="240" height="244" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
  <text x="516" y="68" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0369A1">2. Adjacency Matrix — O(V²)</text>
  <text x="546" y="98" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#64748B">   0   1   2   3</text>
  <text x="518" y="126" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">0 [ ∞,  4,  2,  ∞ ]</text>
  <text x="518" y="154" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">1 [ ∞,  ∞,  ∞,  5 ]</text>
  <text x="518" y="182" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">2 [ ∞,  1,  ∞,  7 ]</text>
  <text x="518" y="210" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0F172A">3 [ ∞,  ∞,  ∞,  ∞ ]</text>
  <text x="518" y="246" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">O(1) edge check M[u][v],</text>
  <text x="518" y="264" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#B91C1C">but wastes huge RAM if sparse!</text>
</svg>

### Mermaid Decision Guide: Choosing the Right Graph Representation

```mermaid
flowchart TD
    Start["How Should I Store Graph G = (V, E)?"] --> Q1{"Need to sort or iterate<br/>ALL edges blindly?<br/>(Kruskal / Bellman-Ford)"}
    Q1 -- Yes --> EL["Edge List — O(E)<br/>Simple array of (u, v, w)"]
    Q1 -- No --> Q2{"Is the graph DENSE<br/>(|E| ≈ |V|²) or small<br/>with constant O(1) edge checks?"}
    Q2 -- Yes --> AM["Adjacency Matrix — O(V²)<br/>(Floyd-Warshall, dense Prim)"]
    Q2 -- No --> AL["Adjacency List — O(V + E)<br/>Default choice for 90% of real graphs!<br/>(BFS, DFS, Dijkstra)"]
```

---

## 3. Step-by-Step Walkthrough: Building & Inspecting an Adjacency List

### Pseudocode
```text
function BUILD_ADJ_LIST(V, edges, directed):
    adj ← array of V empty lists
    for each (u, v, w) in edges:
        adj[u].append((v, w))
        if not directed:
            adj[v].append((u, w))     // Mirror edge for undirected graphs!
    return adj

function OUT_DEGREE(adj, u):
    return length(adj[u])             // O(1) in Adjacency List, O(V) in Matrix!
```

### Dry-Run State Table: Comparing Memory & Neighbor Scan on a Road Network ($|V| = 100{,}000$, average degree $4 \implies |E| = 200{,}000$)

| Representation | Memory Footprint (Approx.) | Check `hasEdge(u, v)` | Iterate All Neighbors of `u` |
| :--- | :--- | :---: | :---: |
| **Adjacency List** | $100\text{K} + 400\text{K} \approx \mathbf{5\text{ MB}}$ | $O(\deg(u)) \approx 4$ steps | **$O(\deg(u)) \approx 4$ steps** |
| **Adjacency Matrix** | $100\text{K} \times 100\text{K} = 10^{10}$ cells $\approx \mathbf{10\text{ GB!}}$ | **$O(1)$** | $O(V) = 100{,}000$ checks! |
| **Edge List** | $200\text{K}$ tuples $\approx \mathbf{3\text{ MB}}$ | $O(E) = 200{,}000$ | $O(E) = 200{,}000$ |

Look at that real-world contrast: storing a city map of 100,000 intersections as an Adjacency Matrix explodes to **10 GB** (99.996% zeros!), while an Adjacency List takes **5 MB** and iterates neighbors 25,000× faster!

---

## 4. Simple Big-O Analysis

| Operation | Adjacency List | Adjacency Matrix | Edge List |
| :--- | :---: | :---: | :---: |
| **Space Complexity** | **$O(V + E)$** | $O(V^2)$ | **$O(E)$** |
| Check if edge `(u, v)` exists | $O(\deg(u))$ | **$O(1)$** | $O(E)$ |
| Iterate all neighbors of `u` | **$O(\deg(u))$** | $O(V)$ | $O(E)$ |
| Insert edge `(u, v)` | **$O(1)$** | **$O(1)$** | **$O(1)$** |
| Delete edge `(u, v)` | $O(\deg(u))$ | **$O(1)$** | $O(E)$ |
| Run full BFS / DFS | **$O(V + E)$** | $O(V^2)$ | $O(V \cdot E)$ |

**Plain-English Intuition (Handshaking Lemma)**:
- In any **undirected** graph, summing every vertex's degree equals exactly **$2|E|$** because each edge has two endpoints. That is why iterating over every vertex and every neighbor in an Adjacency List does $V + 2E = \mathbf{O(V + E)}$ total work—not $O(V \cdot E)$!

---

### Additional Worked Samples

#### Sample A — Undirected Social Graph (Why Adjacency Lists Win)
Suppose 5 users `{Alice, Bob, Cara, Dan, Eve}` have 4 friendships: `(Alice–Bob), (Alice–Cara), (Bob–Dan), (Cara–Eve)`:
- **Adjacency List** (8 total list entries = $2|E|$):
  `Alice: [Bob, Cara]`, `Bob: [Alice, Dan]`, `Cara: [Alice, Eve]`, `Dan: [Bob]`, `Eve: [Cara]`.
- **Adjacency Matrix**: $5 \times 5 = 25$ cells, of which **17 cells are `0`** (68% wasted—and on 10M users, 99.999% wasted!).

#### Sample B — Implicit 2D Grid Graph (Zero Explicit Edges Stored!)
In game maps, robotics, and maze puzzles, an $R \times C$ grid is a graph where each cell `(r, c)` has up to 4 neighbors `(r±1, c), (r, c±1)`:
- You do **NOT** even need an Adjacency List or Matrix! Neighbors are generated on the fly in $O(1)$ using `dirs = [[1,0], [-1,0], [0,1], [0,-1]]`.
- Here $V = R \cdot C$ and $E \le 4 R \cdot C = O(V)$, so BFS/DFS runs in **$O(R \cdot C)$**!

#### Sample C — Weighted Flight Table (When a Matrix Shines)
Suppose an airline tracks direct fuel costs among just **25 regional hubs** where almost every pair has a direct route ($E \approx 580$ out of $600$ possible pairs):
- A $25 \times 25$ float matrix occupies only **2.5 KB** (fits entirely inside L1 CPU cache!) and answers `fuelCost[u][v]` in **1 nanosecond ($O(1)$)**.

---

## 5. Common Pitfalls

1. **Forgetting to Add the Reverse Edge `(v, u)` for Undirected Graphs**: Adding only `adj[u].push(v)` accidentally turns an undirected graph into a directed graph!
2. **Using `0` as "No Edge" in a Weighted Adjacency Matrix**: What if a real edge has weight `0` (like a free transfer between subway lines)? Use **`∞` (`Infinity`)** for missing edges, never `0`!
3. **Writing `O(V · E)` Instead of `O(V + E)` for Adjacency-List Traversals**: A nested loop `for u in V: for v in adj[u]` looks quadratic, yet the inner loop executes **across the entire algorithm** only $|E|$ times total (or $2|E|$ undirected), giving $O(V + E)$!
4. **Assuming an Adjacency Matrix Is Symmetric for Directed Graphs**: Only **undirected** graphs produce symmetric matrices (`M[u][v] == M[v][u]`). Directed graphs are generally asymmetric.

---

## 6. Questions & Answers

**Q1. An undirected simple graph has 8 vertices with degrees `3, 3, 2, 2, 2, 2, 1, 1`. How many edges does it have?**
<details><summary>Show Answer</summary>

By the **Handshaking Lemma**, $\sum \deg(v) = 2|E|$:
$$3 + 3 + 2 + 2 + 2 + 2 + 1 + 1 = 16 \implies |E| = 16 / 2 = \mathbf{8\text{ edges}}.$$

</details>

**Q2. You are building a flight-search engine for 5,000 airports with 40,000 direct flight routes. Which representation should you choose, and why?**
<details><summary>Show Answer</summary>

**Adjacency List**! Out of $5{,}000^2 = 25{,}000{,}000$ possible airport pairs, only $40{,}000$ ($0.16\%$) have direct flights—it is overwhelmingly **sparse**. An Adjacency List uses $O(V + E)$ memory and lets BFS/Dijkstra inspect only actual outgoing flights per airport (average 8 instead of scanning 5,000 zeros).

</details>

**Q3. Given a directed graph stored as an Adjacency List, how long does it take to compute the `in-degree` of a single vertex `v`?**
<details><summary>Show Answer</summary>

**$O(V + E)$**! Because `adj[u]` only lists *outgoing* edges from `u`, you must scan every vertex's adjacency list to count how many times `v` appears. (If you need fast $O(1)$ in-degree queries, maintain a separate `inDegree[]` array or a reverse adjacency list!)

</details>

**Q4. When is an Adjacency Matrix genuinely better than an Adjacency List?**
<details><summary>Show Answer</summary>

When the graph is **dense** ($|E| = \Theta(V^2)$) or small ($V \le 500$) AND you need constant-time **$O(1)$ edge existence checks / weight updates** or matrix-based algorithms like **Floyd-Warshall** (Session 16) or bitset optimizations.

</details>

**Q5. How do you transpose (reverse every edge direction of) a directed graph stored as an Adjacency List, and what is the time complexity?**
<details><summary>Show Answer</summary>

Create a fresh array `rev` of $V$ empty lists. Loop over every vertex `u` and every outgoing neighbor `v` in `adj[u]`, and append `u` to `rev[v]`. Every vertex and edge is touched once → **$O(V + E)$ time** and **$O(V + E)$ space**. (We will use this exact transpose operation in **Kosaraju's SCC algorithm** in Session 12!)

</details>
