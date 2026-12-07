# Workshop 01: Tree Fundamentals Practice

Complete these guided trace problems and coding exercises after reading [Session 01 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 1.1 — Measure Every Node
Consider the following 7-node binary tree:
```text
        10
       /  \
     20    30
    /        \
  40          50
 /  \
60  70
```
Fill in a table listing **Parent**, **Degree**, **Depth**, and **Height** for every node (`10, 20, 30, 40, 50, 60, 70`). Then classify the tree: Is it **Full**, **Complete**, or **Perfect**?

<details><summary>Show Solution</summary>

| Node | Parent | Degree | Depth | Height | Role |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `10` | `NULL` | 2 | 0 | 3 | Root |
| `20` | `10` | 1 | 1 | 2 | Internal |
| `30` | `10` | 1 | 1 | 1 | Internal |
| `40` | `20` | 2 | 2 | 1 | Internal |
| `50` | `30` | 0 | 2 | 0 | Leaf |
| `60` | `40` | 0 | 3 | 0 | Leaf |
| `70` | `40` | 0 | 3 | 0 | Leaf |

- **Full?** No (`20` and `30` each have degree 1).
- **Complete?** No (level 2 is missing the right child of `20` and the left child of `30`).
- **Perfect?** No (leaves `50` at depth 2 and `60, 70` at depth 3 are at different depths).

</details>

### Exercise 1.2 — Array Index Mapping
Given the 0-indexed array representation of a complete binary tree:
`A = [50, 30, 70, 20, 40, 60, 80, 10, 25]`
1. Draw the tree structure.
2. What are the children of `40` (index `4`)?
3. What is the parent of `25` (index `8`)?
4. How many leaf nodes are in this tree, and at which index range do they sit?

<details><summary>Show Solution</summary>

1. Tree structure:
   - Root `50` (idx 0) has children `30` (1), `70` (2).
   - `30` (1) has children `20` (3), `40` (4).
   - `70` (2) has children `60` (5), `80` (6).
   - `20` (3) has children `10` (7), `25` (8).
2. For `40` at index `4`: `left = 2(4)+1 = 9`, `right = 2(4)+2 = 10`. Both are `>= 9` (array length), so `40` has **no children** (it is a leaf!).
3. For `25` at index `8`: `parent = floor((8 - 1) / 2) = 3` → value **`20`**.
4. Leaves are `40, 60, 80, 10, 25` — **5 leaves**, occupying indices `4..8` (in general, for any $n$-node complete binary tree, leaves occupy indices `floor(n/2)` through `n - 1`).

</details>

---

## Part B: Coding Exercises

### Exercise 1.3 — Count Leaves & Internal Nodes
Write two recursive functions `countLeaves(root)` and `countInternal(root)` that operate on a binary tree node `{ key, left, right }`.
- **Edge cases to handle**: `root == NULL` (0 leaves, 0 internal), single-node tree (1 leaf, 0 internal).

<details><summary>Show Solution</summary>

```ts
interface TreeNode {
  key: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

function countLeaves(node: TreeNode | null): number {
  if (!node) return 0;
  if (!node.left && !node.right) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

function countInternal(node: TreeNode | null): number {
  if (!node || (!node.left && !node.right)) return 0;
  return 1 + countInternal(node.left) + countInternal(node.right);
}
```
Both run in **$O(n)$ time** and **$O(h)$ auxiliary stack space**.

</details>

### Exercise 1.4 — Check If a Binary Tree Is Strictly Full
Implement `isFull(root): boolean` which returns `true` if every node has either `0` or `2` children, and `false` if any node has exactly `1` child.

<details><summary>Show Solution</summary>

```ts
function isFull(node: TreeNode | null): boolean {
  if (!node) return true; // Empty tree vacuously satisfies property
  const hasLeft = node.left !== null;
  const hasRight = node.right !== null;
  if (hasLeft !== hasRight) return false; // Exactly one child
  return isFull(node.left) && isFull(node.right);
}
```
- **Time**: $O(n)$ worst-case (visits all nodes if full; short-circuits early if a degree-1 node is found).
- **Space**: $O(h)$ recursion stack.

</details>
