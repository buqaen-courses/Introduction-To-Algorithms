# Session 11: Depth-First Search (DFS), Cycles & Topological Sort

> **Part IV — Graph Foundations & Traversals** · Estimated study time: 60 minutes

## 1. Intuition First: Exploring a Maze With Chalk & a Stopwatch

Whereas BFS expands cautiously layer-by-layer, **Depth-First Search (DFS)** plunges boldly down one corridor until it hits a dead end, then backtracks just far enough to try the next unexplored corridor.

To unlock DFS's deepest superpowers—cycle detection, edge classification, and dependency ordering—we track **three states (colors)** and a global **stopwatch `time`** for every vertex `u`:
- **WHITE (`0`) — Unvisited**: Never discovered yet.
- **GRAY (`1`) — Active (On the Recursion Stack)**: Discovered at timestamp `disc[u]`, currently exploring descendants!
- **BLACK (`2`) — Finished**: All outgoing edges explored; popped off the call stack at timestamp `fin[u]`.

### Edge Classification in Directed Graphs (Why 3 Colors Matter!)
When DFS sits at a `GRAY` vertex `u` and inspects an outgoing edge `(u → v)`:
1. **`v` is WHITE → Tree Edge**: We just discovered a brand-new vertex!
2. **`v` is GRAY → Back Edge**: `v` is currently an **active ancestor on our recursion stack**! That **proves a directed cycle exists!**
3. **`v` is BLACK and `disc[u] < disc[v]` → Forward Edge**: A shortcut down to an already-finished descendant.
4. **`v` is BLACK and `disc[u] > disc[v]` → Cross Edge**: Jumps sideways to an already-finished branch (NOT a cycle!).

### Topological Sort (Ordering Tasks With Prerequisites)
Suppose you are scheduling university courses (`CS101 → CS201 → CS301`) or compiling C++ modules. You need a linear ordering of all vertices such that **for every directed edge `u → v`, `u` appears strictly BEFORE `v`**.
- A topological order exists **if and only if** the graph is a **DAG (Directed Acyclic Graph)**—no cycles!
- **Two classic $O(V + E)$ algorithms**:
  1. **DFS Finish-Time Method**: Run DFS; whenever a vertex finishes (`BLACK`), prepend it to the result (i.e., **reverse postorder / decreasing finish times**). Why? Every dependency `v` of `u` finishes *before* `u` finishes, so reversing finish order puts `u` before `v`!
  2. **Kahn's BFS-Style Algorithm**: Repeatedly dequeue any vertex with `inDegree == 0`, output it, and decrement `inDegree` of all its neighbors. If fewer than $V$ vertices are output, the remaining vertices contain a **cycle**!

---

## 2. Visual-First: DFS Timestamps, Edge Types & Topological Ordering

### Inline SVG: Directed DFS With `disc/fin` Timestamps & All Four Edge Types

<svg viewBox="0 0 760 295" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Directed DFS showing discovery and finish timestamps and tree, back, forward, and cross edges">
  <rect x="0" y="0" width="760" height="295" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Directed DFS Timestamps (disc / fin) &amp; Edge Classification (Tree, Back, Forward, Cross)</text>
  <line x1="150" y1="90" x2="90" y2="168" stroke="#0284C7" stroke-width="2.5"/>
  <polygon points="99,147 96,158 107,153" fill="#0284C7"/>
  <line x1="90" y1="168" x2="150" y2="240" stroke="#0284C7" stroke-width="2.5"/>
  <polygon points="134,228 143,232 141,222" fill="#0284C7"/>
  <path d="M 170 232 Q 218 165 170 98" fill="none" stroke="#DC2626" stroke-width="2.4" stroke-dasharray="6 3"/>
  <polygon points="169,109 170,98 179,105" fill="#DC2626"/>
  <path d="M 135 104 Q 108 172 135 224" fill="none" stroke="#059669" stroke-width="2" stroke-dasharray="4 3"/>
  <polygon points="128,216 136,225 137,213" fill="#059669"/>
  <line x1="150" y1="90" x2="310" y2="145" stroke="#0284C7" stroke-width="2.5"/>
  <polygon points="287,142 297,141 290,132" fill="#0284C7"/>
  <line x1="310" y1="145" x2="170" y2="236" stroke="#D97706" stroke-width="2.2" stroke-dasharray="5 3"/>
  <polygon points="185,220 179,230 190,228" fill="#D97706"/>
  <circle cx="150" cy="90" r="22" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="150" y="95" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">A</text>
  <text x="150" y="61" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">1 / 8</text>
  <circle cx="90" cy="168" r="21" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="90" y="173" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">B</text>
  <text x="52" y="172" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#334155">2/5</text>
  <circle cx="150" cy="240" r="21" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="150" y="245" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">C</text>
  <text x="150" y="276" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#334155">3 / 4</text>
  <circle cx="310" cy="145" r="21" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="310" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">D</text>
  <text x="352" y="149" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#334155">6 / 7</text>
  <rect x="410" y="54" width="326" height="218" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
  <text x="428" y="80" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Edge Legend &amp; Cycle Rule</text>
  <line x1="428" y1="106" x2="462" y2="106" stroke="#0284C7" stroke-width="2.6"/>
  <text x="472" y="110" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#0369A1">Tree Edge (A→B, B→C, A→D)</text>
  <text x="472" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Discovers WHITE vertex</text>
  <line x1="428" y1="152" x2="462" y2="152" stroke="#DC2626" stroke-width="2.4" stroke-dasharray="6 3"/>
  <text x="472" y="156" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">Back Edge (C→A): CYCLE!</text>
  <text x="472" y="172" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Points to GRAY ancestor on stack</text>
  <line x1="428" y1="198" x2="462" y2="198" stroke="#059669" stroke-width="2.2" stroke-dasharray="4 3"/>
  <text x="472" y="202" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#047857">Forward Edge (A→C)</text>
  <text x="472" y="218" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Points to BLACK descendant (disc[u]&lt;disc[v])</text>
  <line x1="428" y1="244" x2="462" y2="244" stroke="#D97706" stroke-width="2.2" stroke-dasharray="5 3"/>
  <text x="472" y="248" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#B45309">Cross Edge (D→C): NOT a cycle!</text>
  <text x="472" y="264" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Points to BLACK non-descendant (disc[u]&gt;disc[v])</text>
</svg>

### Mermaid View: Course Prerequisite DAG & Valid Topological Order

```mermaid
graph LR
    CS101["CS101<br/>(in=0)"] --> CS201["CS201<br/>(in=1)"]
    MATH["Discrete Math<br/>(in=0)"] --> CS201
    MATH --> ALG["Algorithms<br/>(in=2)"]
    CS201 --> ALG
    CS201 --> OS["Operating Systems<br/>(in=1)"]
    ALG --> AI["Machine Learning<br/>(in=1)"]
```

---

## 3. Step-by-Step Walkthrough: Kahn's Algorithm & Directed Cycle Detection

### Pseudocode (3-Color Directed Cycle Check + Kahn's Topological Sort)
```text
function HAS_DIRECTED_CYCLE(V, adj):
    color[0..V-1] ← WHITE
    function DFS(u):
        color[u] ← GRAY                         // On recursion stack
        for each v in adj[u]:
            if color[v] == GRAY: return true    // Back edge → CYCLE!
            if color[v] == WHITE and DFS(v): return true
        color[u] ← BLACK                        // Finished
        return false
    for u ← 0 to V-1:
        if color[u] == WHITE and DFS(u): return true
    return false

function KAHN_TOPO_SORT(V, adj):
    inDeg[0..V-1] ← count incoming edges for every vertex
    Q ← Queue of all vertices u with inDeg[u] == 0
    order ← []
    while not Q.isEmpty():
        u ← Q.dequeue()
        order.append(u)
        for each v in adj[u]:
            inDeg[v] ← inDeg[v] - 1
            if inDeg[v] == 0: Q.enqueue(v)
    if length(order) < V: return ERROR("Graph has a cycle!")
    return order
```

### Dry-Run State Table: Kahn's Topological Sort on the 6-Course DAG Above

| Step | Dequeued `u` | Neighbors Decremented | Zero-Indegree Queue `Q` After | `order[]` So Far |
| :---: | :--- | :--- | :--- | :--- |
| Init | — | — | `[CS101, MATH]` | `[]` |
| 1 | `CS101` | `CS201: 2→1` | `[MATH]` | `[CS101]` |
| 2 | `MATH` | `CS201: 1→0`, `ALG: 2→1` | `[CS201]` | `[CS101, MATH]` |
| 3 | `CS201` | `ALG: 1→0`, `OS: 1→0` | `[ALG, OS]` | `[CS101, MATH, CS201]` |
| 4 | `ALG` | `AI: 1→0` | `[OS, AI]` | `[CS101, MATH, CS201, ALG]` |
| 5 | `OS` | none | `[AI]` | `[CS101, MATH, CS201, ALG, OS]` |
| 6 | `AI` | none | `[]` (All 6 output → Valid DAG!) | **`[CS101, MATH, CS201, ALG, OS, AI]`** |

---

## 4. Simple Big-O Analysis

| Algorithm | Time Complexity (Adj List) | Auxiliary Space | Detects Cycles? |
| :--- | :---: | :---: | :---: |
| Standard DFS (with timestamps) | **$O(V + E)$** | $O(V)$ | Yes (Back Edge) |
| Undirected Cycle Detection (DFS) | **$O(V + E)$** | $O(V)$ | Yes (`v` visited & `v != parent`) |
| Directed Cycle Detection (3-Color DFS) | **$O(V + E)$** | $O(V)$ | Yes (`color[v] == GRAY`) |
| Kahn's Topological Sort | **$O(V + E)$** | $O(V)$ | Yes (`order.length < V`) |
| DFS-Based Topological Sort | **$O(V + E)$** | $O(V)$ | Yes (if combined with `GRAY` check) |

**Plain-English Intuition**:
- Every vertex transitions cleanly `WHITE → GRAY → BLACK` once ($O(V)$), and every edge is explored once in directed graphs ($O(E)$). In Kahn's algorithm, each edge decrements `inDeg[v]` exactly once ($O(E)$) and each vertex enters `Q` at most once ($O(V)$).

---

### Additional Worked Samples

#### Sample A — Diamond DAG: Why a Revisited `BLACK` Vertex Is NOT a Cycle!
Consider the 4-node DAG: `A → B`, `A → C`, `B → D`, `C → D`.
1. DFS starts `A(GRAY) → B(GRAY) → D(GRAY)`. `D` finishes (`BLACK`), `B` finishes (`BLACK`).
2. DFS returns to `A`, descends to `C(GRAY)`, and inspects `C → D`.
3. `D` is already **`BLACK`** (NOT `GRAY`!) — so `C → D` is a **Cross Edge**. **Zero cycles!** (A naive 2-state `visited[]` check would falsely report a cycle here!)

#### Sample B — Detecting a Circular Package Dependency Deadlock
Packages: `app → auth`, `auth → db`, `db → cache`, `cache → auth`:
- DFS traces `app(GRAY) → auth(GRAY) → db(GRAY) → cache(GRAY)` and inspects `cache → auth`.
- Because `auth` is **`GRAY`** (currently active on the stack!), DFS immediately catches the **Back Edge `cache → auth`** and prints the exact deadlock cycle: **`auth → db → cache → auth`**!

#### Sample C — Kahn's Topological Sort on a Build Pipeline
Edges: `fetch → parse`, `fetch → lint`, `parse → compile`, `lint → bundle`, `compile → bundle`:
- Initial `inDeg`: `fetch:0, parse:1, lint:1, compile:1, bundle:2`.
- Pop `fetch` → unlocks `parse, lint`.
- Pop `parse` → unlocks `compile`. Pop `lint` → `bundle` drops `2→1`.
- Pop `compile` → `bundle` drops `1→0` (unlocked!). Pop `bundle`.
- Valid build order: **`[fetch, parse, lint, compile, bundle]`**.

---

## 5. Common Pitfalls

1. **Using Only a 2-State `visited[]` Boolean to Detect Cycles in a *Directed* Graph!** Consider the diamond DAG `A → B`, `A → C`, `B → D`, `C → D`. When DFS visits `D` via `B`, marks `visited[D] = true`, finishes `D`, and later reaches `D` via `C`, seeing `visited[D] == true` is a **Cross Edge**, NOT a cycle! Directed cycle detection **MUST** distinguish `GRAY` (on current recursion stack) from `BLACK` (finished).
2. **Flagging the Immediate Parent Edge as a Cycle in an *Undirected* Graph**: In an undirected graph, every edge `u — v` appears in both `adj[u]` and `adj[v]`. When moving `u → v`, seeing `u` in `adj[v]` is just the edge you walked in on—ignore `v == parent`!
3. **Forgetting to Reverse DFS Finish Order for Topological Sort**: DFS finishes *sink* vertices (leaves with no outgoing edges) **first**. You must reverse the finish list (or push onto a stack and pop) so prerequisites appear *first*!
4. **Assuming Topological Order Is Unique**: Whenever multiple vertices have `inDegree == 0` simultaneously (like `CS101` and `MATH` above), multiple valid topological orders exist! (A DAG has a unique topological order iff it has a directed Hamiltonian path.)

---

## 6. Questions & Answers

**Q1. Why is a 2-state `visited[]` boolean sufficient for cycle detection in an UNDIRECTED graph, whereas a DIRECTED graph requires 3 colors (`WHITE/GRAY/BLACK`)?**
<details><summary>Show Answer</summary>

In an **undirected** graph, every non-tree edge goes strictly to an ancestor or descendant—there are **no cross edges**! Therefore, any edge `(u, v)` to an already-visited vertex `v != parent[u]` is guaranteed to be a back edge forming a cycle. In a **directed** graph, a cross edge can point to an already-finished `BLACK` branch without forming a cycle, so we need `GRAY` to track active ancestors on the recursion stack.

</details>

**Q2. During DFS on a directed graph, vertex `X` has timestamps `(disc=2, fin=9)` and vertex `Y` has `(disc=4, fin=7)`. What is the exact genealogical relationship between `X` and `Y` in the DFS tree?**
<details><summary>Show Answer</summary>

By the **Parenthesis Theorem**, because `[4, 7]` is strictly nested inside `[2, 9]`, **`Y` is a descendant of `X`** (and `X` is an ancestor of `Y`) in the DFS forest!

</details>

**Q3. In Kahn's Topological Sort, what happens if a 5-vertex directed graph contains a 3-vertex cycle `2 → 3 → 4 → 2` fed by `0 → 1 → 2`?**
<details><summary>Show Answer</summary>

1. `0` starts with `inDeg = 0` → dequeued, unlocks `1`.
2. `1` is dequeued → decrements `inDeg[2]` from `2` down to `1` (NOT `0`, because `4 → 2` still points into `2`!).
3. Queue becomes empty after outputting only `[0, 1]` (2 < 5 vertices).
4. Kahn's immediately detects `length(order) < V` and reports a **cycle** among `{2, 3, 4}`!

</details>

**Q4. How do you compute the *lexicographically smallest* valid topological ordering of a DAG?**
<details><summary>Show Answer</summary>

Replace the FIFO Queue in **Kahn's Algorithm** with a **Min-Priority Queue (Min-Heap)**! Always dequeue the smallest-labeled vertex among all vertices currently having `inDegree == 0`. Runtime becomes $O((V + E) \log V)$.

</details>

**Q5. Can an undirected graph have a topological sort?**
<details><summary>Show Answer</summary>

**No**—topological sorting is defined strictly on **Directed Acyclic Graphs (DAGs)**. In an undirected graph, an edge `{u, v}` has no direction (equivalently both `u → v` and `v → u`, which is a 2-cycle), so "u before v" is undefined.

</details>
