# Session 02: Tree Traversals (DFS & BFS)

> **Part I — Tree Foundations** · Estimated study time: 50 minutes

## 1. Intuition First: How Do You "Walk" a Branching Structure?

With a flat array, visiting every item is trivial: start at `0` and walk to `n - 1`. A tree branches at every internal node, so there is no single obvious order! Depending on *why* you are visiting the tree, computer scientists use two fundamentally different walking strategies:

1. **Depth-First Search (DFS)** — *"Dive deep down one branch before backing up."* Uses the **Call Stack** (recursion or an explicit stack). Depending on *when* you record the current node relative to visiting its Left and Right subtrees, DFS yields three famous orders:
   - **Preorder (`Node → Left → Right`)**: Record the node **before** diving into children. Perfect for **copying/serializing** a tree or printing a folder hierarchy.
   - **Inorder (`Left → Node → Right`)**: Record the node **between** left and right subtrees. On a Binary Search Tree, this outputs keys in **sorted ascending order**!
   - **Postorder (`Left → Right → Node`)**: Record the node **after** both subtrees finish. Essential for **deleting/freeing** nodes (free children before parent) and **evaluating expression trees** (evaluate operands before operator).
2. **Breadth-First Search (BFS / Level-Order)** — *"Sweep layer by layer, top to bottom, left to right."* Uses a **FIFO Queue** (`enqueue` children at the back, `dequeue` from the front). Ideal for finding the **shallowest leaf** or printing a tree by levels.

---

## 2. Visual-First Comparison: Euler Tour & Level Sweeps

A brilliant visual trick for memorizing all three DFS orders is the **Euler Tour** (imagine walking tightly around the outside of the tree starting at the root):
- **Preorder** visits a node the first time you pass its **left** edge (blue dot).
- **Inorder** visits a node as you pass **underneath** it (emerald dot).
- **Postorder** visits a node as you pass its **right** edge on the way back up (amber dot).

### Inline SVG: DFS Visit Points vs. BFS Level-Order Queue Sweep

<svg viewBox="0 0 760 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Binary tree showing Preorder, Inorder, Postorder visit markers and BFS levels">
  <rect x="0" y="0" width="760" height="320" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Working Tree (6 Nodes): DFS Visit Markers &amp; BFS Horizontal Layers</text>
  <rect x="24" y="48" width="420" height="58" rx="8" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/>
  <rect x="24" y="122" width="420" height="58" rx="8" fill="#F0FDF4" stroke="#BBF7D0" stroke-width="1"/>
  <rect x="24" y="196" width="420" height="58" rx="8" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1"/>
  <text x="36" y="70" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#1D4ED8">Level 0</text>
  <text x="36" y="144" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#047857">Level 1</text>
  <text x="36" y="218" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#B45309">Level 2</text>
  <line x1="250" y1="77" x2="170" y2="151" stroke="#475569" stroke-width="2.2"/>
  <line x1="250" y1="77" x2="330" y2="151" stroke="#475569" stroke-width="2.2"/>
  <line x1="170" y1="151" x2="120" y2="225" stroke="#475569" stroke-width="2.2"/>
  <line x1="170" y1="151" x2="220" y2="225" stroke="#475569" stroke-width="2.2"/>
  <line x1="330" y1="151" x2="380" y2="225" stroke="#475569" stroke-width="2.2"/>
  <circle cx="250" cy="77" r="21" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="250" y="82" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">4</text>
  <circle cx="226" cy="77" r="4.5" fill="#0284C7"/>
  <circle cx="250" cy="101" r="4.5" fill="#059669"/>
  <circle cx="274" cy="77" r="4.5" fill="#D97706"/>
  <circle cx="170" cy="151" r="21" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="170" y="156" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">2</text>
  <circle cx="146" cy="151" r="4.5" fill="#0284C7"/>
  <circle cx="170" cy="175" r="4.5" fill="#059669"/>
  <circle cx="194" cy="151" r="4.5" fill="#D97706"/>
  <circle cx="330" cy="151" r="21" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="330" y="156" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">6</text>
  <circle cx="306" cy="151" r="4.5" fill="#0284C7"/>
  <circle cx="330" cy="175" r="4.5" fill="#059669"/>
  <circle cx="354" cy="151" r="4.5" fill="#D97706"/>
  <circle cx="120" cy="225" r="20" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="120" y="230" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">1</text>
  <circle cx="220" cy="225" r="20" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="220" y="230" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">3</text>
  <circle cx="380" cy="225" r="20" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
  <text x="380" y="230" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">7</text>
  <rect x="464" y="48" width="272" height="206" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="482" y="74" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Resulting Traversal Outputs</text>
  <circle cx="486" cy="103" r="5" fill="#0284C7"/>
  <text x="500" y="107" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0369A1">Preorder (N-L-R)</text>
  <text x="500" y="125" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">[4, 2, 1, 3, 6, 7]</text>
  <circle cx="486" cy="151" r="5" fill="#059669"/>
  <text x="500" y="155" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#047857">Inorder (L-N-R)</text>
  <text x="500" y="173" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">[1, 2, 3, 4, 6, 7]</text>
  <circle cx="486" cy="199" r="5" fill="#D97706"/>
  <text x="500" y="203" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B45309">Postorder (L-R-N)</text>
  <text x="500" y="221" font-family="IBM Plex Mono, monospace" font-size="13" fill="#0F172A">[1, 3, 2, 7, 6, 4]</text>
  <text x="482" y="246" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#475569">BFS Level-Order: [4, 2, 6, 1, 3, 7]</text>
  <text x="24" y="294" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Notice: On a Binary Search Tree, Inorder ALWAYS produces keys in strictly ascending order [1, 2, 3, 4, 6, 7].</text>
</svg>

### Mermaid View: Choosing the Right Traversal Strategy

```mermaid
flowchart LR
    Start["Need to Visit Every Tree Node"] --> Q1{"Need level-by-level<br/>or minimum depth?"}
    Q1 -- Yes --> BFS["Level-Order BFS<br/>(FIFO Queue)"]
    Q1 -- No --> Q2{"When should parent be<br/>processed vs. children?"}
    Q2 -- "Before children" --> Pre["Preorder (N-L-R)<br/>Clone / Serialize"]
    Q2 -- "Between children" --> In["Inorder (L-N-R)<br/>Sorted BST Output"]
    Q2 -- "After children" --> Post["Postorder (L-R-N)<br/>Delete / Eval AST"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Traces

### A. Recursive DFS Pseudocode
```text
function PREORDER(node):
    if node == NULL: return
    VISIT(node)
    PREORDER(node.left)
    PREORDER(node.right)

function INORDER(node):
    if node == NULL: return
    INORDER(node.left)
    VISIT(node)
    INORDER(node.right)

function POSTORDER(node):
    if node == NULL: return
    POSTORDER(node.left)
    POSTORDER(node.right)
    VISIT(node)
```

### Dry-Run State Table 1: `INORDER(4)` Call-Stack Trace

| Step | Recursion Call Stack (Top → Bottom) | Action at Active Frame | Output So Far |
| :---: | :--- | :--- | :--- |
| 1 | `in(4)` | Go left → call `in(2)` | `[]` |
| 2 | `in(2), in(4)` | Go left → call `in(1)` | `[]` |
| 3 | `in(1), in(2), in(4)` | Left is `NULL`; **visit `1`**; right is `NULL`; return | `[1]` |
| 4 | `in(2), in(4)` | Left done; **visit `2`**; go right → call `in(3)` | `[1, 2]` |
| 5 | `in(3), in(2), in(4)` | Left is `NULL`; **visit `3`**; right is `NULL`; return | `[1, 2, 3]` |
| 6 | `in(4)` | Left subtree done; **visit `4`**; go right → call `in(6)` | `[1, 2, 3, 4]` |
| 7 | `in(6), in(4)` | Left is `NULL`; **visit `6`**; go right → call `in(7)` | `[1, 2, 3, 4, 6]` |
| 8 | `in(7), in(6), in(4)` | Left is `NULL`; **visit `7`**; right is `NULL`; unwind | **`[1, 2, 3, 4, 6, 7]`** |

---

### B. Iterative Level-Order (BFS) Pseudocode
1. If `root == NULL`, return immediately.
2. Create an empty FIFO queue `Q` and enqueue `root`.
3. While `Q` is not empty:
   - Dequeue the front node `curr`.
   - Visit `curr`.
   - If `curr.left != NULL`, enqueue `curr.left`.
   - If `curr.right != NULL`, enqueue `curr.right`.

```text
function LEVEL_ORDER(root):
    if root == NULL: return
    Q ← empty Queue
    Q.enqueue(root)
    while not Q.isEmpty():
        curr ← Q.dequeue()
        VISIT(curr)
        if curr.left != NULL:  Q.enqueue(curr.left)
        if curr.right != NULL: Q.enqueue(curr.right)
```

### Dry-Run State Table 2: `LEVEL_ORDER(4)` Queue Trace

| Step | Dequeued Node | Children Enqueued | Queue After Step (Front → Back) | Output So Far |
| :---: | :---: | :--- | :--- | :--- |
| Init | — | `4` | `[4]` | `[]` |
| 1 | `4` | `2`, `6` | `[2, 6]` | `[4]` |
| 2 | `2` | `1`, `3` | `[6, 1, 3]` | `[4, 2]` |
| 3 | `6` | `7` (left is `NULL`) | `[1, 3, 7]` | `[4, 2, 6]` |
| 4 | `1` | none | `[3, 7]` | `[4, 2, 6, 1]` |
| 5 | `3` | none | `[7]` | `[4, 2, 6, 1, 3]` |
| 6 | `7` | none | `[]` (Done!) | **`[4, 2, 6, 1, 3, 7]`** |

---

## 4. Simple Big-O Analysis

Let $n$ be the number of nodes, $h$ be the height of the tree, and $w$ be the maximum width (largest number of nodes on any single level).

| Traversal | Best Time | Average Time | Worst Time | Auxiliary Space (Balanced) | Auxiliary Space (Skewed) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Preorder / Inorder / Postorder (DFS) | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ | $O(\log n)$ | $O(n)$ |
| Level-Order (BFS) | $\Theta(n)$ | $\Theta(n)$ | $\Theta(n)$ | $O(n)$ (bottom level $\approx n/2$) | $O(1)$ (width = 1!) |

**Plain-English Intuition**:
- **Why is time always $\Theta(n)$?** Every single node is pushed/popped (or called/returned) exactly once, and every edge is traversed a constant number of times.
- **Notice the exact space flip between DFS and BFS!**
  - On a **perfect balanced tree**, DFS uses tiny stack space ($h \approx \log_2 n$), whereas BFS must hold the entire bottom level in its queue at once ($\lceil n/2 \rceil = \Theta(n)$)!
  - On a **skewed chain**, DFS builds a call stack of depth $n$ ($\Theta(n)$), whereas BFS only ever holds **1 node** in its queue at a time ($O(1)$)!

---

### Additional Worked Samples

#### Sample A — Evaluating an Expression Tree With Postorder
Take the expression tree for `(8 - 3) * (2 + 4)`:
```text
        *
       / \
      -   +
     / \ / \
    8  3 2  4
```
- **Preorder (`N-L-R`)** → Prefix notation: `* - 8 3 + 2 4`
- **Inorder (`L-N-R`)** → Infix notation (with parentheses): `(8 - 3) * (2 + 4)`
- **Postorder (`L-R-N`)** → Postfix (RPN): `8 3 - 2 4 + *` → evaluates bottom-up: `(8 - 3) = 5`, `(2 + 4) = 6`, `5 * 6 = 30`!

#### Sample B — Asymmetric Tree With Missing Children
```text
        10
       /  \
      5    20
       \   /
        8 15
```
| Traversal | Exact Output | Why? |
| :--- | :--- | :--- |
| **Preorder** | `[10, 5, 8, 20, 15]` | Visit root `10`, dive left (`5 → 8`), dive right (`20 → 15`) |
| **Inorder** | `[5, 8, 10, 15, 20]` | Sorted ascending! `5` has no left child so `5` prints before its right child `8` |
| **Postorder** | `[8, 5, 15, 20, 10]` | Children finish before parents (`8` before `5`, `15` before `20`, both before `10`) |
| **Level-Order (BFS)** | `[10, 5, 20, 8, 15]` | Layer 0: `[10]`, Layer 1: `[5, 20]`, Layer 2: `[8, 15]` |

#### Sample C — "Right-Side View" of a Tree Using Level-Order BFS
Suppose you stand to the right of the Sample B tree and list the **last node visible on each level**:
- Level 0 (`[10]`) → last is **`10`**
- Level 1 (`[5, 20]`) → last is **`20`**
- Level 2 (`[8, 15]`) → last is **`15`**
- Output: `[10, 20, 15]`. By snapshotting `levelSize = Q.size()` at each BFS layer and recording index `levelSize - 1`, this classic interview problem runs in **$O(n)$**!

---

## 5. Common Pitfalls

1. **Using a Stack Instead of a Queue for Level-Order**: Replacing `dequeue()` (front) with `pop()` (back) silently turns BFS into a reverse-preorder DFS!
2. **Using `array.shift()` in Tight Loops**: In JavaScript/Python lists, removing from index `0` is $O(k)$, which degrades BFS from $O(n)$ to $O(n^2)$ on wide trees. Use a true $O(1)$ ring-buffer queue or a head-index pointer (`head++`).
3. **Thinking Preorder Alone Uniquely Identifies a Binary Tree**: Preorder `[1, 2]` could mean `2` is the left child OR the right child of `1`. You need either **(Inorder + Preorder/Postorder)** with unique keys, or explicit `NULL` markers in Preorder.
4. **Forgetting the Null Base Case in Iterative Inorder**: When implementing iterative DFS with an explicit stack, pushing `NULL` children without checking causes crashes or wasted work.

---

## 6. Questions & Answers

**Q1. You have a binary expression tree for `(3 + 5) * (8 - 2)`. Which traversal prints Reverse Polish Notation (Postfix) `3 5 + 8 2 - *`?**
<details><summary>Show Answer</summary>

**Postorder traversal (`Left → Right → Node`)**. Because each operator node is visited *after* both of its child operand subtrees are visited, Postorder emits operands first and their operator immediately afterward: `3 5 + 8 2 - *`.

</details>

**Q2. Reconstruct the unique binary tree whose Inorder traversal is `[D, B, E, A, F, C]` and Preorder traversal is `[A, B, D, E, C, F]`. What is its Postorder traversal?**
<details><summary>Show Answer</summary>

1. First element of Preorder is **`A`** → root is `A`.
2. Split Inorder around `A`: left subtree = `[D, B, E]`, right subtree = `[F, C]`.
3. Next in Preorder for the 3-node left subtree is **`B`** → root of left subtree; splitting `[D, B, E]` gives `D` (left) and `E` (right).
4. Next in Preorder for the 2-node right subtree is **`C`** → root of right subtree; splitting `[F, C]` gives `F` as the **left** child of `C`.
5. **Postorder (`L-R-N`)**: `[D, E, B, F, C, A]`.

</details>

**Q3. You have a balanced binary tree with 1,000,000 nodes. Roughly how many items sit in memory simultaneously at peak during (a) recursive Inorder DFS and (b) Level-Order BFS?**
<details><summary>Show Answer</summary>

- **(a) DFS Call Stack**: Peak depth is $h + 1 \approx \log_2(1{,}000{,}000) \approx \mathbf{20}$ stack frames!
- **(b) BFS Queue**: Peak width is the bottom level $\approx n / 2 \approx \mathbf{500{,}000}$ nodes in the queue!

</details>

**Q4. In what order must you push children onto an explicit stack to simulate iterative Preorder (`Node → Left → Right`)?**
<details><summary>Show Answer</summary>

Push the **right child first**, then the **left child**! Because a stack is LIFO (Last-In, First-Out), pushing `right` before `left` guarantees that `left` sits on top and gets popped and processed before `right`.

</details>

**Q5. How can you modify standard Level-Order BFS so that it returns nodes grouped into separate arrays by level, e.g. `[[4], [2, 6], [1, 3, 7]]`?**
<details><summary>Show Answer</summary>

At the start of each `while` iteration, snapshot `levelSize = Q.size()`. Then run an inner `for` loop exactly `levelSize` times, dequeuing nodes into `currentLevel[]` and enqueueing their children for the *next* level. When the inner loop ends, push `currentLevel` to `result`.

</details>
