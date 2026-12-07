# Workshop 11: DFS, Cycles & Topological Sort Practice

Practice DFS discovery/finish timestamps, edge classification, and topological sorting from [Session 11 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 11.1 — DFS Timestamps & Edge Classification
Consider the directed graph on `{A, B, C, D, E}` with sorted adjacency lists:
- `A: [B, D]`
- `B: [C]`
- `C: [A, E]`
- `D: [C, E]`
- `E: []`

Run recursive DFS starting at `A` (visiting neighbors alphabetically). Record:
1. `(disc, fin)` for every vertex `A..E`.
2. The exact classification (**Tree, Back, Forward, Cross**) for all 6 edges.

<details><summary>Show Solution</summary>

1. **Timestamps**:
   - `A`: `1 / 10`
   - `B`: `2 / 7`
   - `C`: `3 / 6`
   - `E`: `4 / 5`
   - `D`: `8 / 9`
2. **Edge Classifications**:
   - `A → B`: **Tree** (`B` WHITE)
   - `B → C`: **Tree** (`C` WHITE)
   - `C → A`: **Back** (`A` is GRAY → **Cycle `A→B→C→A`**!)
   - `C → E`: **Tree** (`E` WHITE)
   - `A → D`: **Tree** (`D` WHITE)
   - `D → C`: **Cross** (`C` BLACK, `disc[D]=8 > disc[C]=3`)
   - `D → E`: **Cross** (`E` BLACK, `disc[D]=8 > disc[E]=4`)

</details>

### Exercise 11.2 — Kahn's vs. DFS Topological Sort
Given a DAG with 6 tasks `{0..5}` and prerequisites:
`5 → 2`, `5 → 0`, `4 → 0`, `4 → 1`, `2 → 3`, `3 → 1`.
1. Compute one valid topological order using **Kahn's Algorithm** (breaking ties by smallest vertex ID).
2. Compute one valid topological order using **DFS Reverse Finish Order** (iterating `u = 0..5`).

<details><summary>Show Solution</summary>

1. **Kahn's (smallest ID tie-break)**:
   - Initial `inDeg`: `0:2, 1:2, 2:1, 3:1, 4:0, 5:0`. Initial ready: `[4, 5]`.
   - Pop `4` → `0:1, 1:1`. Pop `5` → `0:0, 2:0`. Ready: `[0, 2]`.
   - Pop `0`. Pop `2` → `3:0`. Pop `3` → `1:0`. Pop `1`.
   - Order: **`[4, 5, 0, 2, 3, 1]`**.
2. **DFS Reverse Finish Order (`0..5`)**:
   - `DFS(0)` finishes `0`; `DFS(1)` finishes `1`; `DFS(2) → 3` finishes `3, 2`; `DFS(4)` finishes `4`; `DFS(5)` finishes `5`.
   - Finish list: `[0, 1, 3, 2, 4, 5]` → Reversed: **`[5, 4, 2, 3, 1, 0]`**!
   Both orderings satisfy every single prerequisite edge!

</details>

---

## Part B: Coding Exercises

### Exercise 11.3 — Course Schedule Checker (Cycle Detection + Order)
Given `numCourses` and pairs `[course, prereq]` (meaning `prereq → course`), return a valid completion order using Kahn's Algorithm, or `[]` if impossible due to a cyclic dependency.

<details><summary>Show Solution</summary>

```ts
function findCourseOrder(numCourses: number, prereqs: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: numCourses }, () => []);
  const inDeg = new Array<number>(numCourses).fill(0);
  for (const [course, pre] of prereqs) {
    adj[pre].push(course);
    inDeg[course]++;
  }

  const q: number[] = [];
  for (let i = 0; i < numCourses; i++) {
    if (inDeg[i] === 0) q.push(i);
  }

  const order: number[] = [];
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    order.push(u);
    for (const v of adj[u]) {
      if (--inDeg[v] === 0) q.push(v);
    }
  }
  return order.length === numCourses ? order : [];
}
```
Time: **$O(V + E)$**, Space: **$O(V + E)$**.

</details>

### Exercise 11.4 — Longest Path in a DAG in $O(V + E)$
On general graphs, finding the longest simple path is NP-hard—but on a **DAG**, topological order solves it in linear time! Write `longestPathDAG(V, adj)` returning the maximum number of edges on any path in the DAG.

<details><summary>Show Solution</summary>

```ts
function longestPathDAG(V: number, adj: number[][]): number {
  const inDeg = new Array<number>(V).fill(0);
  for (let u = 0; u < V; u++) for (const v of adj[u]) inDeg[v]++;

  const q: number[] = [];
  for (let i = 0; i < V; i++) if (inDeg[i] === 0) q.push(i);

  const dp = new Array<number>(V).fill(0);
  let head = 0, best = 0;
  while (head < q.length) {
    const u = q[head++];
    for (const v of adj[u]) {
      if (dp[u] + 1 > dp[v]) dp[v] = dp[u] + 1;
      if (dp[v] > best) best = dp[v];
      if (--inDeg[v] === 0) q.push(v);
    }
  }
  return best;
}
```
Because every predecessor `u` of `v` is processed before `v`, `dp[u]` is already finalized when updating `dp[v]` → **$O(V + E)$**!

</details>
