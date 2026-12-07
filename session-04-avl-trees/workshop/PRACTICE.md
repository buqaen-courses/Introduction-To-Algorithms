# Workshop 04: AVL Trees Practice

Practice identifying balance factors, tracing LL/RR/LR/RL rotations, and implementing AVL rebalancing from [Session 04 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 4.1 — Triggering All Four Rotations
Insert the sequence **`[40, 20, 10, 25, 30, 22, 50]`** into an empty AVL tree one key at a time. For every insertion that triggers a rotation, record:
1. The unbalanced node `z` and its balance factor `BF(z)`.
2. The exact rotation type (`LL`, `RR`, `LR`, or `RL`).
3. The new subtree root after rebalancing.

<details><summary>Show Solution</summary>

| Step | Insert | Unbalanced `z` | Rotation Case | Tree After Step |
| :---: | :---: | :---: | :--- | :--- |
| 1–2 | `40, 20` | None | None | `40 (L:20)` |
| 3 | `10` | `40` (`BF=+2, BF(20)=+1`) | **LL** → `RotateRight(40)` | `20 (L:10, R:40)` |
| 4 | `25` | None | None | `20 (L:10, R:40(L:25))` |
| 5 | `30` | `40` (`BF=+2, BF(25)=-1`) | **LR** → `RotateLeft(25), RotateRight(40)` | `20 (L:10, R:30(L:25, R:40))` |
| 6 | `22` | `20` (`BF=-2, BF(30)=+1`) | **RL** → `RotateRight(30), RotateLeft(20)` | **Root `25`** (`L:20(10, 22), R:30(R:40)`) |
| 7 | `50` | `30` (`BF=-2, BF(40)=-1`) | **RR** → `RotateLeft(30)` | Root `25` (`L:20(10,22), R:40(30,50)`) |

Notice how this 7-key trace exercises **LL, LR, RL, and RR** in order! Try entering `[40, 20, 10, 25, 30, 22, 50]` in the **Algorithm Lab → Tree Sandbox (AVL)** to watch every step live!

</details>

### Exercise 4.2 — AVL Deletion Rebalancing
Start from the balanced AVL tree:
```text
        30
       /  \
     20    50
    /     /  \
  10     40  60
               \
               70
```
Perform `DELETE(10)`. Does removing a single leaf trigger a rotation? If yes, which node becomes unbalanced and what is the resulting tree?

<details><summary>Show Solution</summary>

1. Remove leaf `10` → `20` now has height `0`.
2. Recompute at `30`: `h(left=20) = 0`, `h(right=50) = 2` → **`BF(30) = 0 - 2 = -2`**!
3. Check child `50`: `h(40) = 0`, `h(60) = 1` → `BF(50) = -1 <= 0` → **RR Case**!
4. Perform `RotateLeft(30)`: `50` becomes root, `30` becomes `50.left`, and `40` (formerly `50.left`) reattaches as `30.right`!
Final balanced tree: Root **`50`**, left `30 (L:20, R:40)`, right `60 (R:70)`.

</details>

---

## Part B: Coding Exercises

### Exercise 4.3 — Check AVL Balance in $O(n)$ (Single-Pass Bottom-Up)
Naive `isAVL` calls `height(node.left)` and `height(node.right)` at every node, which takes $O(n^2)$ on skewed trees. Write a **single-pass $O(n)$** `isAVL(root): boolean` using a sentinel value (`-2`) to propagate imbalance upward immediately.

<details><summary>Show Solution</summary>

```ts
function isAVL(root: TreeNode | null): boolean {
  function checkHeight(node: TreeNode | null): number {
    if (!node) return -1;
    const lh = checkHeight(node.left);
    if (lh === -2) return -2;
    const rh = checkHeight(node.right);
    if (rh === -2) return -2;
    if (Math.abs(lh - rh) > 1) return -2;
    return 1 + Math.max(lh, rh);
  }
  return checkHeight(root) !== -2;
}
```
Each node is visited at most once → **$O(n)$ time** and **$O(h)$ space**.

</details>

### Exercise 4.4 — Implement `rotateLeft` and `rebalance`
Write `rotateLeft(z)` and `rebalance(node)` for an `AVLNode` with `{ key, height, left, right }`.

<details><summary>Show Solution</summary>

```ts
interface AVLNode {
  key: number;
  height: number;
  left: AVLNode | null;
  right: AVLNode | null;
}

const h = (n: AVLNode | null) => (n ? n.height : -1);
const bf = (n: AVLNode | null) => (n ? h(n.left) - h(n.right) : 0);
const updateH = (n: AVLNode) => {
  n.height = 1 + Math.max(h(n.left), h(n.right));
};

function rotateLeft(z: AVLNode): AVLNode {
  const y = z.right!;
  z.right = y.left;
  y.left = z;
  updateH(z); // Lowered node first!
  updateH(y); // Promoted root second!
  return y;
}

function rotateRight(z: AVLNode): AVLNode {
  const y = z.left!;
  z.left = y.right;
  y.right = z;
  updateH(z);
  updateH(y);
  return y;
}

function rebalance(node: AVLNode): AVLNode {
  updateH(node);
  const balance = bf(node);
  if (balance > 1) {
    if (bf(node.left) < 0) node.left = rotateLeft(node.left!); // LR
    return rotateRight(node); // LL
  }
  if (balance < -1) {
    if (bf(node.right) > 0) node.right = rotateRight(node.right!); // RL
    return rotateLeft(node); // RR
  }
  return node;
}
```

</details>
