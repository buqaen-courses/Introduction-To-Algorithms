# Workshop 12: Connected Components, Bridges & SCC Practice

Practice Kosaraju's two-pass trace, bridge detection, and component counting from [Session 12 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 12.1 — Trace Kosaraju's Algorithm by Hand
Consider the 6-vertex directed graph with edges:
`0→1, 1→2, 2→0, 2→3, 3→4, 4→5, 5→3, 4→2` (wait—look closely at `4→2`!).
1. Run Pass 1 DFS starting at `0` (neighbors in ascending order) and write the `finishStack`.
2. Build $G^T$ and run Pass 2. How many SCCs are there?
3. Now **delete** the single edge `4→2`. How many SCCs exist now?

<details><summary>Show Solution</summary>

1–2. With `4→2` present, there is a round-trip path `0→1→2→3→4→2→0` and `3→4→5→3`: **all 6 vertices can mutually reach one another!**
   - Pass 1 visits `0→1→2→3→4→5`, finishing in order `[5, 4, 3, 2, 1, 0]`.
   - Pass 2 pops `0` on $G^T$: `0→2→4→3→5` and `2→1` reaches ALL 6 vertices in a single sweep → **1 SCC: `{0, 1, 2, 3, 4, 5}`**!
3. After deleting `4→2`:
   - `2→3` becomes a one-way bridge with no return path!
   - Kosaraju produces **2 SCCs**: **`{0, 1, 2}`** and **`{3, 4, 5}`**!

</details>

### Exercise 12.2 — Identify All Bridges & Articulation Points
Consider the undirected graph with edges:
`0—1, 1—2, 2—0, 1—3, 3—4, 4—5, 5—3, 3—6`.
1. List every **Bridge** (cut-edge).
2. List every **Articulation Point** (cut-vertex).

<details><summary>Show Solution</summary>

- Notice `{0, 1, 2}` is a triangle (no bridges inside) and `{3, 4, 5}` is a triangle (no bridges inside).
1. **Bridges**: **`(1, 3)`** and **`(3, 6)`** (neither lies on any cycle!).
2. **Articulation Points**: **`1`** (removing `1` disconnects `{0, 2}` from `{3, 4, 5, 6}`) and **`3`** (removing `3` splits the graph into THREE components: `{0, 1, 2}`, `{4, 5}`, and `{6}`).

</details>

---

## Part B: Coding Exercises

### Exercise 12.3 — Implement Kosaraju's SCC Finder
Write `kosarajuSCC(V: number, edges: [number, number][]): number[][]` returning all SCCs in $O(V + E)$ time.

<details><summary>Show Solution</summary>

```ts
function kosarajuSCC(V: number, edges: [number, number][]): number[][] {
  const adj: number[][] = Array.from({ length: V }, () => []);
  const rev: number[][] = Array.from({ length: V }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    rev[v].push(u);
  }

  const visited = new Array<boolean>(V).fill(false);
  const stack: number[] = [];

  const dfs1 = (u: number) => {
    visited[u] = true;
    for (const v of adj[u]) if (!visited[v]) dfs1(v);
    stack.push(u);
  };
  for (let i = 0; i < V; i++) if (!visited[i]) dfs1(i);

  visited.fill(false);
  const sccs: number[][] = [];
  const dfs2 = (u: number, comp: number[]) => {
    visited[u] = true;
    comp.push(u);
    for (const v of rev[u]) if (!visited[v]) dfs2(v, comp);
  };

  while (stack.length > 0) {
    const u = stack.pop()!;
    if (!visited[u]) {
      const comp: number[] = [];
      dfs2(u, comp);
      sccs.push(comp);
    }
  }
  return sccs;
}
```

</details>

### Exercise 12.4 — Find All Bridges (Tarjan's `disc`/`low`)
Implement `findBridges(V: number, adj: number[][]): [number, number][]` running in $O(V + E)$ time.

<details><summary>Show Solution</summary>

```ts
function findBridges(V: number, adj: number[][]): [number, number][] {
  const disc = new Array<number>(V).fill(-1);
  const low = new Array<number>(V).fill(0);
  const bridges: [number, number][] = [];
  let timer = 0;

  function dfs(u: number, parent: number) {
    disc[u] = low[u] = timer++;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (disc[v] === -1) {
        dfs(v, u);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) bridges.push([u, v]); // No back-edge escape!
      } else {
        low[u] = Math.min(low[u], disc[v]); // Back edge found
      }
    }
  }

  for (let i = 0; i < V; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}
```

</details>
