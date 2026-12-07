# Workshop 13: Union-Find & Kruskal's MST Practice

Practice DSU path compression, union by rank, and Kruskal's MST traces from [Session 13 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 13.1 — Kruskal's Full Trace on a 7-Vertex Network
Given undirected weighted edges:
`(A,B,7), (A,D,5), (B,C,8), (B,D,9), (B,E,7), (C,E,5), (D,E,15), (D,F,6), (E,F,8), (E,G,9), (F,G,11)`.
1. Sort all 11 edges by ascending weight.
2. Trace Kruskal's algorithm step-by-step, listing every accepted and rejected edge until 6 edges are chosen.
3. Compute the total MST weight.

<details><summary>Show Solution</summary>

Sorted edges: `(A,D,5), (C,E,5), (D,F,6), (A,B,7), (B,E,7), (B,C,8), (E,F,8), (B,D,9), (E,G,9), (F,G,11), (D,E,15)`.
1. `(A, D, 5)` → **ACCEPT** (sets: `{A,D}, {B}, {C}, {E}, {F}, {G}`)
2. `(C, E, 5)` → **ACCEPT** (`{A,D}, {C,E}, {B}, {F}, {G}`)
3. `(D, F, 6)` → **ACCEPT** (`{A,D,F}, {C,E}, {B}, {G}`)
4. `(A, B, 7)` → **ACCEPT** (`{A,B,D,F}, {C,E}, {G}`)
5. `(B, E, 7)` → **ACCEPT** (`{A,B,C,D,E,F}, {G}`)
6. `(B, C, 8)` → **REJECT** (cycle `B-E-C-B`)
7. `(E, F, 8)` → **REJECT** (cycle `E-B-A-D-F-E`)
8. `(B, D, 9)` → **REJECT** (cycle `B-A-D-B`)
9. `(E, G, 9)` → **ACCEPT** (`6 = V - 1` edges → **STOP!**)

**Total MST Weight**: $5 + 5 + 6 + 7 + 7 + 9 = \mathbf{39}$.

</details>

### Exercise 13.2 — Dynamic Connectivity With DSU
Trace `parent[]` and `rank[]` for 5 elements `{0, 1, 2, 3, 4}` across:
`union(0, 1)`, `union(3, 4)`, `union(2, 3)`, `union(0, 4)`, followed by `find(4)`.

<details><summary>Show Solution</summary>

- Init: `parent = [0,1,2,3,4]`, `rank = [0,0,0,0,0]`
- `union(0, 1)`: `parent[1] = 0`, `rank[0] = 1`
- `union(3, 4)`: `parent[4] = 3`, `rank[3] = 1`
- `union(2, 3)`: `rank[2]=0 < rank[3]=1` → `parent[2] = 3` (rank stays `1`!)
- `union(0, 4)`: `find(0)=0, find(4)=3`; equal rank `1` → `parent[3] = 0`, `rank[0] = 2`
- `find(4)`: path `4 → 3 → 0` compresses so **`parent[4] = 0`** directly!

</details>

---

## Part B: Coding Exercises

### Exercise 13.3 — Reusable `DisjointSet` Class + `kruskalMST`
Implement `DisjointSet` with Path Compression & Union by Rank and use it to compute total MST weight (or `-1` if disconnected).

<details><summary>Show Solution</summary>

```ts
class DisjointSet {
  parent: number[];
  rank: number[];
  components: number;

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array<number>(n).fill(0);
    this.components = n;
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    if (this.rank[ra] === this.rank[rb]) this.rank[ra]++;
    this.components--;
    return true;
  }
}

function kruskalMST(V: number, edges: [number, number, number][]): number {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]);
  const dsu = new DisjointSet(V);
  let total = 0, used = 0;
  for (const [u, v, w] of sorted) {
    if (dsu.union(u, v)) {
      total += w;
      if (++used === V - 1) return total;
    }
  }
  return V <= 1 ? 0 : -1;
}
```

</details>

### Exercise 13.4 — Number of Redundant Cables
You have `n` computers and a list of existing cables `[u, v]`. Using `DisjointSet`, determine the minimum number of cables you must move to connect all computers (or return `-1` if `edges.length < n - 1`).

<details><summary>Show Solution</summary>

```ts
function minMovesToConnect(n: number, cables: [number, number][]): number {
  if (cables.length < n - 1) return -1;
  const dsu = new DisjointSet(n);
  for (const [u, v] of cables) dsu.union(u, v);
  return dsu.components - 1; // Need (k - 1) bridges to link k components!
}
```
Time: **$O(E \cdot \alpha(n))$**!

</details>
