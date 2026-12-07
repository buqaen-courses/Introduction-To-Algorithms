# Session 08: Heap Sort & Priority Queues

> **Part III — Heaps & Priority Queues** · Estimated study time: 55 minutes

## 1. Intuition First: Sorting In-Place Without Recursion Overhead

Quick Sort can degrade to $O(n^2)$ on adversarial inputs; Merge Sort guarantees $O(n \log n)$ but allocates $O(n)$ extra memory. Can we sort an array in **guaranteed $O(n \log n)$ worst-case time** AND **$O(1)$ extra space**?

**Heap Sort** achieves both by cleverly splitting ONE array into two live regions:
- **Left region `A[0 .. heapSize - 1]`**: An active **Max-Heap**.
- **Right region `A[heapSize .. n - 1]`**: The growing **sorted suffix**!

At every step, the largest remaining element is already sitting at `A[0]`! Simply **swap `A[0]` with the last slot `A[heapSize - 1]`**, shrink `heapSize` by 1 (locking the maximum into its final sorted home), and call `siftDown(0)` to promote the next-largest element to the root!

### Beyond Sorting: The Priority Queue ADT
While Heap Sort is an elegant sorting algorithm, Binary Heaps shine even brighter as the engine behind **Priority Queues** in real software systems:
- **Top-K Streaming**: Maintain a **Min-Heap of size $K$** to track the $K$ largest items out of 100 million events in $O(n \log K)$ time and $O(K)$ memory!
- **OS & Cloud Task Scheduling**: Always dispatch the job with the earliest deadline or highest priority.
- **Discrete Event Simulation**: Pop the next chronological event timestamp, process it, and push newly triggered future events.
- **Graph Algorithms** (Sessions 14 & 15): Both **Prim's MST** and **Dijkstra's Shortest Path** depend directly on a Min-Priority Queue!

---

## 2. Visual-First: In-Place Heap Sort Partitioning

### Inline SVG: Heap Sort In-Place Array Transformation (`[12, 3, 19, 7, 15, 2]`)

<svg viewBox="0 0 760 285" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="In-place Heap Sort showing active Max-Heap prefix and growing sorted suffix">
  <rect x="0" y="0" width="760" height="285" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">In-Place Heap Sort: Active Max-Heap (Blue) vs. Locked Sorted Suffix (Green)</text>
  <text x="24" y="64" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#334155">Build Max-Heap:</text>
  <rect x="170" y="44" width="68" height="32" fill="#0284C7" stroke="#0369A1" stroke-width="1.5"/>
  <rect x="238" y="44" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="306" y="44" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="374" y="44" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="442" y="44" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="510" y="44" width="68" height="32" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
  <text x="204" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">19</text>
  <text x="272" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">15</text>
  <text x="340" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">12</text>
  <text x="408" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">7</text>
  <text x="476" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">3</text>
  <text x="544" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">2</text>
  <text x="594" y="65" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Swap 19 ↔ 2, siftDown</text>
  <text x="24" y="114" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#334155">Pass 1 (size=5):</text>
  <rect x="170" y="94" width="68" height="32" fill="#0284C7" stroke="#0369A1" stroke-width="1.5"/>
  <rect x="238" y="94" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="306" y="94" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="374" y="94" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="442" y="94" width="68" height="32" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
  <rect x="510" y="94" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <text x="204" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">15</text>
  <text x="272" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">7</text>
  <text x="340" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">12</text>
  <text x="408" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">2</text>
  <text x="476" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">3</text>
  <text x="544" y="115" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">19</text>
  <text x="594" y="115" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Swap 15 ↔ 3, siftDown</text>
  <text x="24" y="164" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#334155">Pass 2 (size=4):</text>
  <rect x="170" y="144" width="68" height="32" fill="#0284C7" stroke="#0369A1" stroke-width="1.5"/>
  <rect x="238" y="144" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="306" y="144" width="68" height="32" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="374" y="144" width="68" height="32" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
  <rect x="442" y="144" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="510" y="144" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <text x="204" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">12</text>
  <text x="272" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">7</text>
  <text x="340" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">3</text>
  <text x="408" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">2</text>
  <text x="476" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">15</text>
  <text x="544" y="165" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">19</text>
  <text x="594" y="165" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Swap 12 ↔ 2, siftDown</text>
  <text x="24" y="214" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#047857">Final Sorted:</text>
  <rect x="170" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="238" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="306" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="374" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="442" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <rect x="510" y="194" width="68" height="32" fill="#D1FAE5" stroke="#059669" stroke-width="1.5"/>
  <text x="204" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">2</text>
  <text x="272" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">3</text>
  <text x="340" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">7</text>
  <text x="408" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">12</text>
  <text x="476" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">15</text>
  <text x="544" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">19</text>
  <text x="594" y="215" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#047857">O(1) extra space!</text>
  <text x="24" y="262" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Note: Because we sort in ascending order in-place, we build a MAX-Heap so largest items move directly to the back of A[]!</text>
</svg>

### Mermaid View: Top-K Streaming Pattern With a Size-K Min-Heap

```mermaid
flowchart LR
    Stream["Data Stream (n = 10M items)"] --> Check{"Heap size < K?"}
    Check -- Yes --> Push["Push x into Min-Heap"]
    Check -- No --> Cmp{"x > Min-Heap.peek()?"}
    Cmp -- "Yes (x beats current K-th best)" --> Replace["Pop smallest & Push x<br/>O(log K)"]
    Cmp -- "No (too small)" --> Skip["Discard x in O(1)"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Trace

### Pseudocode (`HEAP_SORT`)
```text
function HEAP_SORT(A):
    n ← length(A)
    // Phase 1: Build Max-Heap in O(n)
    for i ← floor(n / 2) - 1 down to 0:
        SIFT_DOWN_MAX(A, n, i)

    // Phase 2: Repeatedly swap max root to the end & shrink heap
    for end ← n - 1 down to 1:
        SWAP(A[0], A[end])
        SIFT_DOWN_MAX(A, end, 0)       // Heap boundary is now 'end'!
```

### Complete Dry-Run State Table on `A = [12, 3, 19, 7, 15, 2]`

| Phase / Step | Active `end` | Swap Performed | `siftDown(0)` Moves | Array `A` (`heap \| sorted`) |
| :--- | :---: | :--- | :--- | :--- |
| Build Heap | `n = 6` | Bottom-up `i = 2, 1, 0` | `19` & `15` rise | `[19, 15, 12, 7, 3, 2] \|` |
| Pass 1 | `5` | `A[0]=19 ↔ A[5]=2` | `2 → 15 → 7` | `[15, 7, 12, 2, 3] \| [19]` |
| Pass 2 | `4` | `A[0]=15 ↔ A[4]=3` | `3 → 12` | `[12, 7, 3, 2] \| [15, 19]` |
| Pass 3 | `3` | `A[0]=12 ↔ A[3]=2` | `2 → 7` | `[7, 2, 3] \| [12, 15, 19]` |
| Pass 4 | `2` | `A[0]=7 ↔ A[2]=3` | None (`3 >= 2`) | `[3, 2] \| [7, 12, 15, 19]` |
| Pass 5 | `1` | `A[0]=3 ↔ A[1]=2` | Size 1 → Done! | `\| [2, 3, 7, 12, 15, 19]` |

---

## 4. Simple Big-O Analysis & Sorting Comparison

| Algorithm | Best Time | Average Time | Worst Time | Auxiliary Space | Stable? |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Heap Sort** | $O(n \log n)$* | $O(n \log n)$ | **$O(n \log n)$** | **$O(1)$** | **No** |
| Merge Sort | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Yes |
| Quick Sort | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | No |
| Top-$K$ via Min-Heap | $O(n)$ | $O(n \log K)$ | $O(n \log K)$ | **$O(K)$** | — |

*\*If all $n$ keys are identical, Heap Sort finishes in $O(n)$ because every `siftDown` stops immediately.*

**Plain-English Intuition**:
- **Why is Heap Sort NOT stable?** Swapping the root `A[0]` across the entire array to `A[end]` leaps over equal elements, scrambling their original relative order (e.g., `[5a, 5b, 1]` can swap `5a` past `5b`).
- **Why is Quick Sort often faster in practice than Heap Sort despite identical average Big-O?** Quick Sort scans contiguous memory linearly (super CPU cache-friendly), whereas `siftDown` jumps across indices `i → 2i+1 → 4i+3`, causing more CPU cache misses on large arrays. That is why **Introsort** (C++ `std::sort`) runs Quick Sort by default and switches to Heap Sort only if recursion depth gets too deep!

---

### Additional Worked Samples

#### Sample A — Top-$K$ Streaming Trace (`K = 3` Largest From `[4, 15, 2, 9, 21, 7, 18]`)
| Incoming `x` | Action on Size-3 Min-Heap | Min-Heap After (`peek = smallest of top 3`) |
| :---: | :--- | :--- |
| `4, 15, 2` | Size `< 3` → push all 3 | `[2, 15, 4]` (`peek = 2`) |
| `9` | `9 > 2` → replace root `2` with `9`, `siftDown` | `[4, 15, 9]` (`peek = 4`) |
| `21` | `21 > 4` → replace `4` with `21`, `siftDown` | `[9, 15, 21]` (`peek = 9`) |
| `7` | `7 <= 9` → **discard in $O(1)$!** | `[9, 15, 21]` |
| `18` | `18 > 9` → replace `9` with `18`, `siftDown` | **`[15, 18, 21]`** (Exact Top 3!) |

#### Sample B — Merging $k = 3$ Sorted Server Log Files
Logs by timestamp: `S1 = [1, 7, 12]`, `S2 = [3, 5, 15]`, `S3 = [2, 9]`:
1. Initialize Min-PQ with first element of each stream: `[(1, S1), (2, S3), (3, S2)]`.
2. Pop `(1, S1)` → emit `1`, push `(7, S1)`. PQ: `[(2, S3), (3, S2), (7, S1)]`.
3. Pop `(2, S3)` → emit `2`, push `(9, S3)`. PQ: `[(3, S2), (7, S1), (9, S3)]`.
4. Continue popping/pushing → merged output `[1, 2, 3, 5, 7, 9, 12, 15]` in **$O(N \log 3)$** using only **3 slots** in RAM!

#### Sample C — Running Median Stream Using Two Balanced Heaps (`[5, 15, 1, 3, 8]`)
Keep `lower` (Max-Heap) and `upper` (Min-Heap) balanced (`0 ≤ |lower| - |upper| ≤ 1`):
- After `5`: `lower=[5]`, `upper=[]` → median = **`5`**
- After `15`: `lower=[5]`, `upper=[15]` → median = **`(5+15)/2 = 10`**
- After `1`: `lower=[5, 1]`, `upper=[15]` → median = **`5`**
- After `3`: `lower=[3, 1]`, `upper=[5, 15]` → median = **`(3+5)/2 = 4`**
- After `8`: `lower=[5, 3, 1]`, `upper=[8, 15]` → median = **`5`**!

---

## 5. Common Pitfalls

1. **Building a Min-Heap When Sorting Ascending In-Place**: If you build a Min-Heap and swap the root to the back, you sort **descending**! Use a **Max-Heap** for ascending in-place Heap Sort.
2. **Passing `n` Instead of `end` to `siftDown` in Phase 2**: Forgetting to pass the shrinking heap size `end` causes `siftDown` to reach into the already-sorted suffix and destroy your sorted elements!
3. **Using a Max-Heap Instead of a Min-Heap for Top-$K$ Largest**: Putting all $n$ items in a Max-Heap requires $O(n)$ space. Keeping a **Min-Heap of size $K$** lets you instantly evict the *smallest of the top $K$* in $O(\log K)$ using only $O(K)$ memory!
4. **Mutating an Object's Priority Key While It Sits Inside a Heap**: Changing `task.priority` directly violates the heap invariant silently without re-sifting. Either implement an indexed heap with `decreaseKey(id)` or use **lazy deletion** (push a fresh entry and ignore stale entries when popped—crucial for Dijkstra in Session 15!).

---

## 6. Questions & Answers

**Q1. You receive a live stream of 50 million product sales and must report the Top 100 highest-value sales using minimal RAM. Which heap do you use, what is its size, and what is the time/space complexity?**
<details><summary>Show Answer</summary>

Use a **Min-Heap of fixed capacity $K = 100$**:
- For each sale, if `heap.size < 100`, push it; otherwise, if `sale > heap.peek()`, pop the minimum and push `sale`.
- **Time**: $O(n \log K) = O(50\text{M} \cdot \log_2 100) \approx O(n)$ (very fast!).
- **Space**: **$O(K) = O(100)$**—less than 1 KB of RAM!

</details>

**Q2. Why is Heap Sort unstable? Give a tiny 3-element counterexample.**
<details><summary>Show Answer</summary>

Start with `[(5, first), (5, second), (1, third)]` (already a Max-Heap!).
1. Pass 1 swaps `A[0]` (`(5, first)`) with `A[2]` (`(1, third)`): `[(1, third), (5, second) | (5, first)]`, then sifts down → `[(5, second), (1, third) | (5, first)]`.
2. Pass 2 swaps `A[0]` (`(5, second)`) with `A[1]` (`(1, third)`): `[(1, third) | (5, second), (5, first)]`.
Final order: `[(1, third), (5, second), (5, first)]` — `second` now precedes `first`!

</details>

**Q3. Explain how to merge $k$ sorted arrays containing $N$ total elements in $O(N \log k)$ time using a Min-Priority Queue.**
<details><summary>Show Answer</summary>

1. Push the first element of each of the $k$ arrays into a Min-Heap as tuples `(value, arrayIdx, elemIdx)` → heap size is at most $k$.
2. Repeat $N$ times: `pop()` the smallest tuple, append `value` to output, and if `elemIdx + 1` exists in `arrayIdx`, `push()` the next element from that same array.
Each of the $N$ elements is pushed and popped once in a heap of size $\le k$, taking **$O(N \log k)$ time** and **$O(k)$ auxiliary space**.

</details>

**Q4. In C++'s `std::sort` (Introsort), why combine Quick Sort + Heap Sort?**
<details><summary>Show Answer</summary>

Quick Sort gives superior cache locality and speed in 99.9% of inputs, while Heap Sort serves as an $O(n \log n)$ worst-case safety net with $O(1)$ extra space whenever Quick Sort's recursion depth exceeds $2 \log_2 n$. You get the speed of Quick Sort with the worst-case guarantee of Heap Sort!

</details>

**Q5. How can you find the running median of an incoming stream of numbers in $O(\log n)$ per insertion?**
<details><summary>Show Answer</summary>

Maintain **two balanced heaps**:
- A **Max-Heap `lower`** holding the smaller half of the numbers.
- A **Min-Heap `upper`** holding the larger half of the numbers.
Keep their sizes within 1 (`0 <= lower.size - upper.size <= 1`). Inserting a new number pushes into the appropriate heap and rebalances at most 1 element across ($O(\log n)$). The median is always `lower.peek()` (odd count) or `(lower.peek() + upper.peek()) / 2` (even count) in **$O(1)$**!

</details>
