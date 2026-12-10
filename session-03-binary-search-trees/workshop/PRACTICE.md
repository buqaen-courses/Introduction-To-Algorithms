# Workshop 03: Binary Search Trees Practice

Sharpen your BST insertion, deletion, and range-validation skills from [Session 03 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 3.1 — Build & Delete Sequence
Start with an empty BST.
1. Insert in order: `50, 25, 75, 12, 37, 62, 87, 30, 42`.
2. Draw the resulting tree.
3. Now perform `DELETE(25)` using the Inorder Successor. Draw the updated tree.
4. Next perform `DELETE(50)` using the Inorder Successor. Draw the final tree.

<details><summary>Show Solution</summary>

1–2. After insertions:

<svg viewBox="0 0 600 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BST after inserting 50, 25, 75, 12, 37, 62, 87, 30, 42">
  <rect x="0" y="0" width="600" height="265" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="20" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Step 1–2: Initial BST (9 Nodes)</text>
  <line x1="300" y1="60" x2="175" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="300" y1="60" x2="425" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="105" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="245" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="425" y1="115" x2="365" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="425" y1="115" x2="485" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="245" y1="172" x2="205" y2="228" stroke="#64748B" stroke-width="2.2"/>
  <line x1="245" y1="172" x2="285" y2="228" stroke="#64748B" stroke-width="2.2"/>
  <circle cx="300" cy="60" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="300" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">50</text>
  <circle cx="175" cy="115" r="19" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
  <text x="175" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">25</text>
  <circle cx="425" cy="115" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="425" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">75</text>
  <circle cx="105" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="105" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">12</text>
  <circle cx="245" cy="172" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="245" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">37</text>
  <circle cx="365" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="365" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">62</text>
  <circle cx="485" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="485" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">87</text>
  <circle cx="205" cy="228" r="18" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="205" y="233" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0369A1">30</text>
  <circle cx="285" cy="228" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="285" y="233" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">42</text>
</svg>

3. `DELETE(25)`: `25` has 2 children. Its right subtree is rooted at `37`; leftmost node is `30`. Replace `25` with `30`, and remove leaf `30` (`37.left = NULL`):

<svg viewBox="0 0 600 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BST after deleting 25 and promoting inorder successor 30">
  <rect x="0" y="0" width="600" height="265" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="20" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Step 3: After DELETE(25) — Promoted Successor 30</text>
  <line x1="300" y1="60" x2="175" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="300" y1="60" x2="425" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="105" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="245" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="425" y1="115" x2="365" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="425" y1="115" x2="485" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="245" y1="172" x2="285" y2="228" stroke="#64748B" stroke-width="2.2"/>
  <circle cx="300" cy="60" r="19" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
  <text x="300" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#92400E">50</text>
  <circle cx="175" cy="115" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="175" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">30</text>
  <circle cx="425" cy="115" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="425" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">75</text>
  <circle cx="105" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="105" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">12</text>
  <circle cx="245" cy="172" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="245" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">37</text>
  <circle cx="365" cy="172" r="18" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/>
  <text x="365" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0369A1">62</text>
  <circle cx="485" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="485" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">87</text>
  <circle cx="285" cy="228" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="285" y="233" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">42</text>
</svg>

4. `DELETE(50)`: `50` has 2 children. Leftmost node in right subtree (`75`) is `62`. Replace `50` with `62`, and remove leaf `62` (`75.left = NULL`):

<svg viewBox="0 0 600 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Final BST after deleting 50 and promoting inorder successor 62">
  <rect x="0" y="0" width="600" height="265" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="20" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Step 4: Final BST After DELETE(50) — Promoted Root 62</text>
  <line x1="300" y1="60" x2="175" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="300" y1="60" x2="425" y2="115" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="105" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="115" x2="245" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="425" y1="115" x2="485" y2="172" stroke="#64748B" stroke-width="2.2"/>
  <line x1="245" y1="172" x2="285" y2="228" stroke="#64748B" stroke-width="2.2"/>
  <circle cx="300" cy="60" r="19" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="300" y="65" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#FFFFFF">62</text>
  <circle cx="175" cy="115" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="175" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">30</text>
  <circle cx="425" cy="115" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="425" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">75</text>
  <circle cx="105" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="105" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">12</text>
  <circle cx="245" cy="172" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="245" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#0F172A">37</text>
  <circle cx="485" cy="172" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="485" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">87</text>
  <circle cx="285" cy="228" r="18" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="285" y="233" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" fill="#065F46">42</text>
</svg>

</details>

### Exercise 3.2 — Finding the Inorder Successor Without Parent Pointers
Given the initial tree from Exercise 3.1 (`50, 25, 75, 12, 37, 62, 87, 30, 42`), trace how to find the successor of `42` starting from the root `50` in $O(h)$ time without a `parent` pointer.

<details><summary>Show Solution</summary>

Maintain a `candidate = NULL` while walking down from the root toward `42`:
- At `50`: `42 < 50`, so `50` could be the successor → `candidate = 50`, move left to `25`.
- At `25`: `42 > 25`, move right to `37` (`candidate` stays `50`).
- At `37`: `42 > 37`, move right to `42` (`candidate` stays `50`).
- At `42`: `42.right == NULL`, so return `candidate` = **`50`**.

</details>

---

## Part B: Coding Exercises

### Exercise 3.3 — Strictly Validate a BST
Write `isValidBST(root): boolean` that checks the global BST invariant in $O(n)$ time.

<details><summary>Show Solution</summary>

```ts
function isValidBST(
  node: TreeNode | null,
  min = -Infinity,
  max = Infinity
): boolean {
  if (!node) return true;
  if (node.key <= min || node.key >= max) return false;
  return (
    isValidBST(node.left, min, node.key) &&
    isValidBST(node.right, node.key, max)
  );
}
```
- **Time**: $O(n)$. **Space**: $O(h)$.

</details>

### Exercise 3.4 — Range Query (`rangeSearch(root, low, high)`)
Return all keys `k` in a BST satisfying `low <= k <= high` in sorted order, pruning subtrees that cannot possibly contain valid keys.

<details><summary>Show Solution</summary>

```ts
function rangeSearch(root: TreeNode | null, low: number, high: number): number[] {
  const out: number[] = [];
  function dfs(node: TreeNode | null) {
    if (!node) return;
    if (node.key > low) dfs(node.left);
    if (node.key >= low && node.key <= high) out.push(node.key);
    if (node.key < high) dfs(node.right);
  }
  dfs(root);
  return out;
}
```
- **Time**: $O(h + k)$ where $k$ is the number of reported keys—much faster than $O(n)$ when the queried range is small!

</details>
