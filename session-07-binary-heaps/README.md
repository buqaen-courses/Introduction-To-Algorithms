# Session 07: Binary Heaps

> **Part III — Heaps & Priority Queues** · Estimated study time: 55 minutes

## 1. Intuition First: When You Only Care About the "Best" Item

Imagine an emergency room triage desk or an OS CPU scheduler. You do **not** need to keep all 10,000 waiting tasks in full sorted order—you only ever need two fast operations:
1. **Insert** a new item with a priority score.
2. **Peek / Extract** the single most urgent (minimum or maximum) item right now!

A **Binary Heap** is a specialized **complete binary tree** engineered for exactly this job. It obeys two simple invariants:
- **Shape Invariant**: It is always a **complete binary tree** (every level filled top-to-bottom, left-to-right), which means it can be stored **flat inside a contiguous array** with ZERO pointers!
- **Heap-Order Invariant**:
  - **Min-Heap**: Every parent is **$\le$** both of its children (`A[parent(i)] <= A[i]`), so the **minimum sits at index `0`**.
  - **Max-Heap**: Every parent is **$\ge$** both of its children (`A[parent(i)] >= A[i]`), so the **maximum sits at index `0`**.

Notice what a heap does **NOT** promise: there is **no left-vs-right ordering** between siblings! A heap is *weaker* than a BST—and that relaxation is precisely what lets it live in a compact array and build from scratch in **$O(n)$ time**!

---

## 2. Visual-First: Tree View Synced With 0-Indexed Array View & `siftUp` / `siftDown`

### Inline SVG: Min-Heap Tree & Flat Array Mapping (`A = [5, 12, 9, 20, 18, 15, 25]`)

<svg viewBox="0 0 760 315" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Binary Min-Heap showing synchronized tree diagram and 0-indexed flat array">
  <rect x="0" y="0" width="760" height="315" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Binary Min-Heap: Complete Binary Tree Stored Flat in Array Indices 0..6</text>
  <line x1="250" y1="68" x2="145" y2="128" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="250" y1="68" x2="355" y2="128" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="145" y1="128" x2="90" y2="188" stroke="#64748B" stroke-width="2"/>
  <line x1="145" y1="128" x2="200" y2="188" stroke="#64748B" stroke-width="2"/>
  <line x1="355" y1="128" x2="300" y2="188" stroke="#64748B" stroke-width="2"/>
  <line x1="355" y1="128" x2="410" y2="188" stroke="#64748B" stroke-width="2"/>
  <circle cx="250" cy="68" r="21" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="250" y="73" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">5</text>
  <text x="278" y="64" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">[0]</text>
  <circle cx="145" cy="128" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="145" y="133" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">12</text>
  <text x="108" y="124" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">[1]</text>
  <circle cx="355" cy="128" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="355" y="133" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">9</text>
  <text x="383" y="124" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">[2]</text>
  <circle cx="90" cy="188" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="90" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">20</text>
  <text x="90" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#059669">[3]</text>
  <circle cx="200" cy="188" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="200" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">18</text>
  <text x="200" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#059669">[4]</text>
  <circle cx="300" cy="188" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="300" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">15</text>
  <text x="300" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#059669">[5]</text>
  <circle cx="410" cy="188" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
  <text x="410" y="193" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">25</text>
  <text x="410" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#059669">[6]</text>
  <rect x="468" y="54" width="268" height="148" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="486" y="78" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">0-Indexed Navigation Math</text>
  <text x="486" y="106" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">parent(i) = floor((i - 1) / 2)</text>
  <text x="486" y="130" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">left(i)   = 2 * i + 1</text>
  <text x="486" y="154" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">right(i)  = 2 * i + 2</text>
  <text x="486" y="184" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Last internal node: floor(n / 2) - 1 = 2</text>
  <text x="34" y="256" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F172A">Contiguous RAM Array:</text>
  <rect x="195" y="236" width="64" height="36" fill="#0284C7" stroke="#0369A1" stroke-width="1.5"/>
  <rect x="259" y="236" width="64" height="36" fill="#EFF6FF" stroke="#64748B" stroke-width="1.5"/>
  <rect x="323" y="236" width="64" height="36" fill="#EFF6FF" stroke="#64748B" stroke-width="1.5"/>
  <rect x="387" y="236" width="64" height="36" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="451" y="236" width="64" height="36" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="515" y="236" width="64" height="36" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="579" y="236" width="64" height="36" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <text x="227" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#FFFFFF">5</text>
  <text x="291" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">12</text>
  <text x="355" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">9</text>
  <text x="419" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">20</text>
  <text x="483" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">18</text>
  <text x="547" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">15</text>
  <text x="611" y="259" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">25</text>
  <text x="227" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">0</text>
  <text x="291" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">1</text>
  <text x="355" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">2</text>
  <text x="419" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#059669">3</text>
  <text x="483" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#059669">4</text>
  <text x="547" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#059669">5</text>
  <text x="611" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#059669">6</text>
</svg>

### Mermaid View: How `insert` (`siftUp`) and `extractMin` (`siftDown`) Maintain Both Invariants

```mermaid
flowchart LR
    subgraph Ins["INSERT(x) — O(log n)"]
        I1["Append x at A[n]<br/>(Preserves Complete Shape)"] --> I2["siftUp(n):<br/>Swap with parent while<br/>A[i] < A[parent(i)]"]
    end
    subgraph Ext["EXTRACT_MIN() — O(log n)"]
        E1["Save min = A[0]<br/>Move last item A[n-1] → A[0]<br/>Shrink size n--"] --> E2["siftDown(0):<br/>Swap with SMALLER child<br/>until heap order holds"]
    end
```

---

## 3. Step-by-Step Walkthrough: `siftUp`, `siftDown`, and Floyd's $O(n)$ `buildHeap`

### Pseudocode (0-Indexed Min-Heap)
```text
function SIFT_UP(A, i):
    while i > 0:
        p ← floor((i - 1) / 2)
        if A[i] < A[p]:
            SWAP(A[i], A[p])
            i ← p
        else:
            break

function SIFT_DOWN(A, n, i):
    while true:
        left ← 2*i + 1
        right ← 2*i + 2
        smallest ← i
        if left < n  and A[left]  < A[smallest]: smallest ← left
        if right < n and A[right] < A[smallest]: smallest ← right
        if smallest != i:
            SWAP(A[i], A[smallest])
            i ← smallest
        else:
            break

function BUILD_MIN_HEAP(A):                    // Floyd's O(n) algorithm!
    n ← length(A)
    for i ← floor(n / 2) - 1 down to 0:
        SIFT_DOWN(A, n, i)
```

### Dry-Run State Table: `INSERT(7)` Followed by `EXTRACT_MIN()` on `A = [5, 12, 9, 20, 18, 15, 25]`

| Step | Operation | Active Index `i` | Comparison | Array `A[0..n-1]` After Step |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `INSERT(7)` | `i = 7` | Append `7` at index 7 (`parent(7) = 3`, value `20`) | `[5, 12, 9, 20, 18, 15, 25, 7]` |
| 2 | `siftUp(7)` | `7 ↔ 3` | `7 < 20` → swap `A[7]` and `A[3]` | `[5, 12, 9, 7, 18, 15, 25, 20]` |
| 3 | `siftUp(3)` | `3 ↔ 1` | `7 < 12` → swap `A[3]` and `A[1]` | `[5, 7, 9, 12, 18, 15, 25, 20]` |
| 4 | `siftUp(1)` | `1` vs `0` | `7 >= 5` → **STOP!** | `[5, 7, 9, 12, 18, 15, 25, 20]` |
| 5 | `EXTRACT_MIN` | `0` | Save `5`; move `A[7]=20` to `A[0]`, shrink `n=7` | `[20, 7, 9, 12, 18, 15, 25]` |
| 6 | `siftDown(0)` | `0 ↔ 1` | Children `7` (idx 1) and `9` (idx 2); smaller is `7` → swap | `[7, 20, 9, 12, 18, 15, 25]` |
| 7 | `siftDown(1)` | `1 ↔ 3` | Children `12` (idx 3) and `18` (idx 4); smaller is `12` → swap | **`[7, 12, 9, 20, 18, 15, 25]`** |

### Why Does Floyd's `BUILD_HEAP` Run in $O(n)$ Instead of $O(n \log n)$?
If you call `INSERT` $n$ times top-down, the bottom half of the tree ($n/2$ leaves!) each bubble **all the way up** $\log_2 n$ levels → $O(n \log n)$.
Floyd's bottom-up `BUILD_HEAP` reverses the direction using `SIFT_DOWN`:
- **Half the nodes** ($n/2$ leaves) are at height `0` → **0 swaps!**
- **$n/4$ nodes** are at height `1` → at most **1 swap** each.
- **$n/8$ nodes** are at height `2` → at most **2 swaps** each.
- Only **1 node** (the root!) can ever sink $\log_2 n$ levels!

Summing the total work:
$$\sum_{h=0}^{\lfloor \log_2 n \rfloor} \frac{n}{2^{h+1}} \cdot h = \frac{n}{2} \sum_{h=0}^{\infty} \frac{h}{2^h} = \frac{n}{2} \cdot 2 = \mathbf{n = O(n)!}$$
Most nodes sit near the bottom where sinking costs almost nothing!

---

## 4. Simple Big-O Analysis

| Operation | Best Time | Average Time | Worst Time | Auxiliary Space |
| :--- | :---: | :---: | :---: | :---: |
| `peek()` (Min or Max) | $O(1)$ | $O(1)$ | **$O(1)$** | $O(1)$ |
| `insert(x)` (`siftUp`) | $O(1)$ | $O(1)$ avg* | **$O(\log n)$** | $O(1)$ |
| `extractMin()` (`siftDown`) | $O(1)$ | $O(\log n)$ | **$O(\log n)$** | $O(1)$ |
| `buildHeap(A)` (Floyd's) | $\Theta(n)$ | $\Theta(n)$ | **$\Theta(n)$** | $O(1)$ in-place |
| Search arbitrary key `k` | $O(1)$ | $O(n)$ | **$O(n)$** | $O(1)$ |

*\*Bonus intuition: On random keys, an inserted element rarely beats more than ~1–2 parents on average, making average `insert` $O(1)$ even though worst-case is $O(\log n)$.*

---

### Additional Worked Samples

#### Sample A — Floyd's Bottom-Up `BUILD_MIN_HEAP` on Reverse-Sorted `[70, 60, 50, 40, 30, 20, 10]`
Start at last internal node `i = floor(7/2) - 1 = 2` down to `0`:
- `i = 2` (`50`, children `20, 10`): swap `50 ↔ 10` → `[70, 60, 10, 40, 30, 20, 50]` (1 swap).
- `i = 1` (`60`, children `40, 30`): swap `60 ↔ 30` → `[70, 30, 10, 40, 60, 20, 50]` (1 swap).
- `i = 0` (`70`, children `30, 10`): swap `70 ↔ 10` (idx 2), then swap `70 ↔ 20` (idx 5) → **`[10, 30, 20, 40, 60, 70, 50]`** (2 swaps).
- **Total**: just **4 swaps** to heapify the worst-case reverse-sorted array!

#### Sample B — Max-Heap `INSERT(30)` & `EXTRACT_MAX()`
Start with Max-Heap `[25, 18, 20, 10, 14, 9]`:
1. **`INSERT(30)`**: Append at index `6` → `parent(6)=2 (20)` → swap `30 ↔ 20` → `parent(2)=0 (25)` → swap `30 ↔ 25` → `[30, 18, 25, 10, 14, 9, 20]`.
2. **`EXTRACT_MAX()`**: Save `30`, move `A[6]=20` to `A[0]` → `[20, 18, 25, 10, 14, 9]` → swap `20` with **larger** child `25` (idx 2) → **`[25, 18, 20, 10, 14, 9]`**.

#### Sample C — Arbitrary Deletion at Known Index (`deleteAt(idx = 1)`)
In Min-Heap `[4, 15, 6, 20, 18, 8, 9]`, remove index `1` (value `15`):
- Move last item `A[6] = 9` into slot `1` and pop back → `[4, 9, 6, 20, 18, 8]`.
- Compare `9` with parent `A[0] = 4` (`9 >= 4`, no `siftUp`) and with children `20, 18` (`9 <= 18`, no `siftDown`) → **done in $O(1)$!** (If the last element had been `2`, `siftUp(1)` would lift `2` above `4` in $O(\log n)$!)

---

## 5. Common Pitfalls

1. **Mixing 0-Indexed and 1-Indexed Heap Formulas**:
   - **0-indexed** (C, Java, JS, Python): `left = 2i + 1`, `right = 2i + 2`, `parent = floor((i - 1) / 2)`.
   - **1-indexed** (CLRS textbook): `left = 2i`, `right = 2i + 1`, `parent = floor(i / 2)`.
   Mixing `parent = i / 2` into a 0-indexed array creates an infinite loop at `i = 0` or skips index `0`!
2. **Swapping With the *First* Smaller Child Instead of the *Smallest* Child in `siftDown`**: If parent is `20` and its children are `15` (left) and `7` (right), swapping `20` with `15` leaves `15` above `7`—breaking the Min-Heap invariant! Always pick the **smaller** of the two children!
3. **Forgetting Bounds Check `right < n`**: In a complete tree, an internal node can have a valid `left` child while `right >= n`. Always check `left < n` and `right < n` before indexing `A[...]`.
4. **Using a Heap When You Need Arbitrary Search or Sorted Iteration**: Finding an arbitrary key in a heap takes $O(n)$—use a Balanced BST or Hash Table if you need fast arbitrary lookups.

---

## 6. Questions & Answers

**Q1. Is every sorted ascending array `[1, 4, 7, 10, 15, 20]` automatically a valid Min-Heap? Is every Min-Heap sorted?**
<details><summary>Show Answer</summary>

- **Every sorted ascending array IS a valid Min-Heap**: Since `parent(i) < i`, we automatically have `A[parent(i)] <= A[i]`.
- **NOT every Min-Heap is sorted**: For example `[5, 12, 9]` is a valid Min-Heap (`5 <= 12` and `5 <= 9`), even though `12 > 9`!

</details>

**Q2. Where in a Min-Heap of $n$ distinct elements can the MAXIMUM element be located?**
<details><summary>Show Answer</summary>

Strictly among the **leaf nodes** (indices `floor(n/2)` through `n - 1`)! Why? If the maximum sat at an internal node, it would have at least one child smaller than it, violating the Min-Heap invariant (`parent <= child`). Finding the max in a Min-Heap therefore takes $\Theta(n)$ time (scanning the $n/2$ leaves).

</details>

**Q3. Trace Floyd's `BUILD_MIN_HEAP` on `A = [9, 6, 5, 0, 8, 2, 1]`. Which indices call `siftDown`, and what is the resulting array?**
<details><summary>Show Answer</summary>

Here `n = 7`, so `floor(7/2) - 1 = 2`. We call `siftDown` for `i = 2, 1, 0`:
- `i = 2` (val `5`, children `2` at 5, `1` at 6): swap `5` with `1` → `[9, 6, 1, 0, 8, 2, 5]`.
- `i = 1` (val `6`, children `0` at 3, `8` at 4): swap `6` with `0` → `[9, 0, 1, 6, 8, 2, 5]`.
- `i = 0` (val `9`, children `0` at 1, `1` at 2): swap `9` with `0` → `[0, 9, 1, 6, 8, 2, 5]`; continue at `i = 1` (children `6, 8`): swap `9` with `6` → **`[0, 6, 1, 9, 8, 2, 5]`**.

</details>

**Q4. In a 0-indexed array of size `n = 10`, which indices are leaves and which is the last internal node?**
<details><summary>Show Answer</summary>

- **Last internal node**: `floor(10 / 2) - 1 = 4` (its left child is `2*4 + 1 = 9`, the final slot!).
- **Leaves**: indices **`5, 6, 7, 8, 9`** (all have `2i + 1 >= 10`).

</details>

**Q5. How do you delete an arbitrary element at known index `idx` from a Min-Heap in $O(\log n)$ time?**
<details><summary>Show Answer</summary>

Replace `A[idx]` with the last element `A[n - 1]`, decrement `n`, and then check whether the replacement value is smaller than its parent (call `siftUp(idx)`) or larger than a child (call `siftDown(idx)`). One of the two restores the heap invariant in **$O(\log n)$** time!

</details>
