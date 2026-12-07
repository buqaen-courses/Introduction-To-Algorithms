# Workshop 09: Graph Representations Practice

Practice converting between graph representations and analyzing sparse vs. dense costs from [Session 09 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 9.1 — Convert Between All Three Representations
An **undirected** unweighted graph has vertices `{A, B, C, D, E}` and edges:
`{A, B}, {A, C}, {B, D}, {C, D}, {C, E}, {D, E}`.
1. Write its **Adjacency List**.
2. Write its **5 × 5 Adjacency Matrix** (using `1` for edge, `0` for no edge).
3. Verify the Handshaking Lemma: compute $\sum \deg(v)$ and confirm it equals $2|E|$.

<details><summary>Show Solution</summary>

1. **Adjacency List**:
   - `A: [B, C]` (deg 2)
   - `B: [A, D]` (deg 2)
   - `C: [A, D, E]` (deg 3)
   - `D: [B, C, E]` (deg 3)
   - `E: [C, D]` (deg 2)
2. **Adjacency Matrix** (symmetric across the main diagonal!):
```text
    A B C D E
A [ 0 1 1 0 0 ]
B [ 1 0 0 1 0 ]
C [ 1 0 0 1 1 ]
D [ 0 1 1 0 1 ]
E [ 0 0 1 1 0 ]
```
3. **Handshaking check**: $2 + 2 + 3 + 3 + 2 = 12 = 2 \times 6 = 2|E|$. Exact match!

</details>

### Exercise 9.2 — Spot the Representation Bottleneck
A student writes a loop to count triangles (3-cliques) in an undirected graph with $V = 1{,}000$ vertices and $E = 3{,}000$ edges by checking every edge `(u, v)` and testing if any neighbor `w` of `u` also has an edge to `v`. Why does switching the inner check from Adjacency List (`O(deg)`) to a HashSet/Matrix (`O(1)`) speed this up, and how much RAM would a bit-packed Matrix use for $V = 1{,}000$?

<details><summary>Show Solution</summary>

- Testing `hasEdge(w, v)` in $O(1)$ avoids linearly scanning `adj[v]` on every candidate triple.
- For $V = 1{,}000$, an Adjacency Matrix has $1{,}000^2 = 10^6$ cells: as booleans/bytes that is only **1 MB** (or **125 KB** bit-packed!)—totally tiny for $V = 1{,}000$, demonstrating why you should always plug real numbers into Big-O!

</details>

---

## Part B: Coding Exercises

### Exercise 9.3 — Compute In-Degree, Out-Degree, and Transpose Graph
Given `V` and a directed edge list `edges: [number, number][]`, return `{ adj, transpose, inDegree, outDegree }` in a single **$O(V + E)$** pass.

<details><summary>Show Solution</summary>

```ts
function buildDirectedGraph(V: number, edges: [number, number][]) {
  const adj: number[][] = Array.from({ length: V }, () => []);
  const transpose: number[][] = Array.from({ length: V }, () => []);
  const inDegree = new Array<number>(V).fill(0);
  const outDegree = new Array<number>(V).fill(0);

  for (const [u, v] of edges) {
    adj[u].push(v);
    transpose[v].push(u);
    outDegree[u]++;
    inDegree[v]++;
  }
  return { adj, transpose, inDegree, outDegree };
}
```

</details>

### Exercise 9.4 — Universal Sink Detection in $O(V)$ on an Adjacency Matrix
A **universal sink** in a directed graph is a vertex with `in-degree = V - 1` and `out-degree = 0`. Given a $V \times V$ Adjacency Matrix `M`, find the universal sink (or return `-1`) in **$O(V)$** time—without reading all $V^2$ entries!
*Hint*: Start at `cand = 0`; for `j = 1..V-1`, if `M[cand][j] === 1`, `cand` has an outgoing edge so it cannot be a sink—switch `cand = j`!

<details><summary>Show Solution</summary>

```ts
function findUniversalSink(M: number[][]): number {
  const V = M.length;
  let cand = 0;
  for (let j = 1; j < V; j++) {
    if (M[cand][j] === 1) cand = j; // cand has outgoing edge -> eliminated!
    // else M[cand][j] === 0 -> j lacks incoming edge from cand -> j eliminated!
  }
  // Verify the single surviving candidate in O(V)
  for (let i = 0; i < V; i++) {
    if (i === cand) continue;
    if (M[cand][i] !== 0 || M[i][cand] !== 1) return -1;
  }
  return cand;
}
```
Each comparison eliminates 1 vertex in $O(1)$, followed by 1 row + 1 column check → strictly **$O(V)$** time!

</details>
