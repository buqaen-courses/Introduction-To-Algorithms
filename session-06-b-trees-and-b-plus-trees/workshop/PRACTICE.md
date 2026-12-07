# Workshop 06: B-Trees & B+ Trees Practice

Reinforce disk-block math, leaf vs. internal splitting, and range-scan analysis from [Session 06 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 6.1 — Trace a Root Split in a B+ Tree (Order $m = 3$, Max 2 Keys/Node)
Insert the keys **`[5, 15, 25, 35, 45]`** into an empty B+ Tree of order $m = 3$ (max 2 keys per node, max 3 children). Show every leaf split (**copy up**) and internal split (**push up**).

<details><summary>Show Solution</summary>

1. Insert `5, 15`: Leaf `[5, 15]`.
2. Insert `25`: `[5, 15, 25]` overflows → split `[5]` & `[15, 25]`, **copy up `15`**:
   - Root `[15]` → `[5] ↔ [15, 25]`.
3. Insert `35`: `[15, 25, 35]` overflows → split `[15]` & `[25, 35]`, **copy up `25`**:
   - Root `[15, 25]` → `[5] ↔ [15] ↔ [25, 35]`.
4. Insert `45`: `[25, 35, 45]` overflows → split `[25]` & `[35, 45]`, **copy up `35`** into Root `[15, 25]`!
   - Root becomes `[15, 25, 35]` (3 keys > max 2 → **Internal Root Overflow!**).
   - Split internal node into `[15]` and `[35]` and **PUSH UP `25`** (removing `25` from internal children, though `25` still lives in its leaf!):
   - **Final Height-2 Tree**:
     - Root: `[25]`
     - Level 1: `[15]` (children `[5]`, `[15]`) and `[35]` (children `[25]`, `[35, 45]`)
     - Linked Leaves: `[5] ↔ [15] ↔ [25] ↔ [35, 45]`.

</details>

### Exercise 6.2 — Disk Page Capacity Calculation
A database uses **16 KB (16,384-byte)** pages. Keys are 8-byte integers, child page pointers are 8 bytes, and each full customer row is **248 bytes** (so key + row = 256 bytes).
1. How many child pointers ($m$) fit in one **B+ Tree internal node**?
2. How many records fit in one **B+ Tree leaf node**?
3. How many records can a **3-level** (root → internal → leaf) B+ Tree hold at 100% fill?

<details><summary>Show Solution</summary>

1. **Internal node fan-out**: $8(m - 1) + 8m \le 16{,}384 \implies 16m \le 16{,}392 \implies m = \mathbf{1{,}024}$ children!
2. **Records per leaf**: $\lfloor 16{,}384 / 256 \rfloor = \mathbf{64}$ records per leaf page.
3. **3-level capacity**: $1{,}024 \text{ (internal pages)} \times 1{,}024 \text{ (leaf pages per internal)} \times 64 \text{ (rows/leaf)} = \mathbf{67{,}108{,}864}$ rows (~67 million rows in just 3 disk hops!).

</details>

---

## Part B: Coding Exercises

### Exercise 6.3 — In-Page Binary Search Helper
Write `findChildIndex(keys: number[], target: number): number` for a B+ Tree internal node: given sorted routing keys `keys`, return the index `i` of the child pointer to follow (`target < keys[0] → 0`, `keys[i-1] <= target < keys[i] → i`, `target >= keys[last] → keys.length`).

<details><summary>Show Solution</summary>

```ts
function findChildIndex(keys: number[], target: number): number {
  let lo = 0;
  let hi = keys.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (target < keys[mid]) {
      hi = mid;
    } else {
      lo = mid + 1; // Upper bound: keys[mid] <= target routes to right child!
    }
  }
  return lo;
}
```
Notice why `target == keys[mid]` goes **right** (`lo = mid + 1`): in our B+ Tree copy-up convention, the copied separator key lives at the start of the **right** child subtree!

</details>

### Exercise 6.4 — B+ Tree Range Scan
Given a `BPlusTree` with `findLeaf(key)` returning a leaf node `{ keys: number[], values: T[], next: LeafNode | null }`, implement `rangeQuery(low, high): T[]`.

<details><summary>Show Solution</summary>

```ts
interface LeafNode<T> {
  keys: number[];
  values: T[];
  next: LeafNode<T> | null;
}

function rangeQuery<T>(
  findLeaf: (k: number) => LeafNode<T> | null,
  low: number,
  high: number
): T[] {
  const results: T[] = [];
  let leaf = findLeaf(low);

  while (leaf) {
    for (let i = 0; i < leaf.keys.length; i++) {
      const k = leaf.keys[i];
      if (k > high) return results;
      if (k >= low) results.push(leaf.values[i]);
    }
    leaf = leaf.next;
  }
  return results;
}
```
Only one root-to-leaf descent ($O(\log_m n)$), then pure sequential leaf hops!

</details>
