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
```text
          50
        /    \
      25      75
     /  \    /  \
   12   37  62  87
       /  \
      30  42
```
3. `DELETE(25)`: `25` has 2 children. Its right subtree is rooted at `37`; leftmost node is `30`. Replace `25` with `30`, and remove leaf `30` (`37.left = NULL`):
```text
          50
        /    \
      30      75
     /  \    /  \
   12   37  62  87
          \
          42
```
4. `DELETE(50)`: `50` has 2 children. Leftmost node in right subtree (`75`) is `62`. Replace `50` with `62`, and remove leaf `62` (`75.left = NULL`):
```text
          62
        /    \
      30      75
     /  \       \
   12   37      87
          \
          42
```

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
