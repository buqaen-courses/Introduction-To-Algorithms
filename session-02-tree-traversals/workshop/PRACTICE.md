# Workshop 02: Tree Traversals Practice

Apply your DFS call-stack and BFS queue intuition from [Session 02 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 2.1 — Four Traversals on One Tree
Trace **Preorder**, **Inorder**, **Postorder**, and **Level-Order** on the following tree:

<svg viewBox="0 0 560 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="8-node binary tree M, G, T, C, J, P, W, H for traversal practice">
  <rect x="0" y="0" width="560" height="270" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
  <text x="20" y="26" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Exercise 2.1 Binary Tree (8 Nodes)</text>
  <line x1="280" y1="62" x2="175" y2="118" stroke="#64748B" stroke-width="2.2"/>
  <line x1="280" y1="62" x2="385" y2="118" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="118" x2="115" y2="176" stroke="#64748B" stroke-width="2.2"/>
  <line x1="175" y1="118" x2="235" y2="176" stroke="#64748B" stroke-width="2.2"/>
  <line x1="385" y1="118" x2="325" y2="176" stroke="#64748B" stroke-width="2.2"/>
  <line x1="385" y1="118" x2="445" y2="176" stroke="#64748B" stroke-width="2.2"/>
  <line x1="235" y1="176" x2="200" y2="232" stroke="#64748B" stroke-width="2.2"/>
  <circle cx="280" cy="62" r="20" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <text x="280" y="67" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#FFFFFF">M</text>
  <circle cx="175" cy="118" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="175" y="123" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">G</text>
  <circle cx="385" cy="118" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="385" y="123" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">T</text>
  <circle cx="115" cy="176" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="115" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">C</text>
  <circle cx="235" cy="176" r="19" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
  <text x="235" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#0F172A">J</text>
  <circle cx="325" cy="176" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="325" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">P</text>
  <circle cx="445" cy="176" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="445" y="181" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">W</text>
  <circle cx="200" cy="232" r="19" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
  <text x="200" y="237" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="#065F46">H</text>
</svg>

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
