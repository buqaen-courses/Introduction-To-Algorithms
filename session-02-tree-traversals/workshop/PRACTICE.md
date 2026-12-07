# Workshop 02: Tree Traversals Practice

Apply your DFS call-stack and BFS queue intuition from [Session 02 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 2.1 — Four Traversals on One Tree
Trace **Preorder**, **Inorder**, **Postorder**, and **Level-Order** on the following tree:
```text
          M
        /   \
       G     T
      / \   / \
     C   J P   W
        /
       H
```

<details><summary>Show Solution</summary>

- **Preorder (`N-L-R`)**: `M, G, C, J, H, T, P, W`
- **Inorder (`L-N-R`)**: `C, G, H, J, M, P, T, W` (alphabetically sorted because this is a BST!)
- **Postorder (`L-R-N`)**: `C, H, J, G, P, W, T, M`
- **Level-Order (BFS)**: `M, G, T, C, J, P, W, H`

</details>

### Exercise 2.2 — Explicit Stack Trace for Iterative Inorder
Using the standard iterative Inorder pattern (`curr = root`, push left spine, pop & visit, step right), trace the stack contents at each pop on the 4-node tree: root `10`, left `5`, right of `5` is `8`, right of `10` is `15`.

<details><summary>Show Solution</summary>

| Step | Stack Before Pop (Bottom → Top) | Popped & Visited | Next `curr` | Output |
| :---: | :--- | :---: | :---: | :--- |
| 1 | `[10, 5]` | `5` | `8` (right of `5`) | `[5]` |
| 2 | `[10, 8]` | `8` | `NULL` | `[5, 8]` |
| 3 | `[10]` | `10` | `15` (right of `10`) | `[5, 8, 10]` |
| 4 | `[15]` | `15` | `NULL` | `[5, 8, 10, 15]` |

</details>

---

## Part B: Coding Exercises

### Exercise 2.3 — Zigzag Level-Order Traversal
Write `zigzagLevels(root): number[][]` that traverses level 0 left-to-right, level 1 right-to-left, level 2 left-to-right, and so on.

<details><summary>Show Solution</summary>

```ts
function zigzagLevels(root: TreeNode | null): number[][] {
  if (!root) return [];
  const result: number[][] = [];
  const queue: TreeNode[] = [root];
  let head = 0;
  let leftToRight = true;

  while (head < queue.length) {
    const levelSize = queue.length - head;
    const level = new Array<number>(levelSize);
    for (let i = 0; i < levelSize; i++) {
      const node = queue[head++];
      const idx = leftToRight ? i : levelSize - 1 - i;
      level[idx] = node.key;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(level);
    leftToRight = !leftToRight;
  }
  return result;
}
```
Notice we place items directly into `level[idx]` in $O(1)$ time without needing to reverse arrays or call `unshift()`. Total time: $O(n)$, space: $O(n)$.

</details>

### Exercise 2.4 — Build Tree from Preorder + Inorder
Given two integer arrays `preorder` and `inorder` (all values distinct), reconstruct and return the binary tree in **$O(n)$ time**.
*Hint*: Store each value's index in `inorder` inside a hash map so splitting takes $O(1)$ instead of $O(n)$.

<details><summary>Show Solution</summary>

```ts
function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const inIndex = new Map<number, number>();
  inorder.forEach((val, idx) => inIndex.set(val, idx));
  let prePos = 0;

  function build(inLeft: number, inRight: number): TreeNode | null {
    if (inLeft > inRight) return null;
    const rootVal = preorder[prePos++];
    const mid = inIndex.get(rootVal)!;
    return {
      key: rootVal,
      left: build(inLeft, mid - 1),
      right: build(mid + 1, inRight),
    };
  }

  return build(0, inorder.length - 1);
}
```
Every node is created once with $O(1)$ lookup → **$O(n)$ time** and **$O(n)$ space** (for the map + recursion stack).

</details>
