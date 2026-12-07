# Session 04: AVL Trees (Self-Balancing BSTs)

> **Part II — Balanced & Disk-Optimized Search Trees** · Estimated study time: 60 minutes

## 1. Intuition First: Catching Skew Before It Happens

In Session 03 we saw how inserting sorted keys turns a plain BST into a flat $O(n)$ linked list. How do we prevent a tree from *ever* becoming lopsided?

In 1962, Georgy **A**delson-**V**elsky and Evgenii **L**andis invented the first self-balancing BST—the **AVL Tree**—using one strict local rule:

> **The AVL Balance Invariant**: For **every** node $x$ in the tree, the height of its left subtree and the height of its right subtree may differ by **at most 1**.

We measure this with a node's **Balance Factor (BF)**:
$$\text{BF}(x) = \text{height}(x.\text{left}) - \text{height}(x.\text{right}) \in \{-1, 0, +1\}$$

- `BF = 0`: Perfectly level.
- `BF = +1`: Left subtree is 1 level taller (still legal!).
- `BF = -1`: Right subtree is 1 level taller (still legal!).
- **`BF = +2` or `-2`**: **IMBALANCE!** Immediately fix it locally in **$O(1)$ pointer rewirings** called **rotations**, without breaking the BST ordering!

### Why Does `|BF| ≤ 1` Guarantee $O(\log n)$ Height? (Fibonacci Intuition)
Suppose you want to build the *skinniest* legal AVL tree of height $h$ (using the fewest possible nodes $N(h)$). To stay legal, one child must have height $h - 1$ and the other must have at least height $h - 2$:
$$N(h) = 1 + N(h - 1) + N(h - 2)$$
That recurrence is the **Fibonacci sequence**! Since Fibonacci numbers grow exponentially ($\approx \phi^h$ where $\phi \approx 1.618$), inverting the inequality shows that any AVL tree with $n$ nodes has height at most:
$$h < 1.44 \log_2(n + 2)$$
Even for **1 billion nodes**, an AVL tree is guaranteed to be **at most 43 levels tall**!

---

## 2. Visual-First: The Four Rotation Cases (LL, RR, LR, RL)

When an insertion pushes an ancestor $z$ to `BF = +2` or `-2`, look at the **two steps** from $z$ toward the newly inserted heavy branch:
- **Outer / Straight Line (`LL` or `RR`)** → Fixed by a **Single Rotation** (Right rotation for LL, Left rotation for RR).
- **Inner / Dog-Leg (`LR` or `RL`)** → Fixed by a **Double Rotation** (first straighten the kink on the child, then rotate $z$).

### Inline SVG 1: Single Right Rotation (LL Imbalance) & Single Left Rotation (RR Imbalance)

<svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AVL Tree LL Single Right Rotation before and after diagram">
  <rect x="0" y="0" width="760" height="300" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Case 1 (LL Imbalance → Single Right Rotation at z = 30)</text>
  <text x="175" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">Before: z has BF = +2 (Left-Left heavy)</text>
  <line x1="215" y1="86" x2="145" y2="148" stroke="#DC2626" stroke-width="2.4"/>
  <line x1="215" y1="86" x2="275" y2="148" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3"/>
  <line x1="145" y1="148" x2="85" y2="215" stroke="#DC2626" stroke-width="2.4"/>
  <line x1="145" y1="148" x2="195" y2="215" stroke="#D97706" stroke-width="2.2"/>
  <circle cx="215" cy="86" r="21" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.2"/>
  <text x="215" y="91" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#991B1B">30</text>
  <text x="252" y="79" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#DC2626">BF=+2</text>
  <circle cx="145" cy="148" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2.2"/>
  <text x="145" y="153" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">20</text>
  <text x="90" y="142" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0369A1">BF=+1</text>
  <circle cx="85" cy="215" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="85" y="220" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">10</text>
  <polygon points="195,200 175,238 215,238" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
  <text x="195" y="230" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#92400E">T2</text>
  <polygon points="275,134 256,170 294,170" fill="#F1F5F9" stroke="#64748B" stroke-width="1.5"/>
  <text x="275" y="162" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">T3</text>
  <text x="380" y="146" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0284C7">RotateRight(30)</text>
  <text x="380" y="166" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">20 rises; T2 moves</text>
  <text x="380" y="182" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">to 30.left</text>
  <text x="580" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#047857">After: Balanced (All BF = 0, Inorder: 10, 20, T2, 30, T3)</text>
  <line x1="580" y1="92" x2="505" y2="162" stroke="#059669" stroke-width="2.2"/>
  <line x1="580" y1="92" x2="655" y2="162" stroke="#059669" stroke-width="2.2"/>
  <line x1="655" y1="162" x2="610" y2="228" stroke="#D97706" stroke-width="2.2"/>
  <line x1="655" y1="162" x2="700" y2="228" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3"/>
  <circle cx="580" cy="92" r="21" fill="#EFF6FF" stroke="#0284C7" stroke-width="2.2"/>
  <text x="580" y="97" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">20</text>
  <text x="612" y="86" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#059669">BF=0</text>
  <circle cx="505" cy="162" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="505" y="167" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">10</text>
  <circle cx="655" cy="162" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="655" y="167" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">30</text>
  <text x="687" y="156" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#059669">BF=0</text>
  <polygon points="610,213 590,250 630,250" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
  <text x="610" y="242" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#92400E">T2</text>
  <polygon points="700,213 680,250 720,250" fill="#F1F5F9" stroke="#64748B" stroke-width="1.5"/>
  <text x="700" y="242" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">T3</text>
  <text x="24" y="284" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Key insight: Notice subtree T2 satisfies 20 &lt; T2 &lt; 30, so detaching T2 from 20.right and hanging it on 30.left preserves BST order!</text>
</svg>

### Inline SVG 2: Double Rotation (LR Imbalance → RotateLeft(child), then RotateRight(z))

<svg viewBox="0 0 760 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AVL Tree LR Double Rotation step-by-step diagram">
  <rect x="0" y="0" width="760" height="280" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Case 3 (LR Dog-Leg Imbalance: Insert 30, 10, 20 → Left-Rotate 10, then Right-Rotate 30)</text>
  <text x="120" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">1. LR Kink (BF(30)=+2)</text>
  <line x1="145" y1="84" x2="85" y2="148" stroke="#DC2626" stroke-width="2.2"/>
  <line x1="85" y1="148" x2="145" y2="212" stroke="#D97706" stroke-width="2.4"/>
  <circle cx="145" cy="84" r="20" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
  <text x="145" y="89" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#991B1B">30</text>
  <circle cx="85" cy="148" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="85" y="153" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">10</text>
  <circle cx="145" cy="212" r="20" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
  <text x="145" y="217" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#92400E">20</text>
  <text x="248" y="148" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0284C7">RotateLeft(10)</text>
  <text x="248" y="164" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">────────►</text>
  <text x="380" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#D97706">2. Straightened to LL</text>
  <line x1="420" y1="84" x2="365" y2="148" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="365" y1="148" x2="315" y2="212" stroke="#0284C7" stroke-width="2.2"/>
  <circle cx="420" cy="84" r="20" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
  <text x="420" y="89" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#991B1B">30</text>
  <circle cx="365" cy="148" r="20" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
  <text x="365" y="153" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#92400E">20</text>
  <circle cx="315" cy="212" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="315" y="217" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">10</text>
  <text x="505" y="148" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#059669">RotateRight(30)</text>
  <text x="505" y="164" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">────────►</text>
  <text x="645" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#047857">3. Balanced (20 is Root)</text>
  <line x1="645" y1="108" x2="590" y2="180" stroke="#059669" stroke-width="2.2"/>
  <line x1="645" y1="108" x2="700" y2="180" stroke="#059669" stroke-width="2.2"/>
  <circle cx="645" cy="108" r="21" fill="#D1FAE5" stroke="#059669" stroke-width="2.2"/>
  <text x="645" y="113" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">20</text>
  <circle cx="590" cy="180" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="590" y="185" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">10</text>
  <circle cx="700" cy="180" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="700" y="185" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">30</text>
  <text x="24" y="260" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Notice: The middle value (20) ALWAYS ends up on top, with smaller (10) on the left and larger (30) on the right!</text>
</svg>

### Mermaid Decision Flow: Diagnosing All 4 Imbalance Cases

```mermaid
flowchart TD
    Check["After Insert/Delete: Update height & compute BF(z)"] --> Left{"BF(z) == +2<br/>(Left Heavy)?"}
    Left -- Yes --> LChild{"BF(z.left) >= 0?"}
    LChild -- Yes --> LL["LL Case:<br/>RotateRight(z)"]
    LChild -- No --> LR["LR Case:<br/>RotateLeft(z.left), then RotateRight(z)"]
    Left -- No --> Right{"BF(z) == -2<br/>(Right Heavy)?"}
    Right -- Yes --> RChild{"BF(z.right) <= 0?"}
    RChild -- Yes --> RR["RR Case:<br/>RotateLeft(z)"]
    RChild -- No --> RL["RL Case:<br/>RotateRight(z.right), then RotateLeft(z)"]
    Right -- No --> OK["Balanced (No rotation needed)"]
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Table

### Plain-English Steps (`AVL_INSERT`)
1. Insert `k` recursively just like a normal BST.
2. While unwinding back up the recursion path, **recompute** `node.height = 1 + max(h(left), h(right))`.
3. Compute `bf = h(left) - h(right)`.
4. If `bf == +2`: check `BF(node.left)` → apply **LL** (`RotateRight`) or **LR** (`RotateLeft(node.left)` + `RotateRight`).
5. If `bf == -2`: check `BF(node.right)` → apply **RR** (`RotateLeft`) or **RL** (`RotateRight(node.right)` + `RotateLeft`).
6. Return the (possibly new) subtree root.

### Pseudocode
```text
function ROTATE_RIGHT(z):
    y ← z.left
    T2 ← y.right
    y.right ← z
    z.left ← T2
    UPDATE_HEIGHT(z)       // CRITICAL: update child z BEFORE new root y!
    UPDATE_HEIGHT(y)
    return y

function AVL_INSERT(node, k):
    if node == NULL: return new Node(k, height=0)
    if k < node.key:      node.left  ← AVL_INSERT(node.left, k)
    else if k > node.key: node.right ← AVL_INSERT(node.right, k)
    else: return node

    UPDATE_HEIGHT(node)
    bf ← HEIGHT(node.left) - HEIGHT(node.right)

    if bf > 1 and BF(node.left) >= 0:                    // LL
        return ROTATE_RIGHT(node)
    if bf > 1 and BF(node.left) < 0:                     // LR
        node.left ← ROTATE_LEFT(node.left)
        return ROTATE_RIGHT(node)
    if bf < -1 and BF(node.right) <= 0:                  // RR
        return ROTATE_LEFT(node)
    if bf < -1 and BF(node.right) > 0:                   // RL
        node.right ← ROTATE_RIGHT(node.right)
        return ROTATE_LEFT(node)
    return node
```

### Step-by-Step Dry-Run State Table: Inserting `[10, 20, 30, 40, 50, 25]`

| Step | Inserted Key | Unbalanced Node `z` | `BF(z)` & Child BF | Rotation Triggered | Root & Tree Shape After Step |
| :---: | :---: | :---: | :--- | :--- | :--- |
| 1 | `10` | None | `BF(10)=0` | None | Root `10` |
| 2 | `20` | None | `BF(10)=-1` | None | `10 → R:20` |
| 3 | `30` | `10` | `BF(10)=-2, BF(20)=-1` | **RR** (`RotateLeft(10)`) | Root `20` (`L:10, R:30`) |
| 4 | `40` | None | `BF(20)=-1, BF(30)=-1` | None | `20 (L:10, R:30→R:40)` |
| 5 | `50` | `30` | `BF(30)=-2, BF(40)=-1` | **RR** (`RotateLeft(30)`) | `20 (L:10, R:40(L:30, R:50))` |
| 6 | `25` | `20` | `BF(20)=-2, BF(40)=+1` | **RL** (`RotateRight(40)`, `RotateLeft(20)`) | **Root `30`** (`L:20(10,25), R:40(R:50)`) |

Notice Step 6! Inserting `25` makes `40` left-heavy (`BF=+1`) while `20` becomes right-heavy (`BF=-2`), triggering an **RL double rotation** that lifts `30` to the root! Try this exact sequence in the **Algorithm Lab → Tree Sandbox (AVL)**!

---

## 4. Simple Big-O Analysis

| Operation | Best Time | Average Time | Worst Time | Auxiliary Space |
| :--- | :---: | :---: | :---: | :---: |
| `search(k)` | $O(1)$ | $O(\log n)$ | **$O(\log n)$** | $O(1)$ iterative |
| `insert(k)` | $O(\log n)$ | $O(\log n)$ | **$O(\log n)$** | $O(\log n)$ stack |
| `delete(k)` | $O(\log n)$ | $O(\log n)$ | **$O(\log n)$** | $O(\log n)$ stack |
| Single / Double Rotation | $O(1)$ | $O(1)$ | **$O(1)$** | $O(1)$ |
| Rotations per `insert` | $0$ | $O(1)$ | **At most 1 (single or double)** | — |
| Rotations per `delete` | $0$ | $O(1)$ | **$O(\log n)$ (cascades up)** | — |

**Plain-English Intuition**:
- **Why does AVL `insert` need at most ONE rotation (single or double) to rebalance the entire tree?** Before insertion, the unbalanced subtree at `z` had height $H$. The insertion grew it to $H + 1$. Performing one single or double rotation shrinks that subtree *right back down to height $H$*, so every ancestor above `z` sees the exact same height as before—no further rebalancing needed!
- **Why can `delete` trigger multiple rotations?** Deleting a node can shrink a subtree from $H$ to $H - 1$, which after rotating can still leave a shorter subtree than before, potentially cascading imbalances up to the root ($O(\log n)$ rotations).

---

### Additional Worked Samples

#### Sample A — RR Single Left Rotation (Sorted Ascending Stream `[10, 20, 30]`)
- Insert `10`, then `20` (`BF(10) = -1`), then `30`:
- `BF(10) = -2`, `BF(20) = -1` → **RR Case**!
- `RotateLeft(10)` lifts **`20`** to the root (`L:10, R:30`), resetting every BF to `0`. Notice how an AVL tree automatically turns sorted input into a balanced tree!

#### Sample B — RL Double Rotation (`[10, 30, 20]`)
- Insert `10`, then `30` (right of `10`), then `20` (left of `30`).
- `BF(10) = -2` (right-heavy), while `BF(30) = +1` (left-heavy) → **RL Dog-Leg Case**!
- Step 1 (`RotateRight(30)`): straightens `10 → R:20 → R:30`.
- Step 2 (`RotateLeft(10)`): promotes **`20`** to root (`L:10, R:30`). Every BF = `0`!

#### Sample C — Deletion Triggering a Rotation Without Touching the Heavy Side
Take balanced AVL tree: root `50`, `L:30 (L:20)`, `R:70 (L:60, R:80 (R:90))` (`BF(50) = 1 - 2 = -1`).
- Now **`DELETE(20)`**:
  - `30` shrinks from height `1` to `0` (`BF(30) = 0`).
  - `50` jumps to **`BF(50) = 0 - 2 = -2`** while `BF(70) = 0 - 1 = -1` → **RR Case**!
  - `RotateLeft(50)` promotes **`70`** as the new root, attaches `60` as `50.right`, and balances the entire tree!

---

## 5. Common Pitfalls

1. **Updating `y.height` Before `z.height` Inside a Rotation**: After `RotateRight(z)`, `z` is now a *child* of `y`. If you compute `y.height` first, it reads `z`'s stale height! Always update the lowered node (`z`) first, then the promoted node (`y`).
2. **Checking `k < node.left.key` Instead of `BF(node.left)` During Deletion**: Comparing the key works for *insertion*, but fails for *deletion*! Always classify LL/LR/RR/RL using `BF(node.left)` and `BF(node.right)` so the same rebalancing helper works for both insert and delete.
3. **Confusing LR and RL Order**: In **LR**, the heavy child is on the **L**eft and *its* heavy child is on the **R**ight → first **Left-rotate** the child, then **Right-rotate** the grandparent.
4. **Storing Only Balance Factors Without Heights (or Vice Versa)**: Storing integer `height` on each node makes rotation updates clean and bug-free in just 2 lines of code.

---

## 6. Questions & Answers

**Q1. What is the minimum number of nodes in an AVL tree of height $h = 4$?**
<details><summary>Show Answer</summary>

Use the Fibonacci recurrence $N(0) = 1$, $N(1) = 2$, $N(h) = 1 + N(h-1) + N(h-2)$:
- $N(0) = 1$
- $N(1) = 2$
- $N(2) = 1 + 2 + 1 = 4$
- $N(3) = 1 + 4 + 2 = 7$
- $N(4) = 1 + 7 + 4 = \mathbf{12}$ nodes.

</details>

**Q2. Insert `50, 20, 35` into an empty AVL tree. Which rotation triggers, and what is the final root?**
<details><summary>Show Answer</summary>

- Insert `50`, then `20` (left of `50`), then `35` (right of `20`).
- Now `BF(50) = +2` (left-heavy) and `BF(20) = -1` (right-heavy) → **LR Double Rotation**!
- Step 1: `RotateLeft(20)` produces `50 → L:35 → L:20`.
- Step 2: `RotateRight(50)` promotes **`35`** as root, with `20` on the left and `50` on the right.

</details>

**Q3. Does a tree rotation EVER change the Inorder traversal of a BST?**
<details><summary>Show Answer</summary>

**Never!** Every single and double rotation is specifically engineered to preserve the exact Inorder sequence of all keys and subtrees (`T1 < x < T2 < y < T3 < z < T4`), which guarantees the BST invariant remains 100% intact.

</details>

**Q4. Why might you prefer an AVL tree over a Red-Black tree for a read-heavy in-memory dictionary?**
<details><summary>Show Answer</summary>

AVL trees enforce a stricter balance invariant ($h \le 1.44 \log_2 n$) compared to Red-Black trees ($h \le 2 \log_2 n$). Because AVL trees stay slightly shorter and more tightly balanced, pure **lookup / search** workloads perform fewer pointer hops on average.

</details>

**Q5. After deleting a node in an AVL tree, can we stop walking up to the root as soon as we perform one rotation (like in insertion)?**
<details><summary>Show Answer</summary>

**No!** Unlike insertion, a rotation during deletion can reduce the rotated subtree's overall height by 1, which may push its parent's balance factor from $\pm 1$ to $\pm 2$. You must continue checking and rebalancing all the way up to the root (taking at most $O(\log n)$ time).

</details>
