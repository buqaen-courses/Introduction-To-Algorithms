# Workshop 15: Dijkstra's Shortest Path Practice

Master relaxation tables, lazy PQ deletion, and path reconstruction from [Session 15 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 15.1 — Complete Dijkstra Relaxation Table
Given a directed weighted graph on `{0, 1, 2, 3, 4}`:
- `0 → 1 (10)`, `0 → 2 (3)`
- `1 → 2 (1)`, `1 → 3 (2)`
- `2 → 1 (4)`, `2 → 3 (8)`, `2 → 4 (2)`
- `3 → 4 (7)`
- `4 → 3 (9)`

Trace Dijkstra from `S = 0`. Show every popped `(d, u)`, every relaxation, any stale entries skipped, the final `dist[]` and `parent[]` arrays, and the shortest path `0 → 3`.

<details><summary>Show Solution</summary>

- **Init**: `dist = [0, ∞, ∞, ∞, ∞]`, `PQ = [(0,0)]`
- **Pop `(0, 0)`**: relax `1→10`, `2→3`. `PQ = [(3,2), (10,1)]`
- **Pop `(3, 2)`**: relax `1: 10→7` (`parent[1]=2`), `3: ∞→11`, `4: ∞→5`. `PQ = [(5,4), (7,1), (10,1*), (11,3)]`
- **Pop `(5, 4)`**: relax `3: 5+9=14 ≥ 11` (no improve). `PQ = [(7,1), (10,1*), (11,3)]`
- **Pop `(7, 1)`**: relax `2: 7+1=8 ≥ 3` (no), `3: 7+2=9 < 11` (`parent[3]=1`)! `PQ = [(9,3), (10,1*), (11,3*)]`
- **Pop `(9, 3)`**: relax `4: 9+7=16 ≥ 5` (no).
- **Pop `(10, 1*)` and `(11, 3*)`**: both skipped as stale (`10 > 7`, `11 > 9`)!

Final:
- `dist   = [0, 7, 3, 9, 5]`
- `parent = [-, 2, 0, 1, 2]`
- Shortest path `0 → 3`: **`0 → 2 → 1 → 3`** (total cost `3 + 4 + 2 = 9`)!

</details>

### Exercise 15.2 — Design Your Own Negative-Edge Counterexample
Construct a **4-vertex** directed graph (`S, A, B, T`) with **no negative cycles** where Dijkstra (with a `settled[]` array) returns the WRONG shortest distance to `T`. Show what Dijkstra outputs vs. the true shortest distance.

<details><summary>Show Solution</summary>

Edges: `S→A (2)`, `A→T (1)`, `S→B (5)`, `B→A (-4)`.
- **Dijkstra** pops `S (0)`, then `A (2)` (settled!), then `T (3)` (settled!), and finally `B (5)`—never updating `A` or `T`! Dijkstra reports `dist[T] = 3`.
- **True shortest path**: `S → B → A → T` = `5 + (-4) + 1 = 2`!

</details>

---

## Part B: Coding Exercises

### Exercise 15.3 — Dijkstra With Shortest Path Reconstruction
Write `dijkstraPath(V, adj, src, dst)` returning `{ distance: number; path: number[] }` (or `{ distance: Infinity, path: [] }` if unreachable).

<details><summary>Show Solution</summary>

```ts
function dijkstraPath(
  V: number,
  adj: [number, number][][],
  src: number,
  dst: number
): { distance: number; path: number[] } {
  const dist = new Array<number>(V).fill(Infinity);
  const parent = new Array<number>(V).fill(-1);
  dist[src] = 0;

  const heap: [number, number][] = [[0, src]];
  const push = (x: [number, number]) => {
    heap.push(x);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[i][0] < heap[p][0]) { [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; }
      else break;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0], last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0, n = heap.length;
      while (true) {
        let s = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && heap[l][0] < heap[s][0]) s = l;
        if (r < n && heap[r][0] < heap[s][0]) s = r;
        if (s !== i) { [heap[i], heap[s]] = [heap[s], heap[i]]; i = s; }
        else break;
      }
    }
    return top;
  };

  while (heap.length > 0) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    if (u === dst) break; // Safe early exit!
    for (const [v, w] of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        parent[v] = u;
        push([dist[v], v]);
      }
    }
  }

  if (dist[dst] === Infinity) return { distance: Infinity, path: [] };
  const path: number[] = [];
  for (let curr = dst; curr !== -1; curr = parent[curr]) path.push(curr);
  path.reverse();
  return { distance: dist[dst], path };
}
```

</details>

### Exercise 15.4 — Network Delay Time
You have `n` servers (`0..n-1`) and directed latencies `[u, v, ms]`. Send a broadcast packet from `source`. Return the time until **all** servers receive it, or `-1` if any server is unreachable.

<details><summary>Show Solution</summary>

Run Dijkstra from `source` to obtain `dist[0..n-1]`. The answer is simply `Math.max(...dist)` (or `-1` if `max === Infinity`). Because packets travel in parallel along all outgoing links, the whole network finishes as soon as the single farthest reachable server receives the packet!

</details>
