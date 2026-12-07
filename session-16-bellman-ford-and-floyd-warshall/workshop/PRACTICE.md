# Workshop 16: Bellman-Ford & Floyd-Warshall Practice

Complete your final algorithms workshop covering Bellman-Ford passes, negative-cycle detection, and Floyd-Warshall DP tables from [Session 16 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 16.1 — Bellman-Ford Full Pass Trace
Given a 4-vertex directed graph (`0, 1, 2, 3`) with edges in exact iteration order:
`(0→1, 6), (0→2, 7), (1→2, 8), (1→3, -4), (2→3, 9), (3→0, 2), (2→1, -3)` (wait—let's check the cycle!).
Run Bellman-Ford from `S = 0` for `V - 1 = 3` passes, plus Pass `4` to check for a negative cycle.

<details><summary>Show Solution</summary>

- **Init**: `dist = [0, ∞, ∞, ∞]`
- **Pass 1**:
  - `0→1(6)`: `dist[1]=6`
  - `0→2(7)`: `dist[2]=7`
  - `1→2(8)`: `6+8=14 ≥ 7`
  - `1→3(-4)`: `dist[3]=2`
  - `2→3(9)`: `7+9=16 ≥ 2`
  - `3→0(2)`: `2+2=4 ≥ 0`
  - `2→1(-3)`: `dist[1]=7-3=4`!
  - End Pass 1: **`[0, 4, 7, 2]`**
- **Pass 2**:
  - `1→3(-4)`: `4-4=0 < 2` → `dist[3]=0`!
  - End Pass 2: **`[0, 4, 7, 0]`**
- **Pass 3**: No edge improves any `dist[]`! → **`[0, 4, 7, 0]`**
- **Pass 4 (Negative-Cycle Check)**: No edge improves → **NO negative cycle!** Shortest distances from `0` are **`[0, 4, 7, 0]`** (e.g., `0 → 2 → 1 → 3 = 7 - 3 - 4 = 0`!).

</details>

### Exercise 16.2 — Floyd-Warshall $4 \times 4$ Matrix Trace
Given a 4-vertex directed graph with weights:
`0→1 (3)`, `0→3 (7)`, `1→0 (8)`, `1→2 (2)`, `2→0 (5)`, `2→3 (1)`, `3→0 (2)`.
Compute the final all-pairs shortest-path matrix `D` after `k = 0, 1, 2, 3`. What is the shortest path from `3` to `2`?

<details><summary>Show Solution</summary>

- **Initial `W`**:
```text
    0  1  2  3
0 [ 0, 3, ∞, 7 ]
1 [ 8, 0, 2, ∞ ]
2 [ 5, ∞, 0, 1 ]
3 [ 2, ∞, ∞, 0 ]
```
- **After `k = 0`**: `3→0→1 = 5`, `3→0→3 = 9 (no)`, `2→0→1 = 8`, `1→0→3 = 15`.
- **After `k = 1`**: `0→1→2 = 5`, `2→1→2 = 10 (no)`, `3→1→2 = 5 + 2 = 7`!
- **After `k = 2`**: `0→2→3 = 5 + 1 = 6` (beats 7!), `1→2→0 = 7` (beats 8!), `1→2→3 = 3`!
- **After `k = 3`**: `2→3→0 = 3` (beats 5!), `2→3→1 = 1 + 5 = 6` (beats 8!), `1→3→0 = 3 + 2 = 5` (beats 7!).
- **Final `D`**:
```text
    0  1  2  3
0 [ 0, 3, 5, 6 ]
1 [ 5, 0, 2, 3 ]
2 [ 3, 6, 0, 1 ]
3 [ 2, 5, 7, 0 ]
```
Shortest path `3 → 2` has distance **`7`** (`3 → 0 → 1 → 2 = 2 + 3 + 2 = 7`).

</details>

---

## Part B: Coding Exercises

### Exercise 16.3 — Bellman-Ford With Negative Cycle Reporting
Implement `bellmanFord(V, edges, src)` returning `{ dist: number[]; hasNegativeCycle: boolean }`.

<details><summary>Show Solution</summary>

```ts
function bellmanFord(
  V: number,
  edges: [number, number, number][],
  src: number
): { dist: number[]; hasNegativeCycle: boolean } {
  const dist = new Array<number>(V).fill(Infinity);
  dist[src] = 0;

  for (let pass = 0; pass < V - 1; pass++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        changed = true;
      }
    }
    if (!changed) break;
  }

  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
      return { dist, hasNegativeCycle: true };
    }
  }
  return { dist, hasNegativeCycle: false };
}
```

</details>

### Exercise 16.4 — Floyd-Warshall + Path Reconstruction
Implement `floydWarshall(V, edges)` returning `{ dist: number[][]; hasNegativeCycle: boolean; getPath(i, j): number[] }`.

<details><summary>Show Solution</summary>

```ts
function floydWarshall(V: number, edges: [number, number, number][]) {
  const dist = Array.from({ length: V }, (_, i) =>
    Array.from({ length: V }, (_, j) => (i === j ? 0 : Infinity))
  );
  const next = Array.from({ length: V }, () => new Array<number>(V).fill(-1));

  for (const [u, v, w] of edges) {
    if (w < dist[u][v]) {
      dist[u][v] = w;
      next[u][v] = v;
    }
  }

  for (let k = 0; k < V; k++) {
    for (let i = 0; i < V; i++) {
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < V; j++) {
        if (dist[k][j] === Infinity) continue;
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          next[i][j] = next[i][k];
        }
      }
    }
  }

  const hasNegativeCycle = dist.some((row, i) => row[i] < 0);
  const getPath = (i: number, j: number): number[] => {
    if (next[i][j] === -1) return [];
    const path = [i];
    let curr = i;
    while (curr !== j) {
      curr = next[curr][j];
      path.push(curr);
    }
    return path;
  };
  return { dist, hasNegativeCycle, getPath };
}
```

</details>
