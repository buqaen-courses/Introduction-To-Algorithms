# Session 06: B-Trees & B+ Trees (Disk-Optimized Search Trees)

> **Part II — Balanced & Disk-Optimized Search Trees** · Estimated study time: 60 minutes

## 1. Intuition First: Why Binary Trees Fail on Disks & SSDs

In RAM, chasing a pointer takes ~100 nanoseconds. On an SSD or spinning disk, reading a block takes **100,000 to 10,000,000 nanoseconds**—thousands of times slower! Worse, storage hardware never reads 8 bytes at a time; it reads entire **4 KB – 16 KB pages (blocks)** in a single I/O operation.

Now imagine storing **1 billion database rows** in a binary AVL tree:
- Height is $\log_2(10^9) \approx 30$ levels.
- Every lookup chases **30 random disk pages**!
- Even worse, each binary node only uses ~32 bytes out of a 4,096-byte disk page—wasting 99% of every read!

**The Breakthrough Idea (Rudolf Bayer & Edward McCreight, 1972)**:
Instead of giving each node 2 children, **pack hundreds of keys and child pointers into ONE 4 KB disk page!** If each node holds $m = 500$ child pointers (high **branching factor / fan-out**), how tall is a tree holding **1 billion rows**?
$$\log_{500}(10^9) \approx \mathbf{3.3 \text{ levels!}}$$
That means finding ANY record among a billion rows takes **at most 3–4 disk reads** (and the top 2 levels stay pinned in RAM, leaving **1–2 SSD reads total**)!

### B-Tree vs. B+ Tree: The Crucial Database Upgrade
- **B-Tree**: Stores keys **and** actual data records (or record pointers) in **both internal nodes and leaf nodes**.
- **B+ Tree** (used by PostgreSQL, MySQL InnoDB, SQLite, NTFS, ext4):
  1. **Internal nodes store ONLY routing keys & child pointers** (no heavy data payloads!) → even higher fan-out → shorter tree!
  2. **ALL actual data records live strictly in the leaf pages** (all at the exact same depth).
  3. **All leaf pages are linked sequentially in a doubly-linked list!** Want `SELECT * FROM orders WHERE date BETWEEN '2026-01-01' AND '2026-03-31'`? Walk down the tree **once** to the first matching leaf, then zip sideways across linked leaves—zero backtracking up the tree!

---

## 2. Visual-First: B+ Tree Architecture & Node Splitting

### Inline SVG 1: B+ Tree Routing Layer + Linked Leaf Data Pages

<svg viewBox="0 0 760 285" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="B+ Tree structure showing internal routing keys and doubly-linked leaf pages">
  <rect x="0" y="0" width="760" height="285" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="700" fill="#0F172A">B+ Tree (Order m = 4): Internal Routing Pages + Sequentially Linked Leaf Pages</text>
  <rect x="280" y="48" width="200" height="44" rx="8" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <line x1="346" y1="48" x2="346" y2="92" stroke="#93C5FD" stroke-width="1.5"/>
  <line x1="414" y1="48" x2="414" y2="92" stroke="#93C5FD" stroke-width="1.5"/>
  <text x="313" y="75" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">20</text>
  <text x="380" y="75" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#0369A1">45</text>
  <text x="447" y="75" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" fill="#94A3B8">–</text>
  <text x="500" y="74" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#0369A1">Root Routing Page (keys only)</text>
  <line x1="295" y1="92" x2="120" y2="164" stroke="#475569" stroke-width="2"/>
  <line x1="364" y1="92" x2="365" y2="164" stroke="#475569" stroke-width="2"/>
  <line x1="432" y1="92" x2="615" y2="164" stroke="#475569" stroke-width="2"/>
  <text x="175" y="132" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">&lt; 20</text>
  <text x="374" y="132" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">20 ≤ k &lt; 45</text>
  <text x="540" y="132" font-family="IBM Plex Mono, monospace" font-size="11" fill="#475569">≥ 45</text>
  <rect x="28" y="164" width="186" height="52" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <line x1="90" y1="164" x2="90" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <line x1="152" y1="164" x2="152" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <text x="59" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">5</text>
  <text x="59" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="121" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">12</text>
  <text x="121" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="183" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">18</text>
  <text x="183" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <rect x="272" y="164" width="186" height="52" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <line x1="334" y1="164" x2="334" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <line x1="396" y1="164" x2="396" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <text x="303" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">20</text>
  <text x="303" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="365" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">31</text>
  <text x="365" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="427" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">40</text>
  <text x="427" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <rect x="516" y="164" width="212" height="52" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <line x1="586" y1="164" x2="586" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <line x1="658" y1="164" x2="658" y2="216" stroke="#A7F3D0" stroke-width="1.5"/>
  <text x="551" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">45</text>
  <text x="551" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="622" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">60</text>
  <text x="622" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <text x="693" y="187" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">72</text>
  <text x="693" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="#047857">row*</text>
  <line x1="214" y1="190" x2="272" y2="190" stroke="#D97706" stroke-width="2.5"/>
  <polygon points="266,185 274,190 266,195" fill="#D97706"/>
  <line x1="458" y1="190" x2="516" y2="190" stroke="#D97706" stroke-width="2.5"/>
  <polygon points="510,185 518,190 510,195" fill="#D97706"/>
  <text x="380" y="254" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#B45309">Range Scan (18 → 60): Descend once to Leaf 1 (key 18), then follow orange next-leaf pointers straight across!</text>
</svg>

### Inline SVG 2: Node Splitting on Overflow (B+ Tree Leaf Split: Copy Up!)

When a leaf page overflows (say max 3 keys, and we insert `35` into `[20, 31, 40]` → `[20, 31, 35, 40]`):
- **Split** into two half-full leaves: `[20, 31]` and `[35, 40]`.
- **In a B+ Tree leaf split**, we **COPY UP** the separator key `35` into the parent (keeping `35` in the right leaf too so no data is lost!).
- **In a B-Tree or B+ Tree internal split**, we **PUSH UP** the median key into the parent (removing it from the split children).

<svg viewBox="0 0 760 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="B+ Tree leaf split showing key copy-up into parent routing node">
  <rect x="0" y="0" width="760" height="215" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="24" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">B+ Tree Leaf Split on Insert(35) when max keys = 3 (Copy-Up Rule)</text>
  <text x="155" y="54" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700" fill="#B91C1C">Overflowing Leaf (4 keys &gt; 3)</text>
  <rect x="35" y="68" width="240" height="44" rx="8" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
  <text x="155" y="95" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#991B1B">20  |  31  |  35*  |  40</text>
  <text x="155" y="136" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#475569">Split down the middle + copy 35 up</text>
  <text x="345" y="95" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#0284C7">Split ──►</text>
  <rect x="495" y="42" width="160" height="38" rx="8" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="575" y="66" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0369A1">... | 35 (copied) | ...</text>
  <line x1="535" y1="80" x2="475" y2="128" stroke="#475569" stroke-width="2"/>
  <line x1="615" y1="80" x2="665" y2="128" stroke="#475569" stroke-width="2"/>
  <rect x="410" y="128" width="130" height="44" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="475" y="155" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">20  |  31</text>
  <rect x="600" y="128" width="130" height="44" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="665" y="155" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#065F46">35  |  40</text>
  <line x1="540" y1="150" x2="600" y2="150" stroke="#D97706" stroke-width="2.4"/>
  <polygon points="593,145 601,150 593,155" fill="#D97706"/>
  <text x="575" y="196" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" fill="#047857">Both leaves stay ≥ 50% full, and 35 remains searchable in the leaf chain!</text>
</svg>

### Mermaid View: B-Tree vs. B+ Tree Architectural Comparison

```mermaid
flowchart LR
    subgraph BTree["Classic B-Tree"]
        BI["Internal Nodes:<br/>Keys + Data Pointers"] --> BL["Leaf Nodes:<br/>Keys + Data (Unlinked)"]
    end
    subgraph BPlus["Database B+ Tree"]
        BPI["Internal Nodes:<br/>Routing Keys ONLY<br/>(Higher Fan-Out!)"] --> BPL["Leaf Nodes:<br/>ALL Keys + Data<br/>(Doubly-Linked List!)"]
    end
```

---

## 3. Step-by-Step Algorithm Walkthrough & Dry-Run Trace

### Order-$m$ B-Tree / B+ Tree Invariants (for max $m$ children per node)
- Every node holds at most **$m - 1$ keys** and **$m$ children**.
- Every non-root node is at least **half full**: at least $\lceil m / 2 \rceil - 1$ keys (guarantees $\ge 50\%$ disk space utilization!).
- **Every leaf lives at the exact same depth**—the tree grows upward only when the **root itself splits**!

### Pseudocode (`BPLUS_INSERT`)
```text
function BPLUS_INSERT(tree, key, record):
    leaf ← FIND_LEAF(tree.root, key)
    INSERT_SORTED(leaf, key, record)
    if leaf.numKeys < m: return               // Fits inside existing disk page!

    // Overflow! Split leaf and COPY UP first key of right half
    (leftLeaf, rightLeaf, sepKey) ← SPLIT_LEAF(leaf)
    rightLeaf.next ← leaf.next
    leftLeaf.next  ← rightLeaf
    INSERT_INTO_PARENT(tree, leftLeaf, sepKey, rightLeaf)

function INSERT_INTO_PARENT(tree, left, sepKey, right):
    if left == tree.root:
        tree.root ← new InternalNode([sepKey], [left, right])
        return
    parent ← left.parent
    INSERT_KEY_AND_PTR(parent, sepKey, right)
    if parent.numKeys >= m:
        // Internal overflow! Split and PUSH UP median key
        (leftInt, rightInt, pushedKey) ← SPLIT_INTERNAL(parent)
        INSERT_INTO_PARENT(tree, leftInt, pushedKey, rightInt)
```

### Dry-Run State Table: Inserting `[10, 20, 30, 40, 50, 25]` into an Empty B+ Tree of Order $m = 4$ (Max 3 keys/node)

| Step | Inserted Key | Target Leaf Before | Overflow? | Split / Promotion Action | Tree State (Root → Leaves) |
| :---: | :---: | :--- | :---: | :--- | :--- |
| 1 | `10` | `[]` | No | — | Leaf `[10]` |
| 2 | `20` | `[10]` | No | — | Leaf `[10, 20]` |
| 3 | `30` | `[10, 20]` | No | — | Leaf `[10, 20, 30]` |
| 4 | `40` | `[10, 20, 30]` | **Yes** (`4 > 3`) | Split → `[10, 20]` & `[30, 40]`; **Copy Up `30`** to new Root | Root `[30]` → `[10, 20] ↔ [30, 40]` |
| 5 | `50` | `[30, 40]` | No | — | Root `[30]` → `[10, 20] ↔ [30, 40, 50]` |
| 6 | `25` | `[10, 20]` | No | — | Root `[30]` → `[10, 20, 25] ↔ [30, 40, 50]` |

*(And on deletion, if a node drops below $\lceil m/2 \rceil - 1$ keys—**underflow**—it first tries to **borrow/redistribute** a key from an adjacent sibling; if the sibling is also at minimum capacity, the two siblings **merge** into one page and delete the separator key from the parent!)*

---

## 4. Simple Big-O Analysis (Disk I/O & CPU)

Let $n$ be the number of records and $m$ be the branching factor (order, typically $m \approx 200\text{–}1000$ for 4–16 KB pages).

| Operation | Disk Page Reads / Writes | Total CPU Time | Auxiliary Space |
| :--- | :---: | :---: | :---: |
| Point Search `find(k)` | **$O(\log_m n)$** | $O(\log_2 n)$ (binary search inside page) | $O(1)$ |
| `insert(k)` / `delete(k)` | **$O(\log_m n)$** | $O(m \log_m n)$ (shifting keys in page) | $O(\log_m n)$ |
| Range Query `[low, high]` (B+ Tree) | **$O(\log_m n + K / m)$** | $O(\log_2 n + K)$ | $O(1)$ |
| Range Query `[low, high]` (B-Tree) | $O(\log_m n + K)$ (random tree hops!) | $O(\log_2 n + K)$ | $O(\log_m n)$ |

**Plain-English Intuition**:
- **Why is $\log_m n$ dramatically better than $\log_2 n$?** With $m = 512$, $\log_{512} n = \frac{\log_2 n}{9}$—almost **10× fewer disk seeks**!
- **Why does B+ Tree dominate range queries?** Returning $K = 10{,}000$ consecutive rows in a B+ Tree reads only $K / 250 \approx 40$ contiguous leaf pages sequentially, instead of bouncing up and down internal nodes!

---

### Additional Worked Samples

#### Sample A — Deletion Underflow: Borrow vs. Merge (Order $m = 4$, Min 1 Key/Leaf)
Suppose Root is `[20, 45]` with leaves `[5, 12] ↔ [20] ↔ [45, 60, 72]`:
1. **Delete `20`**: Middle leaf becomes `[]` (underflow!). Right sibling `[45, 60, 72]` has **spare keys** → **Borrow `45`** into the middle leaf (`[45]`), leave right leaf `[60, 72]`, and update the parent routing key from `45` to **`60`** (`Root = [20, 60]`)! Zero page deallocations!
2. Now suppose instead leaves were `[5] ↔ [20] ↔ [45]` and we **delete `20`**: Neither sibling has spare keys → **Merge** with left sibling `[5]`, remove routing key `20` from Root (`Root = [45]`), and relink `[5] ↔ [45]`.

#### Sample B — SQL `BETWEEN` Query: B+ Tree vs. Full Table Scan
Suppose a `users` table has **10,000,000 rows** across **150,000 disk pages**, and you run:
`SELECT * FROM users WHERE age BETWEEN 25 AND 27;` (matches 2,000 rows across 32 leaf pages):
- **Full Table Scan**: Reads all **150,000 pages** (~1.2 seconds).
- **B+ Tree Index**: Descends **3 internal pages** to the first `age = 25` leaf, then follows `next` pointers across **32 contiguous leaf pages** → **35 total page reads (~0.4 ms — 3,000× faster!)**.

#### Sample C — Cascading Split Growing Tree Height by +1 (Order $m = 3$, Max 2 Keys)
- Start with Root `[15, 30]` pointing to leaves `[5, 10] ↔ [15, 20] ↔ [30, 40]`.
- Insert `50` → right leaf `[30, 40, 50]` splits into `[30]` and `[40, 50]`, copying up `40` into Root → Root overflows as `[15, 30, 40]` → Root splits into internal nodes `[15]` and `[40]`, **pushing up `30`** into a brand-new Root `[30]`! All 4 leaves simultaneously jump from depth 1 to depth 2!

---

## 5. Common Pitfalls

1. **Forgetting Copy-Up vs. Push-Up in B+ Trees**: When splitting a **leaf**, the separator key is **copied** up (stays in the right leaf). When splitting an **internal** node, the median key is **pushed** up (removed from the children, just like a classic B-Tree).
2. **Believing B-Trees Grow Downward Like BSTs**: B-Trees and B+ Trees **never** grow deeper at the leaves! They only increase in height when a split cascades all the way to the root and creates a brand-new root above it—which is why every leaf is always at the exact same depth.
3. **Ignoring Cache/Page Size When Picking Order $m$**: Choosing $m = 4$ in production defeats the entire purpose of a B+ Tree; real databases size $m$ so one node fits snugly inside a single 4 KB, 8 KB, or 16 KB OS/SSD page.
4. **Assuming Binary Search Inside a Node Doesn't Matter**: Once a page is loaded into RAM, using binary search (instead of linear scan) across its 500 keys cuts CPU comparisons from 500 down to 9!

---

## 6. Questions & Answers

**Q1. Suppose a B+ Tree internal node fits inside an 8 KB (8,192 byte) page. Each key is 8 bytes and each child page pointer is 8 bytes. Approximately what is the maximum branching factor $m$?**
<details><summary>Show Answer</summary>

An internal node with $m$ child pointers stores $m - 1$ keys and $m$ pointers:
$$8(m - 1) + 8m \le 8192 \implies 16m \le 8200 \implies m \le \mathbf{512}$$
With $m = 512$, just **3 levels** can index $512^3 \approx \mathbf{134\text{ million}}$ leaf pages (tens of billions of rows)!

</details>

**Q2. Why do PostgreSQL and MySQL InnoDB use B+ Trees instead of classic B-Trees?**
<details><summary>Show Answer</summary>

Two massive reasons:
1. **Higher fan-out & shallower trees**: Keeping row payloads out of internal nodes lets many more routing keys fit per 16 KB page, reducing tree height and letting more internal pages stay cached in RAM.
2. **Fast range queries & full index scans**: Linking all leaf pages sequentially turns `BETWEEN`, `ORDER BY`, and `>=` queries into fast sequential page scans without revisiting parent nodes.

</details>

**Q3. In our Dry-Run Table above (order $m = 4$, Root `[30]` → Leaves `[10, 20, 25]` and `[30, 40, 50]`), what happens next if we insert `60`?**
<details><summary>Show Answer</summary>

1. `60` routes to right leaf `[30, 40, 50]` → becomes `[30, 40, 50, 60]` (4 keys > max 3 → **Overflow!**).
2. Split into `[30, 40]` and `[50, 60]`.
3. **Copy Up `50`** into Root `[30]` → Root becomes **`[30, 50]`** (still ≤ 3 keys, no root split needed).
4. Linked leaves are now: `[10, 20, 25] ↔ [30, 40] ↔ [50, 60]`.

</details>

**Q4. Can a B+ Tree ever have one leaf at depth 2 and another leaf at depth 3?**
<details><summary>Show Answer</summary>

**Never!** By construction, splits only ever create siblings at the same depth or push a new root above the old root (increasing every leaf's depth by +1 simultaneously), and merges only remove the root when its last two children merge (decreasing every leaf's depth by -1 simultaneously). All leaves are always at identical depth.

</details>

**Q5. How does a B-Tree handle deletion when removing a key leaves a node with fewer than $\lceil m/2 \rceil - 1$ keys (underflow)?**
<details><summary>Show Answer</summary>

Two-step repair:
1. **Redistribute (Borrow)**: If an immediate left or right sibling has *more* than the minimum number of keys, borrow one key from that sibling (rotating through the parent separator key). Done in $O(1)$!
2. **Merge**: If both siblings are already at minimum occupancy, merge the underflowing node with a sibling and pull down their shared separator key from the parent. If that causes the parent to underflow, repeat upward toward the root.

</details>
