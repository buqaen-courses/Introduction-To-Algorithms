# Workshop 14: Prim's MST Practice

Practice tracing Prim's Min-PQ frontier, comparing Prim vs. Kruskal, and coding both heap-based and dense $O(V^2)$ Prim from [Session 14 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 14.1 — Prim's Min-PQ Step-by-Step Trace
Given the undirected weighted graph on `{0, 1, 2, 3, 4}`:
- `0–1 (2)`, `0–3 (6)`
- `1–2 (3)`, `1–3 (8)`, `1–4 (5)`
- `2–4 (7)`
- `3–4 (9)`

Trace Prim's Algorithm starting at vertex `0`. Record each popped `(w, u, parent)`, the resulting MST edges in exact acceptance order, and any stale PQ entries skipped.

<details><summary>Show Solution</summary>

1. Pop `(0, 0, -)` → add `0`. Push `(2,1,0), (6,3,0)`.
2. Pop `(2, 1, 0)` → accept **`0–1 (2)`**. Push `(3,2,1), (8,3,1), (5,4,1)`.
3. Pop `(3, 2, 1)` → accept **`1–2 (3)`**. Push `(7,4,2)`.
4. Pop `(5, 4, 1)` → accept **`1–4 (5)`**. Push `(9,3,4)`.
5. Pop `(6, 3, 0)` → accept **`0–3 (6)`**. All 5 vertices settled!
6. Remaining stale PQ entries `(7,4,2), (8,3,1), (9,3,4)` are skipped!

**MST Edges**: `(0,1,2), (1,2,3), (1,4,5), (0,3,6)` → **Total Weight = `16`**.

</details>

### Exercise 14.2 — MST vs. Shortest-Path Tree Check
Using the same graph from Exercise 14.1, compare the distance from `0` to `3` in the MST (`0–3 = 6`) vs. in the original graph, and then change edge `3–4` from weight `9` to weight `0.5`. Now what is the MST vs. shortest path from `0` to `3`?

<details><summary>Show Solution</summary>

With `3–4 = 0.5`:
- **Prim's MST** replaces `0–3 (6)` with `4–3 (0.5)`! MST edges: `0–1 (2), 1–2 (3), 1–4 (5), 4–3 (0.5)` → Total weight = **`10.5`**.
- Notice the path `0 → 1 → 4 → 3` costs $2 + 5 + 0.5 = 7.5$, whereas direct edge `0 → 3` costs only **`6`**! So the shortest path from `0` to `3` does **not** follow the MST!

</details>

---

## Part B: Coding Exercises

### Exercise 14.3 — Dense $O(V^2)$ Prim for Point Clouds (Euclidean MST)
You are given $N$ points `(x, y)` on a 2D plane (complete graph with $N(N-1)/2$ implicit edges using Manhattan distance `|x1-x2| + |y1-y2|`). Compute the minimum cost to connect all points in **$O(N^2)$ time and $O(N)$ space**—without ever materializing the $O(N^2)$ edge list!

<details><summary>Show Solution</summary>

```ts
function minCostConnectPoints(points: [number, number][]): number {
  const n = points.length;
  const inMST = new Array<boolean>(n).fill(false);
  const minDist = new Array<number>(n).fill(Infinity);
  minDist[0] = 0;
  let total = 0;

  for (let step = 0; step < n; step++) {
    // Pick unvisited vertex u with minimum minDist[u] in O(n)
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (!inMST[i] && (u === -1 || minDist[i] < minDist[u])) u = i;
    }
    inMST[u] = true;
    total += minDist[u];

    // Update frontier distances to all unvisited vertices in O(n)
    for (let v = 0; v < n; v++) {
      if (!inMST[v]) {
        const d =
          Math.abs(points[u][0] - points[v][0]) +
          Math.abs(points[u][1] - points[v][1]);
        if (d < minDist[v]) minDist[v] = d;
      }
    }
  }
  return total;
}
```
Notice how clean that is: **$O(N^2)$ time and $O(N)$ memory**, crushing Kruskal's $O(N^2 \log N)$ time & $O(N^2)$ memory on dense geometric graphs!

</details>

### Exercise 14.4 — Sparse Heap-Based Prim (`primAdjList`)
Write `primAdjList(V, adj)` using a simple Min-Heap for sparse adjacency lists `adj[u] = [v, weight][]`.

<details><summary>Show Solution</summary>

```ts
function primAdjList(V: number, adj: [number, number][][]): number {
  const inMST = new Array<boolean>(V).fill(false);
  const heap: [number, number][] = [[0, 0]]; // [weight, node]

  const push = (item: [number, number]) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[i][0] < heap[p][0]) { [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; }
      else break;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0];
    const last = heap.pop()!;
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

  let total = 0, settled = 0;
  while (heap.length > 0 && settled < V) {
    const [w, u] = pop();
    if (inMST[u]) continue;
    inMST[u] = true;
    total += w;
    settled++;
    for (const [v, weight] of adj[u]) {
      if (!inMST[v]) push([weight, v]);
    }
  }
  return settled === V ? total : -1;
}
```

</details>
