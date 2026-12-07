# Session 03: Binary Search Trees (BST)

> **Part I — Tree Foundations** · Estimated study time: 55 minutes

## 1. Intuition First: Binary Search Made Dynamic

Binary search on a sorted array finds any key in $O(\log n)$ time, but inserting a new item in the middle forces you to shift up to $n$ elements—an $O(n)$ bottleneck. Linked lists insert in $O(1)$ once you hold a pointer, yet searching them takes $O(n)$ because you cannot jump to the midpoint.

A **Binary Search Tree (BST)** bridges both worlds by baking binary search directly into the shape of a tree through one simple rule, the **BST Invariant**:

> For **every** node $x$ in the tree:
> - Every key in $x$'s **entire left subtree** is strictly **less than** $x.\text{key}$.
> - Every key in $x$'s **entire right subtree** is strictly **greater than** $x.\text{key}$.

Because that rule applies globally to entire subtrees (not just immediate children!), every comparison at a node instantly eliminates one full half of the remaining tree—just like opening a dictionary to the middle!

---

## 2. Visual-First: The BST Invariant, 2-Child Deletion, and Skew Degradation

### Inline SVG: BST 2-Child Deletion via Inorder Successor

Deleting a leaf (0 children) or a node with 1 child is straightforward pointer rewiring. What if we delete a node with **2 children** (like `50` below)? We cannot simply leave a hole—we replace `50` with its **Inorder Successor** (the smallest key in its right subtree, i.e., go right once, then as far left as possible → `55`), which is guaranteed to have **at most 1 child**!

<svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BST deletion of a 2-child node using its inorder successor">
  <rect x="0" y="0" width="760" height="300" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">BST Delete(50): Case 3 (Node Has Two Children → Replace With Inorder Successor 55)</text>
  <text x="175" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">Before Delete(50)</text>
  <line x1="175" y1="84" x2="100" y2="145" stroke="#64748B" stroke-width="2"/>
  <line x1="175" y1="84" x2="260" y2="145" stroke="#64748B" stroke-width="2"/>
  <line x1="100" y1="145" x2="60" y2="210" stroke="#64748B" stroke-width="2"/>
  <line x1="100" y1="145" x2="138" y2="210" stroke="#64748B" stroke-width="2"/>
  <line x1="260" y1="145" x2="215" y2="210" stroke="#059669" stroke-width="2.4"/>
  <line x1="260" y1="145" x2="305" y2="210" stroke="#64748B" stroke-width="2"/>
  <line x1="215" y1="210" x2="245" y2="264" stroke="#059669" stroke-width="2.2" stroke-dasharray="4 3"/>
  <circle cx="175" cy="84" r="21" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="175" y="89" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#991B1B">50</text>
  <circle cx="100" cy="145" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="100" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">30</text>
  <circle cx="260" cy="145" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="260" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">70</text>
  <circle cx="60" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="60" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">20</text>
  <circle cx="138" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="138" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">40</text>
  <circle cx="215" cy="210" r="20" fill="#D1FAE5" stroke="#059669" stroke-width="2.2"/>
  <text x="215" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">55</text>
  <circle cx="305" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="305" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">80</text>
  <circle cx="245" cy="264" r="18" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
  <text x="245" y="269" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#92400E">60</text>
  <text x="380" y="152" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0284C7">Copy 55 up →</text>
  <text x="380" y="170" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Bypass old 55</text>
  <text x="580" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#047857">After Delete(50) — BST Invariant Preserved</text>
  <line x1="580" y1="84" x2="505" y2="145" stroke="#64748B" stroke-width="2"/>
  <line x1="580" y1="84" x2="665" y2="145" stroke="#64748B" stroke-width="2"/>
  <line x1="505" y1="145" x2="465" y2="210" stroke="#64748B" stroke-width="2"/>
  <line x1="505" y1="145" x2="543" y2="210" stroke="#64748B" stroke-width="2"/>
  <line x1="665" y1="145" x2="620" y2="210" stroke="#D97706" stroke-width="2.2"/>
  <line x1="665" y1="145" x2="710" y2="210" stroke="#64748B" stroke-width="2"/>
  <circle cx="580" cy="84" r="21" fill="#D1FAE5" stroke="#059669" stroke-width="2.2"/>
  <text x="580" y="89" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">55</text>
  <circle cx="505" cy="145" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="505" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">30</text>
  <circle cx="665" cy="145" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>
  <text x="665" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">70</text>
  <circle cx="465" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="465" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">20</text>
  <circle cx="543" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="543" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">40</text>
  <circle cx="620" cy="210" r="19" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
  <text x="620" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">60</text>
  <circle cx="710" cy="210" r="19" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/>
  <text x="710" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">80</text>
  <text x="580" y="274" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">60 automatically moves up to become 70's left child!</text>
</svg>

### Why Unbalanced BSTs Degrade to $O(n)$

Insert the keys `[10, 20, 30, 40, 50]` in sorted order. Every new key is larger than the last, so it attaches strictly to the right. Your "tree" degenerates into a **singly linked list** of height $h = n - 1$!

```mermaid
graph LR
    subgraph Balanced["Insert [30, 20, 40, 10, 50] → h = 2"]
        B30((30)) --> B20((20))
        B30 --> B40((40))
        B20 --> B10((10))
        B40 --> B50((50))
    end
    subgraph Skewed["Insert [10, 20, 30, 40, 50] → h = 4 (Linked List!)"]
        S10((10)) --> S20((20)) --> S30((30)) --> S40((40)) --> S50((50))
    end
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Plain-English Steps
- **Search(`root, k`)**: Start at `root`. If `k == node.key`, found! If `k < node.key`, move left; otherwise move right. If you hit `NULL`, `k` is not in the tree.
- **Insert(`root, k`)**: Follow the exact same search path until you fall off a `NULL` pointer, and attach a new leaf node holding `k` right there.
- **Delete(`root, k`)**: Find the node `x` with key `k`:
  1. **0 children (Leaf)**: Return `NULL` to detach it.
  2. **1 child**: Return that single child to splice `x` out.
  3. **2 children**: Find `succ = MIN(x.right)` (leftmost node in right subtree), copy `succ.key` into `x.key`, and recursively `DELETE(x.right, succ.key)` (which is guaranteed to hit Case 1 or Case 2).

### Pseudocode
```text
function SEARCH(node, k):
    while node != NULL and node.key != k:
        if k < node.key: node ← node.left
        else:            node ← node.right
    return node

function INSERT(node, k):
    if node == NULL: return new Node(k)
    if k < node.key:      node.left  ← INSERT(node.left, k)
    else if k > node.key: node.right ← INSERT(node.right, k)
    return node

function DELETE(node, k):
    if node == NULL: return NULL
    if k < node.key:
        node.left ← DELETE(node.left, k)
    else if k > node.key:
        node.right ← DELETE(node.right, k)
    else:
        if node.left == NULL:  return node.right   // Case 1 & 2
        if node.right == NULL: return node.left    // Case 2
        succ ← MIN_NODE(node.right)                // Case 3
        node.key ← succ.key
        node.right ← DELETE(node.right, succ.key)
    return node
```

### Step-by-Step Dry-Run State Table (`INSERT(52)` followed by `DELETE(50)` on tree `{50, 30, 70, 20, 40, 55, 80, 60}`)

| Step | Operation | Current Node | Comparison / Condition | Pointer Move / Mutation |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `INSERT(52)` | `50` | `52 > 50` | Move right → `70` |
| 2 | `INSERT(52)` | `70` | `52 < 70` | Move left → `55` |
| 3 | `INSERT(52)` | `55` | `52 < 55` | Left is `NULL` → attach leaf `52` as `55.left` |
| 4 | `DELETE(50)` | `50` | `50 == 50` (2 children!) | Call `MIN_NODE(50.right = 70)` |
| 5 | `MIN_NODE` | `70 → 55 → 52` | `52.left == NULL` | Found inorder successor `succ = 52` |
| 6 | Replace | `50` | Copy key | Root's key becomes `52` |
| 7 | `DELETE(70, 52)` | `70 → 55 → 52` | `52` is a leaf (0 children) | Set `55.left = NULL`; done! |

---

## 4. Simple Big-O Analysis

| Operation | Best Time | Average Time (Random Inserts) | Worst Time (Skewed Tree) | Auxiliary Space |
| :--- | :---: | :---: | :---: | :---: |
| `search(k)` | $O(1)$ (root) | $O(\log n)$ | $O(n)$ | $O(1)$ iterative / $O(h)$ recursive |
| `insert(k)` | $O(1)$ | $O(\log n)$ | $O(n)$ | $O(h)$ recursive |
| `delete(k)` | $O(1)$ | $O(\log n)$ | $O(n)$ | $O(h)$ recursive |
| `min()` / `max()` | $O(1)$ | $O(\log n)$ | $O(n)$ | $O(1)$ |
| Inorder Sorted Print | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ | $O(h)$ |

**Plain-English Intuition**:
- Every BST operation walks a **single downward path** from root to leaf—never branching into both subtrees! Therefore every operation takes **$O(h)$** time.
- Under uniformly random insertions, expected height is $h \approx 1.39 \log_2 n$, giving fast $O(\log n)$ operations.
- Under sorted or nearly-sorted input (which happens *constantly* with timestamps and auto-increment IDs!), $h = n - 1$ and performance collapses to $O(n)$. That exact disaster motivates **AVL Trees** in Session 04!

---

### Additional Worked Samples

#### Sample A — Same 5 Keys, Three Completely Different BST Shapes!
The exact same set `{10, 20, 30, 40, 50}` builds dramatically different trees depending solely on **insertion order**:
1. **Insert `[30, 20, 40, 10, 50]`** → Balanced height `h = 2` (max 3 comparisons per search).
2. **Insert `[10, 50, 20, 40, 30]`** → Zigzag degenerate chain `10 → R:50 → L:20 → R:40 → L:30` of height **`h = 4`** (still $O(n)$!).
3. **Insert `[50, 40, 30, 20, 10]`** → Pure left-skewed linked list of height **`h = 4`**.

#### Sample B — All Three Deletion Cases Side by Side
Start with BST `{40, 20, 60, 10, 30, 50, 70, 55}`:
- **Delete `10` (Case 1 — Leaf)**: Simply set `20.left = NULL`.
- **Delete `50` (Case 2 — 1 Right Child `55`)**: Bypass `50` by setting `60.left = 55` directly!
- **Delete `40` (Case 3 — Root With 2 Children)**: Go right (`60`), then all the way left (`55`, since `50` was just deleted). Copy `55` into the root and set `60.left = NULL`! New root = `55`.

#### Sample C — Finding `floor(k)` (Largest Key $\le k$) in $O(h)$
Suppose you query `floor(36)` on `{40, 20, 60, 10, 30, 50, 70}`:
- At `40`: `36 < 40` → too big, move left to `20`.
- At `20`: `36 > 20` → **`20` is a valid candidate** (`best = 20`), move right to `30` to see if we can get closer!
- At `30`: `36 > 30` → **`30` is even closer** (`best = 30`), move right to `NULL` → return **`30`**.

---

## 5. Common Pitfalls

1. **Checking Only Immediate Children When Validating a BST**: A tree with root `10`, left child `5`, and right child of `5` equal to `12` satisfies `5 < 10` and `12 > 5` locally—yet it **violates** the BST invariant because `12` is in `10`'s left subtree! Validation must pass `(minBound, maxBound)` down the recursion.
2. **Forgetting the Successor Can Have a Right Child**: The inorder successor is guaranteed to have `left == NULL`, *not* `right == NULL`! Always splice its right child up (as with `60` in our SVG).
3. **Not Reassigning the Returned Subtree Pointer**: Writing `DELETE(node.left, k)` without `node.left = DELETE(node.left, k)` silently drops the updated pointer when the child itself is deleted.
4. **Assuming BSTs Guarantee $O(\log n)$**: Plain BSTs make **zero balance guarantees**. Always ask whether input keys could arrive sorted before choosing an unbalanced BST.

---

## 6. Questions & Answers

**Q1. Why is the Inorder Successor of a 2-child node guaranteed to have at most ONE child?**
<details><summary>Show Answer</summary>

The inorder successor is found by going **right once**, then **left as far as possible**. You stop only when `succ.left == NULL`. Since its left child is `NULL`, it can have at most one child (its right child)—meaning deleting the successor from its original spot is always an easy Case 1 or Case 2 deletion!

</details>

**Q2. Could we replace a 2-child deleted node with its Inorder Predecessor instead of its Inorder Successor?**
<details><summary>Show Answer</summary>

**Yes!** The Inorder Predecessor is the **maximum** node in the **left** subtree (go left once, then right as far as possible). It is strictly larger than everything else in the left subtree and strictly smaller than everything in the right subtree, and it has `right == NULL`. Alternating between predecessor and successor even helps prevent asymmetric tree drift over many deletions.

</details>

**Q3. Trace `isValidBST` on a tree with root `20`, left child `10`, right child `30`, and right child of `10` equal to `25`. At which node does validation fail, and what bounds catch it?**
<details><summary>Show Answer</summary>

- Root `20`: valid in `(-∞, +∞)`.
- Left child `10`: valid in `(-∞, 20)`.
- Right child of `10` is `25`: its required valid range is `(10, 20)`. Because `25 >= 20`, validation **fails at node `25`**!

</details>

**Q4. If you insert keys `[45, 25, 65, 15, 35, 55, 75]` into an empty BST, what is the height of the resulting tree, and which node is the inorder successor of `35`?**
<details><summary>Show Answer</summary>

- `45` is root; `25, 65` are at depth 1; `15, 35` are children of `25` and `55, 75` are children of `65` (depth 2).
- It is a **perfect binary tree of height `2`**.
- `35` has no right subtree, so its inorder successor is the **lowest ancestor for which `35` sits in the left subtree** → **`45`**.

</details>

**Q5. What is the worst-case time to build a plain BST from $n$ unsorted keys by calling `insert` $n$ times?**
<details><summary>Show Answer</summary>

**$O(n^2)$**. If the keys happen to arrive already sorted (ascending or descending), the $i$-th insertion walks $i - 1$ links down a degenerate chain: $0 + 1 + 2 + \dots + (n - 1) = \frac{n(n-1)}{2} = \Theta(n^2)$.

</details>
