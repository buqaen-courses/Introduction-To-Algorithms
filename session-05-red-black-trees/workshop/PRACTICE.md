# Workshop 05: Red-Black Trees Practice

Test your mastery of Red-Black invariants, black-height verification, and Case 1/2/3 fixups from [Session 05 Lesson](../README.md).

---

## Part A: Guided Trace Problems

### Exercise 5.1 — Invariant Audit
Evaluate whether each of the following 3 trees is a valid Red-Black tree. If invalid, cite the **exact rule number** violated.
- **Tree A**: `10(B)` with `L:5(R)` and `R:15(B)` (both leaves).
- **Tree B**: `10(B)` with `L:5(R)` and `R:15(R)`; `5(R)` has `L:2(B)` and `R:7(B)`.
- **Tree C**: `10(B)` with `L:5(B)` and `R:15(B)`; `15(B)` has `R:20(R)`.

<details><summary>Show Solution</summary>

- **Tree A**: **INVALID (Rule 5 — Black-Height)**. Path `10(B) → 5(R) → NIL` has **1** Black node (excluding NIL), while `10(B) → 15(B) → NIL` has **2** Black nodes!
- **Tree B**: **INVALID (Rule 5 — Black-Height)**. Path `10(B) → 5(R) → 2(B) → NIL` has **2** Black nodes, while `10(B) → 15(R) → NIL` has only **1** Black node!
- **Tree C**: **VALID!** Root is Black, no Red-Red edges, and every path from `10` to any NIL passes through exactly **2** Black nodes.

</details>

### Exercise 5.2 — Full Insertion Trace (`[7, 3, 18, 10, 22, 8, 11, 26]`)
Insert `[7, 3, 18, 10, 22, 8, 11, 26]` into an empty Red-Black tree. Record every **Case 1 (Recolor)** and **Case 2/3 (Rotate)** trigger.

<details><summary>Show Solution</summary>

1. `7`: Root → `7(B)`.
2. `3`, `18`: Attach as `3(R)` and `18(R)` under `7(B)` (valid).
3. `10`: Attaches as `18.left` (Red-Red with `18(R)`!). Uncle `3` is **RED** → **Case 1 Recolor**: `3→B, 18→B, 7→R`, then force root `7→B`.
4. `22`: Attaches as `18.right = 22(R)` (parent `18` is B → valid).
5. `8`: Attaches as `10.left = 8(R)` (Red-Red with `10(R)`!). Uncle `22` is **RED** → **Case 1 Recolor**: `10→B, 22→B, 18→R` (`7` is B → valid!).
6. `11`: Attaches as `10.right = 11(R)` (parent `10` is B → valid).
7. `26`: Attaches as `22.right = 26(R)` (parent `22` is B → valid).

Look how clean that was: **8 insertions, ZERO rotations, only 2 cheap recolorings!**

</details>

---

## Part B: Coding Exercises

### Exercise 5.3 — Red-Black Tree Validator (`isValidRBTree`)
Write an $O(n)$ validator `isValidRBTree(root)` that checks Rules 2, 4, and 5 simultaneously and returns the tree's black-height (or `-1` if invalid).

<details><summary>Show Solution</summary>

```ts
type Color = 'R' | 'B';
interface RBNode {
  key: number;
  color: Color;
  left: RBNode | null;
  right: RBNode | null;
}

function validateRB(root: RBNode | null): boolean {
  if (!root) return true;
  if (root.color !== 'B') return false; // Rule 2

  function checkBlackHeight(node: RBNode | null): number {
    if (!node) return 1; // NIL sentinel counts as 1 black
    if (node.color === 'R') {
      if (node.left?.color === 'R' || node.right?.color === 'R') {
        return -1; // Rule 4 violated
      }
    }
    const leftBH = checkBlackHeight(node.left);
    if (leftBH === -1) return -1;
    const rightBH = checkBlackHeight(node.right);
    if (rightBH === -1 || leftBH !== rightBH) return -1; // Rule 5 violated
    return leftBH + (node.color === 'B' ? 1 : 0);
  }

  return checkBlackHeight(root) !== -1;
}
```
Runs in **$O(n)$ time** and **$O(h)$ space**.

</details>

### Exercise 5.4 — Color-Flip & Left-Rotation Helper
Given a grandparent `g`, parent `p = g.right`, and newly inserted outer child `z = p.right` (RR line with Black uncle), write the exact pointer & color updates to fix the violation in $O(1)$.

<details><summary>Show Solution</summary>

```ts
// RR Case (Black Uncle): RotateLeft(g), then p becomes BLACK and g becomes RED
function fixRRBlackUncle(g: RBNode): RBNode {
  const p = g.right!;
  g.right = p.left;
  p.left = g;
  p.color = 'B';
  g.color = 'R';
  return p; // New root of this subtree
}
```

</details>
