# Session 01: Tree Fundamentals

> **Part I — Tree Foundations** · Estimated study time: 45 minutes

## 1. Intuition First: Why Trees Exist

Linear structures—arrays, linked lists, stacks, and queues—organize data in a single line: every item has at most one "next" neighbor. That works brilliantly for playlists and print queues, yet the real world is overwhelmingly hierarchical:

- A computer's **filesystem** nests folders inside folders.
- An HTML **DOM** places headings, paragraphs, and buttons inside sections and containers.
- A compiler's **Abstract Syntax Tree (AST)** breaks `3 + 4 * 5` into nested operations where multiplication sits below addition.
- A **decision process** branches left or right depending on yes/no answers.

A **rooted tree** is a hierarchical collection of **nodes** connected by **edges** with one special top node called the **root**, subject to a single iron rule: **there is exactly one simple path from the root to any node**. Because of that rule, a tree has **no cycles**, every non-root node has **exactly one parent**, and a tree with $n$ nodes always has exactly **$n - 1$ edges**.

### Core Vocabulary (At a Glance)
- **Root**: The topmost node with no parent.
- **Parent & Child**: If an edge goes downward from $u$ to $v$, then $u$ is the parent of $v$ and $v$ is a child of $u$.
- **Leaf (External Node)**: A node with zero children.
- **Internal Node**: A node with at least one child.
- **Degree of a Node**: Its number of children (in a binary tree, every node has degree $0$, $1$, or $2$).
- **Depth of a Node**: Number of edges on the path from the **root down to that node** (`depth(root) = 0`).
- **Height of a Node**: Number of edges on the longest path from **that node down to a leaf** (`height(leaf) = 0`, `height(empty) = -1`).
- **Subtree**: Any node together with all of its descendants—which is itself a smaller rooted tree!

---

## 2. Visual-First Anatomy of a Rooted Tree

### Inline SVG: Anatomy, Depth vs. Height, and Recursive Subtrees

<svg viewBox="0 0 760 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rooted binary tree showing depth, height, leaves, and recursive subtrees">
  <rect x="0" y="0" width="760" height="330" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="30" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Anatomy of a Rooted Tree (7 nodes, 6 edges, height = 3)</text>
  <rect x="275" y="96" width="235" height="208" rx="12" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="6 4" stroke-width="1.5"/>
  <text x="392" y="294" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#1D4ED8">Right Subtree (Rooted at C, height = 2)</text>
  <line x1="250" y1="74" x2="150" y2="140" stroke="#64748B" stroke-width="2.2"/>
  <line x1="250" y1="74" x2="390" y2="140" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="150" y1="140" x2="95" y2="210" stroke="#64748B" stroke-width="2.2"/>
  <line x1="150" y1="140" x2="205" y2="210" stroke="#64748B" stroke-width="2.2"/>
  <line x1="390" y1="140" x2="335" y2="210" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="390" y1="140" x2="450" y2="210" stroke="#0284C7" stroke-width="2.2"/>
  <line x1="450" y1="210" x2="450" y2="262" stroke="#0284C7" stroke-width="2.2"/>
  <circle cx="250" cy="74" r="22" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="250" y="79" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#FFFFFF">A</text>
  <circle cx="150" cy="140" r="21" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="150" y="145" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">B</text>
  <circle cx="390" cy="140" r="21" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
  <text x="390" y="145" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">C</text>
  <circle cx="95" cy="210" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="95" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">D</text>
  <circle cx="205" cy="210" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="205" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">E</text>
  <circle cx="335" cy="210" r="20" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="335" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">F</text>
  <circle cx="450" cy="210" r="20" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
  <text x="450" y="215" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">G</text>
  <circle cx="450" cy="262" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="450" y="267" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">H</text>
  <text x="545" y="79" font-family="IBM Plex Mono, monospace" font-size="12" fill="#334155">Depth 0  (Root: A, h=3)</text>
  <text x="545" y="145" font-family="IBM Plex Mono, monospace" font-size="12" fill="#334155">Depth 1  (B h=1, C h=2)</text>
  <text x="545" y="215" font-family="IBM Plex Mono, monospace" font-size="12" fill="#334155">Depth 2  (D,E,F leaves; G h=1)</text>
  <text x="545" y="267" font-family="IBM Plex Mono, monospace" font-size="12" fill="#059669">Depth 3  (H leaf, h=0)</text>
  <line x1="530" y1="62" x2="530" y2="275" stroke="#CBD5E1" stroke-width="1.5"/>
  <circle cx="42" cy="306" r="7" fill="#0284C7"/>
  <text x="56" y="310" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#334155">Root</text>
  <circle cx="115" cy="306" r="7" fill="#FFFFFF" stroke="#334155" stroke-width="1.5"/>
  <text x="129" y="310" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#334155">Internal Node</text>
  <circle cx="235" cy="306" r="7" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <text x="249" y="310" font-family="Plus Jakarta Sans, sans-serif" font-size="12" fill="#334155">Leaf Node</text>
</svg>

### Two Ways to Store a Binary Tree in Memory

How do we represent this structure in code? Computer scientists choose between two classic layouts depending on how dense the tree is:

1. **Node-Pointer Representation**: Every node is a small heap-allocated object holding `{ key, left, right }` (and optionally `parent`). Works for any shape—even skewed trees—using $\Theta(n)$ space.
2. **Flat Array Representation**: Store the root at index `0`. For any node at index `i`:
   - `left(i) = 2*i + 1`
   - `right(i) = 2*i + 2`
   - `parent(i) = floor((i - 1) / 2)`
   Zero pointer overhead and super cache-friendly—**ideal for complete binary trees (like Binary Heaps)**, but catastrophic for sparse/skewed trees because missing slots waste up to $2^h$ cells!

### Inline SVG: Node-Pointer Layout vs. Array Layout

<svg viewBox="0 0 760 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of Node-Pointer vs Array representation of a binary tree">
  <rect x="0" y="0" width="760" height="220" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">A. Node-Pointer Struct (Flexible for any tree shape)</text>
  <rect x="24" y="46" width="170" height="46" rx="8" fill="#F8FAFC" stroke="#334155" stroke-width="1.5"/>
  <line x1="76" y1="46" x2="76" y2="92" stroke="#94A3B8" stroke-width="1.2"/>
  <line x1="142" y1="46" x2="142" y2="92" stroke="#94A3B8" stroke-width="1.2"/>
  <text x="50" y="74" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">left*</text>
  <text x="109" y="74" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0284C7">A</text>
  <text x="168" y="74" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">right*</text>
  <rect x="24" y="138" width="130" height="40" rx="8" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/>
  <text x="89" y="163" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#0F172A">null | B | null</text>
  <rect x="184" y="138" width="130" height="40" rx="8" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/>
  <text x="249" y="163" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#0F172A">null | C | null</text>
  <line x1="50" y1="92" x2="80" y2="138" stroke="#0284C7" stroke-width="1.8"/>
  <line x1="168" y1="92" x2="235" y2="138" stroke="#0284C7" stroke-width="1.8"/>
  <line x1="348" y1="20" x2="348" y2="200" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="372" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">B. 0-Indexed Array Layout (Zero pointer overhead)</text>
  <text x="372" y="54" font-family="IBM Plex Mono, monospace" font-size="11" fill="#64748B">Index:    0      1      2      3      4      5      6</text>
  <rect x="372" y="66" width="50" height="42" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/>
  <rect x="422" y="66" width="50" height="42" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/>
  <rect x="472" y="66" width="50" height="42" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/>
  <rect x="522" y="66" width="50" height="42" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="572" y="66" width="50" height="42" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="622" y="66" width="50" height="42" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
  <rect x="672" y="66" width="50" height="42" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.5"/>
  <text x="397" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">A</text>
  <text x="447" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">B</text>
  <text x="497" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0F172A">C</text>
  <text x="547" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">D</text>
  <text x="597" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">E</text>
  <text x="647" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">F</text>
  <text x="697" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#B91C1C">G</text>
  <text x="372" y="138" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">left(i)   = 2*i + 1   (e.g., left(1) = 3 → D)</text>
  <text x="372" y="160" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">right(i)  = 2*i + 2   (e.g., right(1) = 4 → E)</text>
  <text x="372" y="182" font-family="IBM Plex Mono, monospace" font-size="12" fill="#475569">parent(i) = floor((i - 1) / 2)</text>
</svg>

### Mermaid View: Special Families of Binary Trees

```mermaid
graph TD
    T["Binary Trees"] --> F["Full Binary Tree<br/>Every node has 0 or 2 children"]
    T --> C["Complete Binary Tree<br/>All levels full except possibly last,<br/>filled left-to-right"]
    T --> P["Perfect Binary Tree<br/>All internal nodes have 2 children,<br/>all leaves at exact same depth"]
    C --> H["Used in Binary Heaps<br/>(Compact Array Storage)"]
    P --> N["Exact node count: n = 2^(h+1) - 1"]
```

---

## 3. Step-by-Step Recursive Algorithm: Computing Tree Height & Size

Why is recursion the natural language of trees? Because a tree is **recursively defined**: every node's left and right pointers are themselves roots of smaller trees!

### Plain-English Steps (`height(node)`)
1. **Base Case**: If `node` is `null` (an empty tree), return `-1` (so that a single leaf node has height `1 + max(-1, -1) = 0`).
2. **Conquer Left**: Recursively compute `leftH = height(node.left)`.
3. **Conquer Right**: Recursively compute `rightH = height(node.right)`.
4. **Combine**: Return `1 + max(leftH, rightH)`.

### Pseudocode
```text
function HEIGHT(node):
    if node == NULL:
        return -1
    leftH  ← HEIGHT(node.left)
    rightH ← HEIGHT(node.right)
    return 1 + max(leftH, rightH)

function SIZE(node):
    if node == NULL:
        return 0
    return 1 + SIZE(node.left) + SIZE(node.right)
```

### Step-by-Step Dry-Run State Table (`HEIGHT` on the 8-node tree A–H above)

| Step | Call Stack (Top → Bottom) | Active Node | Action | Returned Value |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `H(A)` | `A` | Descend left to `B` | — |
| 2 | `H(B), H(A)` | `B` | Descend left to `D` | — |
| 3 | `H(D), H(B), H(A)` | `D` | Both children `NULL` (`-1, -1`) → `1 + max(-1,-1)` | `0` |
| 4 | `H(E), H(B), H(A)` | `E` | Both children `NULL` → `1 + max(-1,-1)` | `0` |
| 5 | `H(B), H(A)` | `B` | `1 + max(left=0, right=0)` | `1` |
| 6 | `H(C), H(A)` | `C` | Descend left to `F` (leaf → `0`), then right to `G` | — |
| 7 | `H(H), H(G), H(C), H(A)` | `H` | Leaf node → `1 + max(-1,-1)` | `0` |
| 8 | `H(G), H(C), H(A)` | `G` | `1 + max(left=-1, right=0)` | `1` |
| 9 | `H(C), H(A)` | `C` | `1 + max(left=0, right=1)` | `2` |
| 10 | `H(A)` | `A` | `1 + max(left=1, right=2)` | **`3`** |

---

## 4. Simple Big-O Analysis

Let $n$ be the number of nodes and $h$ be the height of the tree. Note that for a balanced binary tree $h = \lfloor \log_2 n \rfloor$, whereas for a completely skewed chain $h = n - 1$.

| Operation / Representation | Best Time | Average Time | Worst Time | Auxiliary Space |
| :--- | :---: | :---: | :---: | :---: |
| `height(root)` / `size(root)` | $O(n)$ | $O(n)$ | $O(n)$ | $O(h)$ call stack |
| Node-Pointer Storage | — | — | — | $\Theta(n)$ |
| Flat Array Storage (Complete Tree) | — | — | — | $\Theta(n)$ |
| Flat Array Storage (Skewed Tree) | — | — | — | $O(2^n)$ (exponential waste!) |
| Array `left(i)` / `right(i)` / `parent(i)` | $O(1)$ | $O(1)$ | $O(1)$ | $O(1)$ |

**Plain-English Intuition**:
- **Why is `height(root)` always $O(n)$?** You must visit every single node at least once to be sure some hidden leaf isn't deeper than the others. Each node does constant $O(1)$ work (`1 + max`), so total work is proportional to $n$.
- **Why is recursion stack space $O(h)$ and not $O(n)$?** At any moment, the call stack only holds the active path from the root down to the current node. In a balanced tree of 1,000,000 nodes, the call stack is at most ~20 frames deep! In a skewed chain, it grows to $n$ frames.

---

### Additional Worked Samples

#### Sample A — Arithmetic Expression Tree (`(3 + 4) * (9 - 2)`)
Compilers parse mathematical formulas into a **Full Binary Tree** where every **internal node** is an operator (`+`, `-`, `*`) and every **leaf** is a number:

<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Arithmetic expression tree for (3 + 4) * (9 - 2)">
  <rect x="0" y="0" width="720" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Expression Tree: (3 + 4) * (9 - 2)</text>
  <line x1="250" y1="68" x2="155" y2="132" stroke="#64748B" stroke-width="2.2"/>
  <line x1="250" y1="68" x2="345" y2="132" stroke="#64748B" stroke-width="2.2"/>
  <line x1="155" y1="132" x2="105" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <line x1="155" y1="132" x2="205" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <line x1="345" y1="132" x2="295" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <line x1="345" y1="132" x2="395" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <circle cx="250" cy="68" r="21" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="250" y="74" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="17" font-weight="700" fill="#FFFFFF">*</text>
  <circle cx="155" cy="132" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="155" y="138" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="700" fill="#0F172A">+</text>
  <circle cx="345" cy="132" r="20" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="345" y="138" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="700" fill="#0F172A">-</text>
  <circle cx="105" cy="198" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="105" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">3</text>
  <circle cx="205" cy="198" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="205" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">4</text>
  <circle cx="295" cy="198" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="295" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">9</text>
  <circle cx="395" cy="198" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="395" y="203" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">2</text>
  <line x1="448" y1="50" x2="448" y2="218" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="466" y="72" font-family="IBM Plex Mono, monospace" font-size="12" fill="#0369A1">Depth 0 · Height 2 · deg=2</text>
  <text x="466" y="136" font-family="IBM Plex Mono, monospace" font-size="12" fill="#334155">Depth 1 · Height 1 · deg=2 each</text>
  <text x="466" y="202" font-family="IBM Plex Mono, monospace" font-size="12" fill="#059669">Depth 2 · Height 0 · Leaves (deg=0)</text>
</svg>

- **Nodes**: `7` (3 internal operators + 4 leaf numbers). **Edges**: `6`.
- Notice: Because every operator has exactly 2 operands and all 4 numbers sit at depth 2, this tree is simultaneously **Full**, **Complete**, AND **Perfect**!

#### Sample B — Unix Directory Hierarchy (General $k$-ary Rooted Tree)
Trees do not have to be binary! A filesystem folder can contain 0, 1, or 50 children:

<svg viewBox="0 0 720 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Unix directory hierarchy modeled as a general rooted k-ary tree">
  <rect x="0" y="0" width="720" height="250" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Unix Directory Tree (General Rooted Tree)</text>
  <line x1="360" y1="74" x2="210" y2="132" stroke="#64748B" stroke-width="2.2"/>
  <line x1="360" y1="74" x2="535" y2="132" stroke="#64748B" stroke-width="2.2"/>
  <line x1="210" y1="132" x2="125" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <line x1="210" y1="132" x2="295" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <line x1="535" y1="132" x2="535" y2="198" stroke="#64748B" stroke-width="2.2"/>
  <rect x="275" y="48" width="170" height="36" rx="8" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="360" y="70" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">/home (d=0, h=2)</text>
  <rect x="135" y="112" width="150" height="36" rx="8" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="210" y="134" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#0F172A">docs (deg=2, h=1)</text>
  <rect x="460" y="112" width="150" height="36" rx="8" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="535" y="134" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#0F172A">src (deg=1, h=1)</text>
  <rect x="52" y="180" width="146" height="36" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="125" y="202" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#065F46">syllabus.pdf</text>
  <rect x="225" y="180" width="140" height="36" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="295" y="202" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#065F46">notes.md</text>
  <rect x="465" y="180" width="140" height="36" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="535" y="202" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#065F46">server.ts</text>
  <text x="360" y="236" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" fill="#475569">Green nodes are leaves (depth 2, height 0, degree 0) · Blue boxes are internal directories</text>
</svg>

- Notice how a node's **degree** is simply its direct child count (`degree(/home) = 2`, `degree(src) = 1`), while **subtree size** counts all descendants (`size(docs) = 3`).

#### Sample C — Why Flat Arrays Fail on a Right-Skewed 4-Node Tree
Consider a 4-node right-skewed chain `10 → R:20 → R:30 → R:40`:
- `10` sits at index `0`.
- `20 = right(0) = 2(0) + 2 = 2`.
- `30 = right(2) = 2(2) + 2 = 6`.
- `40 = right(6) = 2(6) + 2 = 14`!
- Flat array needed: `[10, _, 20, _, _, _, 30, _, _, _, _, _, _, _, 40]` → **15 slots to store 4 integers** (11 empty wasted slots!). With a node-pointer layout, those 4 nodes take just **4 small objects**.

---

## 5. Common Pitfalls

1. **Confusing Height and Depth**: Depth counts edges **down from the root** (`depth(root) = 0`), while height counts edges **up from the deepest leaf** (`height(leaf) = 0`). The root has the smallest depth (`0`) and the largest height!
2. **Returning `0` Instead of `-1` for `height(NULL)`**: If you return `0` for `NULL`, a single leaf node reports height `1` (counting *nodes* rather than *edges*). Be explicit and consistent with edge-based convention (`NULL → -1`, leaf `→ 0`).
3. **Confusing Full vs. Complete Binary Trees**: A **full** tree can be lopsided as long as every node has 0 or 2 children; a **complete** tree fills every level top-to-bottom, left-to-right with no gaps.
4. **Using Flat Arrays for Arbitrary Unbalanced Trees**: A right-skewed chain of just 30 nodes requires index $2^{30} - 2 \approx 10^9$—over a billion slots to store 30 integers! Reserve flat arrays for complete trees (like heaps).

---

## 6. Questions & Answers

**Q1. A rooted tree has 47 nodes. Exactly how many edges does it have, and why?**
<details><summary>Show Answer</summary>

It has **46 edges**. Every node except the root has exactly one parent, which corresponds to one unique incoming edge from that parent. Counting one edge per non-root node gives $n - 1 = 47 - 1 = 46$ edges.

</details>

**Q2. What is the maximum number of nodes in a binary tree of height $h = 4$? What is the minimum?**
<details><summary>Show Answer</summary>

- **Maximum (Perfect Binary Tree)**: $2^{h+1} - 1 = 2^5 - 1 = \mathbf{31}$ nodes (levels 0..4 contain $1 + 2 + 4 + 8 + 16 = 31$ nodes).
- **Minimum (Skewed Chain)**: $h + 1 = 4 + 1 = \mathbf{5}$ nodes (one node at each depth 0, 1, 2, 3, 4).

</details>

**Q3. In a 0-indexed array representation of a complete binary tree, a node sits at index `i = 11`. What are the indices of its parent, left child, and right child?**
<details><summary>Show Answer</summary>

- `parent(11) = floor((11 - 1) / 2) = floor(10 / 2) = 5`
- `left(11) = 2 * 11 + 1 = 23`
- `right(11) = 2 * 11 + 2 = 24`

</details>

**Q4. Can a binary tree be both Full and Complete without being Perfect? Give an example.**
<details><summary>Show Answer</summary>

**Yes!** Take a 5-node tree with root `A`, children `B` and `C`, and give `B` two children `D` and `E` while `C` is a leaf.
- **Full?** Every node has 0 (`C, D, E`) or 2 (`A, B`) children — yes!
- **Complete?** Levels 0 and 1 are full, and level 2 is filled strictly from the left (`D, E`) — yes!
- **Perfect?** No, because leaf `C` is at depth 1 while leaves `D, E` are at depth 2.

</details>

**Q5. Why does `height(root)` take $O(\log n)$ space on a balanced tree but $O(n)$ space on a skewed tree, even though its time complexity is $O(n)$ in both cases?**
<details><summary>Show Answer</summary>

Time complexity counts the **total** number of recursive calls executed (every node is visited once → $O(n)$). Auxiliary space counts the **maximum simultaneous depth** of the call stack at any single moment. As soon as a left subtree finishes, its stack frames are popped before descending into the right subtree. Thus peak stack memory equals the longest root-to-leaf path ($h + 1$), which is $O(\log n)$ when balanced and $O(n)$ when skewed.

</details>
