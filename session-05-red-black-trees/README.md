# Session 05: Red-Black Trees

> **Part II — Balanced & Disk-Optimized Search Trees** · Estimated study time: 60 minutes

## 1. Intuition First: Relaxing Balance for Faster Writes

AVL trees are remarkably fast to search because their height is tightly bounded ($h \le 1.44 \log_2 n$). The catch? Maintaining that strict `|BF| ≤ 1` rule can require up to $O(\log n)$ pointer rotations during a single deletion. In standard libraries like C++ `std::map`, Java `TreeMap`, and the Linux kernel's Completely Fair Scheduler, insertions and deletions happen constantly—we want **guaranteed $O(1)$ rotations per insert AND per delete** while still keeping height $O(\log n)$.

Enter the **Red-Black Tree**: instead of tracking exact subtree heights, every node stores **one single bit of color (`RED` or `BLACK`)**, governed by **5 Red-Black Invariants**:

1. **Coloring**: Every node is either **Red** or **Black**.
2. **Root Property**: The **root** is always **Black**.
3. **Leaf (NIL) Property**: Every empty `NIL` leaf sentinel is considered **Black**.
4. **No Double-Red Property**: A **Red** node cannot have a **Red** child (equivalently, no two Red nodes can be adjacent on any path).
5. **Equal Black-Height Property**: Every simple path from a given node $x$ down to any descendant `NIL` leaf passes through the **exact same number of Black nodes** (called the **black-height**, $\text{bh}(x)$).

### Why Do These 5 Rules Guarantee $h \le 2 \log_2(n + 1)$?
Think about the shortest vs. longest possible root-to-leaf paths in a valid Red-Black tree with black-height $B$:
- **Shortest possible path**: All Black nodes → length = **$B$**.
- **Longest possible path**: Alternating `Black → Red → Black → Red` (Rule 4 forbids two Reds in a row!) → length $\le \mathbf{2B}$.

Therefore, **no root-to-leaf path is ever more than twice as long as any other path!** Since every path contains at least $B$ Black nodes, the tree contains at least $2^B - 1$ nodes, which means $B \le \log_2(n + 1)$ and total height is strictly bounded by:
$$h \le 2B \le 2 \log_2(n + 1) = O(\log n)$$

---

## 2. Visual-First: Insertion Fixup — Recoloring vs. Rotation

When inserting a new key $z$, we always color $z$ **RED** first! Why? Coloring $z$ Red **never breaks Rule 5 (equal black-height)**—the only possible violation is **Rule 4 (a Red parent $p$ with a Red child $z$)**.

To fix a Red-Red violation, peek at the color of $z$'s **Uncle** $u$ (the sibling of parent $p$):
- **Case 1 — Uncle $u$ is RED**: **No rotation needed!** Simply flip colors: push Blackness down from Grandparent $g$ (`g → RED`, `p → BLACK`, `u → BLACK`), then continue checking upward at $g$.
- **Case 2/3 — Uncle $u$ is BLACK (or NIL)**: Perform an AVL-style **triangle/line rotation** (1 single or 1 double rotation) around $g$ and recolor the new local root **BLACK** and old grandparent **RED**. Done in **$O(1)$**!

### Inline SVG: Red-Black Insertion Fixup (Case 1 Recolor vs. Case 3 Rotate + Recolor)

<svg viewBox="0 0 760 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Red-Black Tree insertion fixup comparing Red Uncle recoloring and Black Uncle rotation">
  <rect x="0" y="0" width="760" height="320" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Case A: Red Uncle → Pure Recoloring (Zero Rotations)</text>
  <line x1="125" y1="68" x2="75" y2="122" stroke="#64748B" stroke-width="2"/>
  <line x1="125" y1="68" x2="175" y2="122" stroke="#64748B" stroke-width="2"/>
  <line x1="75" y1="122" x2="45" y2="176" stroke="#DC2626" stroke-width="2.4"/>
  <circle cx="125" cy="68" r="19" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
  <text x="125" y="73" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">20</text>
  <text x="150" y="62" font-family="IBM Plex Mono, monospace" font-size="10" fill="#475569">g</text>
  <circle cx="75" cy="122" r="19" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="75" y="127" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">10</text>
  <text x="48" y="116" font-family="IBM Plex Mono, monospace" font-size="10" fill="#991B1B">p</text>
  <circle cx="175" cy="122" r="19" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="175" y="127" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">30</text>
  <text x="200" y="116" font-family="IBM Plex Mono, monospace" font-size="10" fill="#991B1B">u (RED)</text>
  <circle cx="45" cy="176" r="18" fill="#DC2626" stroke="#F59E0B" stroke-width="2.8"/>
  <text x="45" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">5</text>
  <text x="70" y="181" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#B45309">z (Red-Red!)</text>
  <text x="260" y="118" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="#0284C7">Recolor</text>
  <text x="260" y="134" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">─────►</text>
  <line x1="355" y1="68" x2="310" y2="122" stroke="#64748B" stroke-width="2"/>
  <line x1="355" y1="68" x2="400" y2="122" stroke="#64748B" stroke-width="2"/>
  <line x1="310" y1="122" x2="282" y2="176" stroke="#64748B" stroke-width="2"/>
  <circle cx="355" cy="68" r="19" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="355" y="73" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">20</text>
  <circle cx="310" cy="122" r="19" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
  <text x="310" y="127" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">10</text>
  <circle cx="400" cy="122" r="19" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
  <text x="400" y="127" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">30</text>
  <circle cx="282" cy="176" r="18" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="282" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">5</text>
  <text x="24" y="218" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">(If 20 is the tree root, recolor 20 back to BLACK — black-height increases by 1!)</text>
  <line x1="440" y1="18" x2="440" y2="236" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="460" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Case B: Black/NIL Uncle → Rotate + Recolor</text>
  <line x1="540" y1="68" x2="495" y2="122" stroke="#64748B" stroke-width="2"/>
  <line x1="495" y1="122" x2="465" y2="176" stroke="#DC2626" stroke-width="2.4"/>
  <circle cx="540" cy="68" r="18" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
  <text x="540" y="73" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">30</text>
  <circle cx="495" cy="122" r="18" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="495" y="127" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">20</text>
  <circle cx="465" cy="176" r="18" fill="#DC2626" stroke="#F59E0B" stroke-width="2.6"/>
  <text x="465" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">10</text>
  <text x="580" y="118" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#059669">RotR(30)</text>
  <text x="580" y="134" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">────►</text>
  <line x1="680" y1="86" x2="638" y2="146" stroke="#64748B" stroke-width="2"/>
  <line x1="680" y1="86" x2="722" y2="146" stroke="#64748B" stroke-width="2"/>
  <circle cx="680" cy="86" r="19" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
  <text x="680" y="91" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">20</text>
  <circle cx="638" cy="146" r="18" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="638" y="151" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">10</text>
  <circle cx="722" cy="146" r="18" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
  <text x="722" y="151" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">30</text>
  <text x="460" y="218" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#047857">20 becomes BLACK root, 30 becomes RED → Done immediately!</text>
  <rect x="24" y="246" width="712" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
  <text x="40" y="269" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#0F172A">AVL vs. Red-Black Engineering Rule of Thumb:</text>
  <text x="40" y="289" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#475569">Use AVL for lookup-heavy workloads (shorter height: 1.44 log₂ n). Use Red-Black for insert/delete-heavy workloads (at most 2–3 rotations per op!).</text>
</svg>

### Mermaid Decision Tree: Red-Black Insert Fixup Loop

```mermaid
flowchart TD
    Start["Insert z as RED node"] --> Check{"Is z.parent RED?"}
    Check -- No --> RootBlack["Set root.color = BLACK (Done!)"]
    Check -- Yes --> Uncle{"What color is<br/>z's Uncle u?"}
    Uncle -- "RED" --> Case1["Case 1 (Recolor):<br/>p = BLACK, u = BLACK, g = RED<br/>Move z ← g and loop"]
    Case1 --> Check
    Uncle -- "BLACK / NIL" --> Shape{"Is z an inner child<br/>(LR or RL kink)?"}
    Shape -- Yes --> Case2["Case 2 (Straighten):<br/>Rotate on p to turn into LL or RR"]
    Case2 --> Case3["Case 3 (Finish):<br/>Rotate on g; swap colors of p and g"]
    Shape -- No --> Case3
    Case3 --> RootBlack
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Trace

### Pseudocode (`RB_INSERT_FIXUP`)
```text
function RB_INSERT_FIXUP(T, z):
    while z.parent != NULL and z.parent.color == RED:
        g ← z.parent.parent
        if z.parent == g.left:
            u ← g.right                         // Uncle
            if u != NULL and u.color == RED:    // Case 1: Red Uncle
                z.parent.color ← BLACK
                u.color ← BLACK
                g.color ← RED
                z ← g                           // Bubble up
            else:                               // Uncle is BLACK
                if z == z.parent.right:         // Case 2: LR triangle
                    z ← z.parent
                    ROTATE_LEFT(T, z)
                z.parent.color ← BLACK          // Case 3: LL line
                g.color ← RED
                ROTATE_RIGHT(T, g)
        else:
            // Exact left/right mirror image!
    T.root.color ← BLACK
```

### Dry-Run State Table: Inserting `[10, 20, 30, 15, 25, 5]` Into an Empty Red-Black Tree

| Step | Insert Key | Violation? | Uncle Color | Fixup Action | Resulting Tree (`(B)` / `(R)`) |
| :---: | :---: | :--- | :---: | :--- | :--- |
| 1 | `10` | Root is Red | — | Recolor root `10 → B` | `10(B)` |
| 2 | `20` | None (`10` is B) | — | None | `10(B) → R:20(R)` |
| 3 | `30` | Red-Red (`20-30`) | `NIL (B)` | **Case 3**: `RotateLeft(10)`, `20→B, 10→R` | `20(B) [L:10(R), R:30(R)]` |
| 4 | `15` | Red-Red (`10-15`) | `30 (R)` | **Case 1**: `10→B, 30→B, 20→R`, then root `20→B` | `20(B) [L:10(B)→R:15(R), R:30(B)]` |
| 5 | `25` | None (`30` is B) | — | None | `20(B) [L:10(B)→R:15(R), R:30(B)→L:25(R)]` |
| 6 | `5` | None (`10` is B) | — | None | `20(B) [L:10(B)(5R,15R), R:30(B)(25R)]` |

Check every path in Step 6: every root-to-NIL path passes through **exactly 2 Black nodes** (`bh(root) = 2`) and has zero adjacent Red nodes!

---

## 4. Simple Big-O Analysis & AVL Comparison

| Metric / Operation | Red-Black Tree | AVL Tree |
| :--- | :---: | :---: |
| `search(k)` (Worst Time) | $O(\log n)$ ($h \le 2 \log_2(n+1)$) | $O(\log n)$ ($h \le 1.44 \log_2 n$) |
| `insert(k)` (Worst Time) | $O(\log n)$ | $O(\log n)$ |
| `delete(k)` (Worst Time) | $O(\log n)$ | $O(\log n)$ |
| **Max Rotations on Insert** | **$\le 2$ ($O(1)$)** | $\le 2$ (1 double = 2 singles) |
| **Max Rotations on Delete** | **$\le 3$ ($O(1)$)** | **$O(\log n)$** |
| Extra Metadata per Node | 1 bit (color) | 2 bits (BF) or integer height |
| Best Workload | Frequent inserts/deletes (`std::map`, `TreeMap`, Linux CFS) | Read-heavy in-memory indexes |

**Plain-English Intuition**:
- **Why does Red-Black delete do at most 3 rotations?** Recoloring can bubble up $O(\log n)$ levels (cheap bit flips!), but the moment a rotation is required to fix a "double-black" deficit, at most 3 local pointer rotations resolve the entire structural imbalance.

---

### Additional Worked Samples

#### Sample A — Case 2 Inner Triangle (`LR`) Followed by Case 3 (`LL`)
Start with `30(B) → L:10(R)` (uncle `30.right = NIL (B)`). Now **insert `20(R)`** as `10.right`:
1. Red-Red violation between `10(R)` and `20(R)` with **Black/NIL uncle**!
2. Because `20` is an *inner* right child of a left child (`LR` kink), **Case 2** runs `RotateLeft(10)` → `30(B) → L:20(R) → L:10(R)`.
3. Now **Case 3** runs `RotateRight(30)` and swaps colors (`20→B`, `30→R`) → **`20(B) [L:10(R), R:30(R)]`**!

#### Sample B — Inserting Sorted Keys `[1, 2, 3, 4, 5, 6]` (Zero Worst-Case Skew)
| Insert | Action Triggered | Tree Summary |
| :---: | :--- | :--- |
| `1, 2` | `1→B`, `2→R` | `1(B) → R:2(R)` |
| `3` | Case 3 `RotateLeft(1)` | `2(B) [1(R), 3(R)]` |
| `4` | Case 1 Recolor (`1,3→B, 2→B`) | `2(B) [1(B), 3(B)→R:4(R)]` |
| `5` | Case 3 `RotateLeft(3)` | `2(B) [1(B), 4(B)(3R, 5R)]` |
| `6` | Case 1 Recolor (`3,5→B, 4→R`) | `2(B) [1(B), 4(R)(3B, 5B→R:6R)]` |

Notice: **6 sorted insertions required ONLY 2 rotations total**, and every root-to-NIL path has exact black-height `2`!

#### Sample C — Valid vs. Invalid Black-Height Quick Check
- `10(B) [L:5(B), R:15(R)(L:12(B), R:20(B))]` → **VALID!** Left path (`10→5→NIL`) has 2 blacks; right paths (`10→15→12→NIL`, `10→15→20→NIL`) ALSO have 2 blacks (`15` is Red so it adds 0 to black-height)!

---

## 5. Common Pitfalls

1. **Coloring Newly Inserted Nodes BLACK**: Always insert new nodes as **RED**! Inserting a Black node immediately breaks the equal black-height invariant (Rule 5) on every path through that leaf, which is far harder to repair than a local Red-Red violation.
2. **Forgetting That `NIL` Leaves Count as Black**: Treating a missing uncle (`NULL`) as "no color" instead of **Black** breaks Case 2/3 detection.
3. **Forgetting to Force `root.color = BLACK` at the End**: Case 1 recoloring can flip the root to Red. Resetting `root.color = BLACK` at the end of fixup safely increments the whole tree's black-height by 1.
4. **Assuming Equal Black-Height Means Equal Height**: A Red-Black tree can have one branch of length 4 (all Black) and another branch of length 8 (alternating Black-Red) while still being 100% valid!

---

## 6. Questions & Answers

**Q1. Can a valid Red-Black tree have ALL Black nodes?**
<details><summary>Show Answer</summary>

**Yes!** Any **perfect binary tree** where every node is colored Black satisfies all 5 invariants: the root is Black, there are no adjacent Red nodes, and every root-to-NIL path has the exact same number of Black nodes (`h + 1`).

</details>

**Q2. What is the maximum possible height of a Red-Black tree whose black-height (excluding the root) is $\text{bh} = 5$?**
<details><summary>Show Answer</summary>

At most **$2 \times \text{bh} = 10$** edges (alternating Black and Red nodes along the longest path without ever placing two Reds consecutively).

</details>

**Q3. Suppose you insert `12` as a Red child of `15(R)` in the Step 6 tree above (`20(B) [L:10(B)(5R,15R), R:30(B)(25R)]`). Which fixup case triggers, and what happens?**
<details><summary>Show Answer</summary>

- `z = 12(R)`, parent `p = 15(R)`, grandparent `g = 10(B)`, uncle `u = 5(R)`.
- Because uncle `5` is **RED**, **Case 1 (Recolor)** triggers: `15 → B`, `5 → B`, `10 → R`!
- Since `10`'s parent is `20(B)` (Black), there is no further Red-Red violation. **Zero rotations needed!**

</details>

**Q4. Why do Java's `TreeMap` and C++'s `std::map` choose Red-Black trees over AVL trees?**
<details><summary>Show Answer</summary>

General-purpose standard-library maps serve mixed workloads with heavy insertions and deletions. Red-Black trees guarantee **$O(1)$ rotations** (at most 2 on insert, at most 3 on delete) and require only 1 bit per node, trading a tiny increase in average lookup depth for significantly lower rebalancing overhead on writes.

</details>

**Q5. If a Red-Black tree has $n = 1{,}000{,}000$ nodes, what is the worst-case number of comparisons needed for `search(k)`?**
<details><summary>Show Answer</summary>

Height is at most $2 \log_2(n + 1) \approx 2 \times 19.93 \approx \mathbf{39}$ edges, so a search inspects at most **40 nodes**—guaranteed, even on adversarial sorted input!

</details>
