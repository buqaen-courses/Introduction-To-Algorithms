# Workshop 10: BFS & Shortest Paths Practice

Master queue traces, multi-source BFS, and 2-coloring bipartiteness tests from [Session 10 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 10.1 — Full BFS Queue & Distance Trace
Consider an undirected graph on `{0, 1, 2, 3, 4, 5, 6}` with adjacency lists (already sorted):
- `0: [1, 2]`
- `1: [0, 3, 4]`
- `2: [0, 5]`
- `3: [1, 6]`
- `4: [1, 5, 6]`
- `5: [2, 4]`
- `6: [3, 4]`

Run BFS starting at `S = 0`. Fill in `dist[0..6]`, `parent[0..6]`, and list the shortest path from `0` to `6`.

<details><summary>Show Solution</summary>

- **Wave 0**: `0` (`dist=0, parent=-`), Q: `[0]`
- **Pop `0`**: discover `1, 2` (`dist=1, parent=0`), Q: `[1, 2]`
- **Pop `1`**: discover `3, 4` (`dist=2, parent=1`), Q: `[2, 3, 4]`
- **Pop `2`**: discover `5` (`dist=2, parent=2`), Q: `[3, 4, 5]`
- **Pop `3`**: discover `6` (`dist=3, parent=3`), Q: `[4, 5, 6]`
- **Pop `4, 5, 6`**: all neighbors already visited!

Final arrays:
- `dist   = [0, 1, 1, 2, 2, 2, 3]`
- `parent = [-, 0, 0, 1, 1, 2, 3]`
- Shortest path `0 → 6`: **`0 → 1 → 3 → 6`** (length 3; `0 → 1 → 4 → 6` is an equally valid length-3 path).

</details>

### Exercise 10.2 — Bipartiteness Check
Is the graph in Exercise 10.1 bipartite? Trace a 2-coloring (`Blue`/`Amber`) starting with `color[0] = Blue`. If not bipartite, name the exact odd cycle!

<details><summary>Show Solution</summary>

- `0`: Blue
- `1, 2`: Amber
- `3, 4` (from `1`): Blue; `5` (from `2`): Blue
- When scanning neighbors of `4` (Blue), we inspect edge **`4 — 5`** where `5` is ALSO **Blue**!
- **NOT Bipartite!** The conflict edge `4 — 5` closes the 5-cycle **`0 — 1 — 4 — 5 — 2 — 0`** (length 5, odd!).

</details>

---

## Part B: Coding Exercises

### Exercise 10.3 — Bipartite Graph Checker (Handles Disconnected Graphs)
Write `isBipartite(V: number, adj: number[][]): boolean` running in $O(V + E)$ time.

<details><summary>Show Solution</summary>

```ts
function isBipartite(V: number, adj: number[][]): boolean {
  const color = new Array<number>(V).fill(-1); // -1 uncolored, 0 blue, 1 amber

  for (let start = 0; start < V; start++) {
    if (color[start] !== -1) continue;
    color[start] = 0;
    const q: number[] = [start];
    let head = 0;

    while (head < q.length) {
      const u = q[head++];
      for (const v of adj[u]) {
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          q.push(v);
        } else if (color[v] === color[u]) {
          return false; // Same-color edge → odd cycle!
        }
      }
    }
  }
  return true;
}
```

</details>

### Exercise 10.4 — Shortest Path in a 2D Binary Maze
Given an $R \times C$ grid (`0` = open road, `1` = wall), return the minimum number of 4-directional steps from `(0, 0)` to `(R - 1, C - 1)`, or `-1` if unreachable.

<details><summary>Show Solution</summary>

```ts
function shortestMazePath(grid: number[][]): number {
  const R = grid.length, C = grid[0].length;
  if (grid[0][0] === 1 || grid[R - 1][C - 1] === 1) return -1;
  const dist = Array.from({ length: R }, () => new Array<number>(C).fill(-1));
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const q: [number, number][] = [[0, 0]];
  dist[0][0] = 0;
  let head = 0;

  while (head < q.length) {
    const [r, c] = q[head++];
    if (r === R - 1 && c === C - 1) return dist[r][c];
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === 0 && dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        q.push([nr, nc]);
      }
    }
  }
  return -1;
}
```
Notice `dist[nr][nc] === -1` acts as both `visited` AND distance storage, avoiding an extra array! Time: $O(R \cdot C)$.

</details>
