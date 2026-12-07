# Session 12: Connected Components, Bridges & Strongly Connected Components (SCC)

> **Part IV — Graph Foundations & Traversals** · Estimated study time: 60 minutes

## 1. Intuition First: Finding Islands, Single Points of Failure, and Mutual-Reachability Clusters

When analyzing real infrastructure—fiber networks, power grids, or microservices—we ask three structural questions:
1. **Undirected Connected Components**: *"How many isolated islands exist?"* Run BFS/DFS from every unvisited vertex; each fresh launch discovers one complete connected component in $O(V + E)$ total time.
2. **Bridges & Articulation Points (Undirected Vulnerability)**:
   - A **Bridge (Cut-Edge)** is an edge whose failure splits the network into *more* connected components.
   - An **Articulation Point (Cut-Vertex)** is a router/junction whose failure disconnects the network.
   - **Tarjan's `disc/low` intuition**: During DFS, track `low[u]` = the earliest discovery timestamp reachable from `u`'s subtree using at most one back edge. If a tree edge `u → v` satisfies **`low[v] > disc[u]`**, then `v`'s entire subtree has **no escape route (back edge)** back to `u` or above—making `(u, v)` a **Bridge**!
3. **Strongly Connected Components (SCCs in Directed Graphs)**:
   In a one-way city road network, vertex `u` reaching `v` does NOT mean `v` can get back to `u`! A **Strongly Connected Component (SCC)** is a maximal cluster of vertices where **every vertex can reach every other vertex in the cluster** (mutual round-trip reachability!).
   - Collapse every SCC into a single super-node, and the resulting **Condensation Graph** is ALWAYS a **DAG**!

### Kosaraju's Two-Pass Intuition (Why Reversing Edges Works!)
Think of two SCCs connected by a one-way bridge: `SCC_1 ──► SCC_2`.
- If you start DFS in `SCC_2` (a **sink** SCC), DFS stays cleanly trapped inside `SCC_2`!
- If you accidentally start DFS in `SCC_1` (a **source** SCC), DFS spills across the bridge into `SCC_2`, mixing both components!
- **Kosaraju's brilliant trick**:
  1. **Pass 1 (DFS on original $G$)**: Push each vertex onto a stack when it **finishes**. The vertex with the **latest finish time** is guaranteed to belong to a **source SCC** of $G$!
  2. **Transpose $G \to G^T$**: Flip every arrow! Now every **source SCC** of $G$ becomes a **sink SCC** of $G^T$!
  3. **Pass 2 (DFS on $G^T$ popping from the stack)**: Starting at the top of the stack launches DFS inside a sink SCC of $G^T$, so it stays **100% trapped inside that single SCC**—peeling off every SCC one by one in **$O(V + E)$**!

---

## 2. Visual-First: Kosaraju's Two-Pass SCC Discovery & Bridges

### Inline SVG: Directed Graph ($G$), Transpose ($G^T$), and Its 3 SCCs

<svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kosaraju SCC algorithm showing original graph, 3 strongly connected components, and condensation DAG">
  <rect x="0" y="0" width="760" height="300" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Kosaraju's SCCs: Original Digraph G → Three Mutual-Reachability Clusters (Condensation DAG)</text>
  <rect x="28" y="54" width="215" height="175" rx="12" fill="#EFF6FF" stroke="#3B82F6" stroke-dasharray="5 3" stroke-width="1.6"/>
  <text x="135" y="216" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#1D4ED8">SCC 1: {0, 1, 2}</text>
  <rect x="275" y="54" width="210" height="175" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-dasharray="5 3" stroke-width="1.6"/>
  <text x="380" y="216" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#047857">SCC 2: {3, 4}</text>
  <rect x="520" y="54" width="212" height="175" rx="12" fill="#FFFBEB" stroke="#F59E0B" stroke-dasharray="5 3" stroke-width="1.6"/>
  <text x="626" y="216" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#B45309">SCC 3: {5, 6}</text>
  <line x1="80" y1="100" x2="188" y2="100" stroke="#1D4ED8" stroke-width="2.2"/>
  <polygon points="165,95 174,100 165,105" fill="#1D4ED8"/>
  <line x1="188" y1="100" x2="134" y2="174" stroke="#1D4ED8" stroke-width="2.2"/>
  <polygon points="145,152 142,162 153,157" fill="#1D4ED8"/>
  <line x1="134" y1="174" x2="80" y2="100" stroke="#1D4ED8" stroke-width="2.2"/>
  <polygon points="88,120 88,110 97,116" fill="#1D4ED8"/>
  <line x1="188" y1="100" x2="328" y2="136" stroke="#64748B" stroke-width="2.2"/>
  <polygon points="305,125 314,132 303,135" fill="#64748B"/>
  <path d="M 332 124 Q 382 88 432 124" fill="none" stroke="#059669" stroke-width="2.2"/>
  <polygon points="418,110 426,119 415,119" fill="#059669"/>
  <path d="M 432 148 Q 382 184 332 148" fill="none" stroke="#059669" stroke-width="2.2"/>
  <polygon points="346,162 338,153 349,153" fill="#059669"/>
  <line x1="432" y1="136" x2="574" y2="136" stroke="#64748B" stroke-width="2.2"/>
  <polygon points="550,131 559,136 550,141" fill="#64748B"/>
  <path d="M 578 124 Q 628 88 678 124" fill="none" stroke="#D97706" stroke-width="2.2"/>
  <polygon points="664,110 672,119 661,119" fill="#D97706"/>
  <path d="M 678 148 Q 628 184 578 148" fill="none" stroke="#D97706" stroke-width="2.2"/>
  <polygon points="592,162 584,153 595,153" fill="#D97706"/>
  <circle cx="80" cy="100" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="80" y="105" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">0</text>
  <circle cx="188" cy="100" r="19" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
  <text x="188" y="105" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">1</text>
  <circle cx="134" cy="174" r="19" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
  <text x="134" y="179" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">2</text>
  <circle cx="332" cy="136" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="332" y="141" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">3</text>
  <circle cx="432" cy="136" r="19" fill="#FFFFFF" stroke="#059669" stroke-width="2"/>
  <text x="432" y="141" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">4</text>
  <circle cx="578" cy="136" r="19" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/>
  <text x="578" y="141" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">5</text>
  <circle cx="678" cy="136" r="19" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/>
  <text x="678" y="141" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">6</text>
  <text x="24" y="260" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#0F172A">Condensation DAG: [SCC 1] ──► [SCC 2] ──► [SCC 3]</text>
  <text x="24" y="280" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">In Gᵀ (all edges flipped), [SCC 1] has NO outgoing cross-edges — so Pass 2 starting at 0 stays trapped strictly inside {0, 1, 2}!</text>
</svg>

### Mermaid View: Kosaraju's Two-Pass Pipeline

```mermaid
flowchart LR
    P1["Pass 1: Run DFS on G<br/>Push each vertex to Stack<br/>upon FINISHING"] --> P2["Build Transpose Graph Gᵀ<br/>(Reverse every edge u→v to v→u)"]
    P2 --> P3["Pass 2: Pop vertices from Stack<br/>For each unvisited u, DFS on Gᵀ<br/>→ Yields exactly 1 SCC!"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Trace

### Pseudocode (`KOSARAJU_SCC`)
```text
function KOSARAJU_SCC(V, adj):
    // Pass 1: Record finish order on original graph G
    visited[0..V-1] ← false
    finishStack ← empty Stack
    function DFS1(u):
        visited[u] ← true
        for each v in adj[u]:
            if not visited[v]: DFS1(v)
        finishStack.push(u)                     // Push on FINISH!

    for u ← 0 to V-1:
        if not visited[u]: DFS1(u)

    // Transpose G → Gᵀ in O(V + E)
    rev ← TRANSPOSE(V, adj)

    // Pass 2: Explore Gᵀ in reverse finish order
    visited[0..V-1] ← false
    sccs ← []
    function DFS2(u, comp):
        visited[u] ← true
        comp.append(u)
        for each v in rev[u]:
            if not visited[v]: DFS2(v, comp)

    while not finishStack.isEmpty():
        u ← finishStack.pop()
        if not visited[u]:
            comp ← []
            DFS2(u, comp)
            sccs.append(comp)
    return sccs
```

### Dry-Run State Table: Kosaraju's Two Passes on the 7-Node Graph Above

| Phase | Action / Popped Vertex | DFS Exploration Path | Stack / Discovered SCC |
| :--- | :--- | :--- | :--- |
| **Pass 1** | `DFS1(0)` on $G$ | `0 → 1 → 2` (finishes `2`), `1 → 3 → 4 → 5 → 6` (finishes `6, 5, 4, 3`), finishes `1, 0` | Stack (Bottom → Top): **`[2, 6, 5, 4, 3, 1, 0]`** |
| **Pass 2.1** | Pop **`0`** (unvisited) | In $G^T$: `0 → 2 → 1` (bridge `3→1` doesn't exit `1` in $G^T$!) | **SCC 1 = `[0, 2, 1]`** |
| **Pass 2.2** | Pop `1` (visited) | Skip | — |
| **Pass 2.3** | Pop **`3`** (unvisited) | In $G^T$: `3 → 4` (`3→1` already visited!) | **SCC 2 = `[3, 4]`** |
| **Pass 2.4** | Pop `4` (visited) | Skip | — |
| **Pass 2.5** | Pop **`5`** (unvisited) | In $G^T$: `5 → 6` (`5→4` already visited!) | **SCC 3 = `[5, 6]`** |
| **Pass 2.6** | Pop `6, 2` (visited) | Skip → Complete! | **3 SCCs found!** |

---

## 4. Simple Big-O Analysis

| Algorithm | Time Complexity | Auxiliary Space | Graph Type |
| :--- | :---: | :---: | :--- |
| Connected Components (BFS/DFS) | **$O(V + E)$** | $O(V)$ | Undirected |
| Bridges & Articulation Points (Tarjan `low[]`) | **$O(V + E)$** | $O(V)$ | Undirected |
| **Kosaraju's SCC** (Two-Pass DFS) | **$O(V + E)$** | $O(V + E)$ (for $G^T$) | Directed |
| Tarjan's SCC (Single-Pass `low[]` + Stack) | **$O(V + E)$** | $O(V)$ | Directed |

**Plain-English Intuition**:
- Kosaraju does **two linear DFS sweeps** plus **one linear edge-reversal pass**: $O(V + E) + O(V + E) + O(V + E) = \mathbf{O(V + E)}$! Even on a 1-million-edge call graph, Kosaraju finishes in milliseconds.

---

### Additional Worked Samples

#### Sample A — Counting Undirected Connected Components (Archipelago)
Graph on `{0..7}` with edges `(0–1), (1–2), (3–4), (5–6), (6–7), (5–7)`:
- Launch DFS at `0` → visits `{0, 1, 2}` (Component 1).
- Next unvisited is `3` → visits `{3, 4}` (Component 2).
- Next unvisited is `5` → visits `{5, 6, 7}` (Component 3).
- Total: **3 connected components** found in one **$O(V + E)$** sweep!

#### Sample B — Bridge vs. Articulation Point on a Bowtie Network
Two triangles `{A, B, C}` and `{C, D, E}` joined at a single shared router **`C`**:
- **Bridges**: **NONE (`0`)!** Every single edge sits on a triangle cycle, so cutting any one cable still leaves all 5 routers connected!
- **Articulation Points**: **`C`!** If router `C` itself loses power, `{A, B}` and `{D, E}` are completely severed. This shows a graph can have an Articulation Point with **zero Bridges**!

#### Sample C — Web Hyperlink Graph SCC Condensation
Pages: `Home ↔ Docs`, `Docs → Blog`, `Blog ↔ Forum`, `Forum → Archive` (dead-end page):
- Kosaraju Pass 1 + Pass 2 discovers **3 SCCs**: `{Home, Docs}` → `{Blog, Forum}` → `{Archive}`.
- Notice `{Archive}` has no outgoing links back to `Home`—it is a **sink SCC** in the condensation DAG!

---

## 5. Common Pitfalls

1. **Running Pass 2 in *Discovery* Order Instead of *Reverse Finish* Order**: Using discovery order fails whenever Pass 1 starts inside a sink SCC before visiting a source SCC! You **must** push vertices to `finishStack` at the **end** of `DFS1` (postorder).
2. **Forgetting to Reset `visited[]` Between Pass 1 and Pass 2**: Leaving `visited[]` all `true` from Pass 1 causes Pass 2 to return 0 SCCs!
3. **Confusing `low[v] > disc[u]` (Bridge) vs. `low[v] >= disc[u]` (Articulation Point)**:
   - Bridge (edge `u — v`): strictly **`>`** (`v` cannot reach `u` or anything above `u`).
   - Articulation Point (non-root vertex `u`): **`>=`** (`v` can reach back to `u`, but *if `u` itself is deleted*, `v` is still cut off from `u`'s ancestors!). And remember the **root** is an articulation point iff it has **$\ge 2$ children in the DFS tree**.
4. **Assuming an Undirected Graph Has "SCCs" Different From Connected Components**: In an undirected graph, reachability is symmetric, so every connected component is already strongly connected!

---

## 6. Questions & Answers

**Q1. Why is the Condensation Graph (collapsing every SCC into one super-node) ALWAYS a DAG?**
<details><summary>Show Answer</summary>

Proof by contradiction: Suppose two distinct SCC super-nodes $C_1$ and $C_2$ lay on a directed cycle in the condensation graph ($C_1 \leadsto C_2 \leadsto C_1$). Then every vertex in $C_1$ could reach every vertex in $C_2$ and vice versa—meaning $C_1 \cup C_2$ would already have been ONE single maximal SCC! Contradiction. Therefore, the condensation graph is always acyclic (a DAG).

</details>

**Q2. In a DAG with $V$ vertices and $E$ edges, how many Strongly Connected Components does it have?**
<details><summary>Show Answer</summary>

Exactly **$V$ SCCs**—each vertex is a trivial size-1 SCC, because a DAG has no cycles, so no two distinct vertices can mutually reach each other!

</details>

**Q3. In Kosaraju's algorithm, in what order are the SCCs emitted during Pass 2?**
<details><summary>Show Answer</summary>

In **Topological Order of the Condensation DAG**! The very first SCC discovered in Pass 2 is a **source SCC** (zero incoming edges from other SCCs), and the last SCC discovered is a **sink SCC**.

</details>

**Q4. In an undirected graph, can a Bridge ever lie on a cycle?**
<details><summary>Show Answer</summary>

**Never!** If edge `(u, v)` lies on a cycle, deleting `(u, v)` still leaves the other half of the cycle connecting `u` and `v`, so the number of connected components does not increase. An edge is a bridge **if and only if** it does not belong to any cycle!

</details>

**Q5. How many new directed edges must you add at minimum to make a directed graph with $k > 1$ SCCs completely strongly connected (1 giant SCC)?**
<details><summary>Show Answer</summary>

Build the Condensation DAG of the $k$ SCCs, count `S` = number of **source** SCCs (in-degree 0) and `T` = number of **sink** SCCs (out-degree 0). The minimum number of edges needed is **`max(S, T)`** (connecting sinks back to sources so every SCC becomes mutually reachable)!

</details>
