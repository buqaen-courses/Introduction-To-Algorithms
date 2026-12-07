# Workshop 08: Heap Sort & Priority Queues Practice

Apply in-place Heap Sort and Priority Queue patterns from [Session 08 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 8.1 — Complete In-Place Heap Sort Trace
Trace `HEAP_SORT` on `A = [8, 4, 11, 2, 9]`:
1. Show the array after Phase 1 (`BUILD_MAX_HEAP`).
2. Show the array after each swap + `siftDown` pass in Phase 2 until fully sorted.

<details><summary>Show Solution</summary>

- **Initial**: `[8, 4, 11, 2, 9]`
- **Phase 1 (Build Max-Heap)**:
  - `i = 1` (`4`, children `2, 9`): swap `4 ↔ 9` → `[8, 9, 11, 2, 4]`
  - `i = 0` (`8`, children `9, 11`): swap `8 ↔ 11` → **`[11, 9, 8, 2, 4]`**
- **Phase 2 (Extract & Shrink)**:
  - `end = 4`: swap `11 ↔ 4` → `[4, 9, 8, 2 | 11]`; `siftDown(0, 4)` (`4 ↔ 9`) → `[9, 4, 8, 2 | 11]`
  - `end = 3`: swap `9 ↔ 2` → `[2, 4, 8 | 9, 11]`; `siftDown(0, 3)` (`2 ↔ 8`) → `[8, 4, 2 | 9, 11]`
  - `end = 2`: swap `8 ↔ 2` → `[2, 4 | 8, 9, 11]`; `siftDown(0, 2)` (`2 ↔ 4`) → `[4, 2 | 8, 9, 11]`
  - `end = 1`: swap `4 ↔ 2` → **`[2, 4, 8, 9, 11]`** (Sorted!)

</details>

### Exercise 8.2 — Event-Driven Priority Queue Simulation
A single CPU processes jobs ordered by `(priority, arrivalOrder)` (lower priority number = more urgent). Trace the Min-PQ contents:
- `t=0`: Arrive `JobA(prio=4)`, `JobB(prio=1)` → CPU pops & runs next job.
- `t=1`: Arrive `JobC(prio=2)`, `JobD(prio=1)` → CPU pops next job.
- `t=2`: CPU pops remaining two jobs.
In what exact order do the 4 jobs execute?

<details><summary>Show Solution</summary>

1. `t=0`: Push `(4, 0, A)`, `(1, 1, B)`. Pop → **`JobB`** executes. PQ: `[(4, 0, A)]`.
2. `t=1`: Push `(2, 2, C)`, `(1, 3, D)`. Pop → **`JobD`** executes. PQ: `[(2, 2, C), (4, 0, A)]`.
3. `t=2`: Pop → **`JobC`**, then Pop → **`JobA`**.
Execution order: **`JobB → JobD → JobC → JobA`**. Notice how including `arrivalOrder` as a tie-breaker turns an unstable heap into a deterministic FIFO-on-ties scheduler!

</details>

---

## Part B: Coding Exercises

### Exercise 8.3 — In-Place `heapSort(arr)`
Implement `heapSort(arr: number[]): number[]` sorting `arr` in ascending order using $O(1)$ auxiliary space.

<details><summary>Show Solution</summary>

```ts
function siftDownMax(arr: number[], size: number, i: number): void {
  while (true) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let largest = i;
    if (l < size && arr[l] > arr[largest]) largest = l;
    if (r < size && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      i = largest;
    } else break;
  }
}

function heapSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDownMax(arr, n, i);
  }
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    siftDownMax(arr, end, 0);
  }
  return arr;
}
```

</details>

### Exercise 8.4 — Top-K Largest Elements in a Stream
Write `topKLargest(nums: number[], k: number): number[]` using a Min-Heap of size at most `k` running in $O(n \log k)$ time and $O(k)$ space.

<details><summary>Show Solution</summary>

```ts
function topKLargest(nums: number[], k: number): number[] {
  if (k <= 0) return [];
  const heap: number[] = [];

  const siftUp = (i: number) => {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[i] < heap[p]) {
        [heap[i], heap[p]] = [heap[p], heap[i]];
        i = p;
      } else break;
    }
  };
  const siftDown = (i: number) => {
    const n = heap.length;
    while (true) {
      let s = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && heap[l] < heap[s]) s = l;
      if (r < n && heap[r] < heap[s]) s = r;
      if (s !== i) { [heap[i], heap[s]] = [heap[s], heap[i]]; i = s; }
      else break;
    }
  };

  for (const x of nums) {
    if (heap.length < k) {
      heap.push(x);
      siftUp(heap.length - 1);
    } else if (x > heap[0]) {
      heap[0] = x;
      siftDown(0);
    }
  }
  return heap.sort((a, b) => b - a);
}
```

</details>
