# Workshop 07: Binary Heaps Practice

Practice 0-indexed array math, `siftUp`/`siftDown`, and Floyd's $O(n)$ `buildHeap` from [Session 07 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 7.1 — Top-Down vs. Bottom-Up Heap Construction
Build a **Max-Heap** from `A = [4, 1, 3, 2, 16, 9, 10, 14, 8, 7]`:
1. Using **Floyd's bottom-up `BUILD_MAX_HEAP`** (starting at `i = floor(10/2) - 1 = 4` down to `0`).
2. Count the total number of swaps performed!

<details><summary>Show Solution</summary>

Start: `[4, 1, 3, 2, 16, 9, 10, 14, 8, 7]`
- `i = 4` (`16`, child `7` at 9): `16 >= 7` → 0 swaps.
- `i = 3` (`2`, children `14, 8`): swap `2 ↔ 14` → `[4, 1, 3, 14, 16, 9, 10, 2, 8, 7]` (1 swap).
- `i = 2` (`3`, children `9, 10`): swap `3 ↔ 10` → `[4, 1, 10, 14, 16, 9, 3, 2, 8, 7]` (1 swap).
- `i = 1` (`1`, children `14, 16`): swap `1 ↔ 16` (idx 4), then `1 ↔ 7` (idx 9) → `[4, 16, 10, 14, 7, 9, 3, 2, 8, 1]` (2 swaps).
- `i = 0` (`4`, children `16, 10`): swap `4 ↔ 16` (idx 1), then `4 ↔ 14` (idx 3), then `4 ↔ 8` (idx 8) → **`[16, 14, 10, 8, 7, 9, 3, 2, 4, 1]`** (3 swaps).

Total: only **7 swaps** for 10 elements!

</details>

### Exercise 7.2 — Successive Extractions
Using the Min-Heap `[3, 8, 5, 14, 10, 9, 12]`, trace two consecutive `extractMin()` calls showing the array state after each `siftDown` swap.

<details><summary>Show Solution</summary>

1. **First `extractMin()` → returns `3`**:
   - Move `12` to root: `[12, 8, 5, 14, 10, 9]`.
   - Swap `12` with smaller child `5` (idx 2): `[5, 8, 12, 14, 10, 9]`.
   - At idx 2, only left child `9` (idx 5) exists; `9 < 12` → swap: **`[5, 8, 9, 14, 10, 12]`**.
2. **Second `extractMin()` → returns `5`**:
   - Move `12` to root: `[12, 8, 9, 14, 10]`.
   - Swap `12` with smaller child `8` (idx 1): `[8, 12, 9, 14, 10]`.
   - At idx 1, children `14` (idx 3) and `10` (idx 4); swap `12` with `10`: **`[8, 10, 9, 14, 12]`**.

</details>

---

## Part B: Coding Exercises

### Exercise 7.3 — Implement a Complete `MinHeap` Class
Implement `MinHeap` in TypeScript with `push(val)`, `pop()`, `peek()`, `size()`, and a static `MinHeap.from(arr)` using Floyd's $O(n)$ algorithm.

<details><summary>Show Solution</summary>

```ts
class MinHeap {
  private data: number[] = [];

  static from(arr: number[]): MinHeap {
    const heap = new MinHeap();
    heap.data = [...arr];
    for (let i = Math.floor(heap.data.length / 2) - 1; i >= 0; i--) {
      heap.siftDown(i);
    }
    return heap;
  }

  peek(): number | undefined { return this.data[0]; }
  size(): number { return this.data.length; }

  push(val: number): void {
    this.data.push(val);
    this.siftUp(this.data.length - 1);
  }

  pop(): number | undefined {
    if (this.data.length === 0) return undefined;
    const min = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.siftDown(0);
    }
    return min;
  }

  private siftUp(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[i] < this.data[p]) {
        [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
        i = p;
      } else break;
    }
  }

  private siftDown(i: number): void {
    const n = this.data.length;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let smallest = i;
      if (l < n && this.data[l] < this.data[smallest]) smallest = l;
      if (r < n && this.data[r] < this.data[smallest]) smallest = r;
      if (smallest !== i) {
        [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
        i = smallest;
      } else break;
    }
  }
}
```

</details>

### Exercise 7.4 — Verify Min-Heap Property in $O(n)$
Write `isMinHeap(arr: number[]): boolean` in $O(n)$ time and $O(1)$ space.

<details><summary>Show Solution</summary>

```ts
function isMinHeap(arr: number[]): boolean {
  const n = arr.length;
  for (let i = 0; i <= Math.floor(n / 2) - 1; i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n && arr[i] > arr[l]) return false;
    if (r < n && arr[i] > arr[r]) return false;
  }
  return true;
}
```

</details>
