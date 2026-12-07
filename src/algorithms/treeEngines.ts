import type { RotationKind, TreeStep, VisualTreeNode } from '../types/course';

interface InternalNode {
  id: string;
  key: number;
  height: number;
  left: InternalNode | null;
  right: InternalNode | null;
}

let nodeUid = 1;
function makeNode(key: number): InternalNode {
  return { id: `n-${key}-${nodeUid++}`, key, height: 0, left: null, right: null };
}

function getH(n: InternalNode | null): number {
  return n ? n.height : -1;
}

function getBF(n: InternalNode | null): number {
  return n ? getH(n.left) - getH(n.right) : 0;
}

function refreshHeight(n: InternalNode): void {
  n.height = 1 + Math.max(getH(n.left), getH(n.right));
}

function cloneToVisual(n: InternalNode | null, includeAVL: boolean): VisualTreeNode | null {
  if (!n) return null;
  return {
    id: n.id,
    key: n.key,
    height: includeAVL ? n.height : undefined,
    bf: includeAVL ? getBF(n) : undefined,
    left: cloneToVisual(n.left, includeAVL),
    right: cloneToVisual(n.right, includeAVL),
  };
}

function cloneInternal(n: InternalNode | null): InternalNode | null {
  if (!n) return null;
  return {
    id: n.id,
    key: n.key,
    height: n.height,
    left: cloneInternal(n.left),
    right: cloneInternal(n.right),
  };
}

export function buildBSTFromKeys(keys: number[]): VisualTreeNode | null {
  let root: InternalNode | null = null;
  const insertQuiet = (node: InternalNode | null, k: number): InternalNode => {
    if (!node) return makeNode(k);
    if (k < node.key) node.left = insertQuiet(node.left, k);
    else if (k > node.key) node.right = insertQuiet(node.right, k);
    refreshHeight(node);
    return node;
  };
  for (const k of keys) root = insertQuiet(root, k);
  return cloneToVisual(root, false);
}

function fromVisual(n: VisualTreeNode | null): InternalNode | null {
  if (!n) return null;
  const node: InternalNode = {
    id: n.id,
    key: n.key,
    height: n.height ?? 0,
    left: fromVisual(n.left),
    right: fromVisual(n.right),
  };
  refreshHeight(node);
  return node;
}

export function generateBSTInsertSteps(initial: VisualTreeNode | null, key: number): TreeStep[] {
  const root = fromVisual(initial);
  const steps: TreeStep[] = [];

  if (!root) {
    const fresh = makeNode(key);
    steps.push({
      title: `Insert ${key} as Root`,
      description: `The BST is empty, so ${key} becomes the new root node.`,
      tree: cloneToVisual(fresh, false),
      highlightKeys: [key],
      pivotKeys: [],
    });
    return steps;
  }

  let curr: InternalNode | null = root;
  const path: number[] = [];

  while (curr) {
    path.push(curr.key);
    if (key === curr.key) {
      steps.push({
        title: `Duplicate Key ${key}`,
        description: `Key ${key} already exists in the BST. Duplicates are ignored to preserve strict BST ordering.`,
        tree: cloneToVisual(root, false),
        highlightKeys: [key],
        pivotKeys: [],
      });
      return steps;
    }
    const goLeft = key < curr.key;
    steps.push({
      title: `Compare ${key} vs ${curr.key}`,
      description: `${key} ${goLeft ? '<' : '>'} ${curr.key}, so follow the ${goLeft ? 'left' : 'right'} pointer.`,
      tree: cloneToVisual(root, false),
      highlightKeys: [...path],
      pivotKeys: [curr.key],
    });
    if (goLeft) {
      if (!curr.left) {
        curr.left = makeNode(key);
        break;
      }
      curr = curr.left;
    } else {
      if (!curr.right) {
        curr.right = makeNode(key);
        break;
      }
      curr = curr.right;
    }
  }

  steps.push({
    title: `Attached Leaf ${key}`,
    description: `Reached a NULL slot and attached ${key} as a new leaf. BST invariant holds everywhere.`,
    tree: cloneToVisual(root, false),
    highlightKeys: [key],
    pivotKeys: [],
  });
  return steps;
}

export function generateBSTDeleteSteps(initial: VisualTreeNode | null, key: number): TreeStep[] {
  let root = fromVisual(initial);
  const steps: TreeStep[] = [];

  if (!root) {
    steps.push({
      title: 'Empty Tree',
      description: `Cannot delete ${key} because the tree is empty.`,
      tree: null,
      highlightKeys: [],
      pivotKeys: [],
    });
    return steps;
  }

  let found = false;
  const path: number[] = [];
  let probe: InternalNode | null = root;
  while (probe) {
    path.push(probe.key);
    if (key === probe.key) {
      found = true;
      steps.push({
        title: `Located ${key}`,
        description: `Found target node ${key}. Inspecting its children to determine deletion case (0, 1, or 2 children).`,
        tree: cloneToVisual(root, false),
        highlightKeys: [...path],
        pivotKeys: [key],
      });
      break;
    }
    steps.push({
      title: `Search ${key} at ${probe.key}`,
      description: `${key} ${key < probe.key ? '<' : '>'} ${probe.key}, descending ${key < probe.key ? 'left' : 'right'}.`,
      tree: cloneToVisual(root, false),
      highlightKeys: [...path],
      pivotKeys: [probe.key],
    });
    probe = key < probe.key ? probe.left : probe.right;
  }

  if (!found) {
    steps.push({
      title: `Key ${key} Not Found`,
      description: `Reached NULL without finding ${key}. No structural changes were made.`,
      tree: cloneToVisual(root, false),
      highlightKeys: [],
      pivotKeys: [],
    });
    return steps;
  }

  let deleteSummary = '';
  const deleteRec = (node: InternalNode | null, k: number): InternalNode | null => {
    if (!node) return null;
    if (k < node.key) {
      node.left = deleteRec(node.left, k);
      return node;
    }
    if (k > node.key) {
      node.right = deleteRec(node.right, k);
      return node;
    }
    if (!node.left && !node.right) {
      deleteSummary = `Case 1 (0 children): ${k} is a leaf and was detached directly.`;
      return null;
    }
    if (!node.left) {
      deleteSummary = `Case 2 (1 child): ${k} was bypassed by promoting its right child ${node.right!.key}.`;
      return node.right;
    }
    if (!node.right) {
      deleteSummary = `Case 2 (1 child): ${k} was bypassed by promoting its left child ${node.left.key}.`;
      return node.left;
    }
    let succ = node.right;
    while (succ.left) succ = succ.left;
    steps.push({
      title: `Found Inorder Successor ${succ.key}`,
      description: `Case 3 (2 children): Smallest key in ${k}'s right subtree is ${succ.key}. Copy ${succ.key} into ${k}'s slot, then remove the old ${succ.key}.`,
      tree: cloneToVisual(root, false),
      highlightKeys: [k, succ.key],
      pivotKeys: [succ.key],
    });
    node.key = succ.key;
    deleteSummary = `Replaced ${k} with inorder successor ${succ.key} and spliced out the old successor node.`;
    node.right = deleteRec(node.right, succ.key);
    return node;
  };

  root = deleteRec(root, key);
  steps.push({
    title: `Deleted ${key}`,
    description: deleteSummary,
    tree: cloneToVisual(root, false),
    highlightKeys: [],
    pivotKeys: [],
  });
  return steps;
}

// --- AVL Engine ---

function rotateRight(z: InternalNode): InternalNode {
  const y = z.left!;
  const t2 = y.right;
  y.right = z;
  z.left = t2;
  refreshHeight(z);
  refreshHeight(y);
  return y;
}

function rotateLeft(z: InternalNode): InternalNode {
  const y = z.right!;
  const t2 = y.left;
  y.left = z;
  z.right = t2;
  refreshHeight(z);
  refreshHeight(y);
  return y;
}

function rebalanceQuiet(node: InternalNode): InternalNode {
  refreshHeight(node);
  const bf = getBF(node);
  if (bf > 1) {
    if (getBF(node.left) < 0) node.left = rotateLeft(node.left!);
    return rotateRight(node);
  }
  if (bf < -1) {
    if (getBF(node.right) > 0) node.right = rotateRight(node.right!);
    return rotateLeft(node);
  }
  return node;
}

export function buildAVLFromKeys(keys: number[]): VisualTreeNode | null {
  let root: InternalNode | null = null;
  const ins = (n: InternalNode | null, k: number): InternalNode => {
    if (!n) return makeNode(k);
    if (k < n.key) n.left = ins(n.left, k);
    else if (k > n.key) n.right = ins(n.right, k);
    else return n;
    return rebalanceQuiet(n);
  };
  for (const k of keys) root = ins(root, k);
  return cloneToVisual(root, true);
}

function refreshAllHeights(n: InternalNode | null): void {
  if (!n) return;
  refreshAllHeights(n.left);
  refreshAllHeights(n.right);
  refreshHeight(n);
}

function replaceSubtree(
  root: InternalNode | null,
  targetId: string,
  replacement: InternalNode
): InternalNode | null {
  if (!root) return null;
  if (root.id === targetId) return replacement;
  root.left = replaceSubtree(root.left, targetId, replacement);
  root.right = replaceSubtree(root.right, targetId, replacement);
  refreshHeight(root);
  return root;
}

export function generateAVLInsertSteps(initial: VisualTreeNode | null, key: number): TreeStep[] {
  let root = fromVisual(initial);
  const steps: TreeStep[] = [];

  if (!root) {
    const fresh = makeNode(key);
    steps.push({
      title: `Insert ${key} as AVL Root`,
      description: `Tree is empty. Inserted ${key} with height = 0 and BF = 0.`,
      tree: cloneToVisual(fresh, true),
      highlightKeys: [key],
      pivotKeys: [],
      rotation: null,
    });
    return steps;
  }

  // Step 1: Standard BST insert path
  const ancestors: InternalNode[] = [];
  let curr: InternalNode | null = root;
  while (curr) {
    ancestors.push(curr);
    if (key === curr.key) {
      steps.push({
        title: `Duplicate Key ${key}`,
        description: `${key} is already present in the AVL tree.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [key],
        pivotKeys: [],
        rotation: null,
      });
      return steps;
    }
    if (key < curr.key) {
      if (!curr.left) {
        curr.left = makeNode(key);
        break;
      }
      curr = curr.left;
    } else {
      if (!curr.right) {
        curr.right = makeNode(key);
        break;
      }
      curr = curr.right;
    }
  }

  refreshAllHeights(root);
  steps.push({
    title: `BST-Insert ${key} & Recompute Balance Factors`,
    description: `Inserted ${key} as a leaf and updated ancestor heights bottom-up. Checking |BF| ≤ 1 along ancestors [${ancestors.map((a) => a.key).reverse().join(' → ')}].`,
    tree: cloneToVisual(root, true),
    highlightKeys: [key],
    pivotKeys: ancestors.map((a) => a.key),
    rotation: null,
  });

  // Step 2: Walk up ancestors to check imbalance
  let rotated = false;
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const z = ancestors[i];
    refreshHeight(z);
    const bf = getBF(z);
    if (Math.abs(bf) <= 1) continue;

    rotated = true;
    let rotKind: RotationKind = null;
    if (bf > 1 && getBF(z.left) >= 0) {
      rotKind = 'LL';
      steps.push({
        title: `LL Imbalance at Node ${z.key} (BF = +${bf})`,
        description: `Node ${z.key} is Left-Heavy (BF = +${bf}) and left child ${z.left!.key} has BF = ${getBF(z.left)} ≥ 0. Triggering Single Right Rotation on ${z.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, z.left!.key],
        pivotKeys: [z.key],
        imbalanceKey: z.key,
        rotation: 'LL',
      });
      const promoted = rotateRight(z);
      root = replaceSubtree(root, z.id, promoted);
      refreshAllHeights(root);
      steps.push({
        title: `Completed LL Single Right Rotation`,
        description: `Promoted ${promoted.key} above ${z.key}. Subtree height restored; all balance factors now within [-1, +1].`,
        tree: cloneToVisual(root, true),
        highlightKeys: [promoted.key],
        pivotKeys: [z.key],
        rotation: 'LL',
      });
    } else if (bf > 1 && getBF(z.left) < 0) {
      rotKind = 'LR';
      const child = z.left!;
      steps.push({
        title: `LR Imbalance at Node ${z.key} (BF = +${bf})`,
        description: `Dog-leg kink: ${z.key} has BF = +${bf} while left child ${child.key} has BF = ${getBF(child)} < 0. Step 1: Left-Rotate ${child.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, child.key, child.right!.key],
        pivotKeys: [child.key],
        imbalanceKey: z.key,
        rotation: 'LR',
      });
      z.left = rotateLeft(child);
      refreshAllHeights(root);
      steps.push({
        title: `LR Step 1 Done → Straightened to LL`,
        description: `Left-rotated ${child.key}. The kink is now a straight LL line under ${z.key}. Step 2: Right-Rotate ${z.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, z.left.key],
        pivotKeys: [z.key],
        imbalanceKey: z.key,
        rotation: 'LR',
      });
      const promoted = rotateRight(z);
      root = replaceSubtree(root, z.id, promoted);
      refreshAllHeights(root);
      steps.push({
        title: `Completed LR Double Rotation`,
        description: `Right-rotated ${z.key}, promoting ${promoted.key} to the subtree root. Tree is fully balanced!`,
        tree: cloneToVisual(root, true),
        highlightKeys: [promoted.key],
        pivotKeys: [z.key],
        rotation: 'LR',
      });
    } else if (bf < -1 && getBF(z.right) <= 0) {
      rotKind = 'RR';
      steps.push({
        title: `RR Imbalance at Node ${z.key} (BF = ${bf})`,
        description: `Node ${z.key} is Right-Heavy (BF = ${bf}) and right child ${z.right!.key} has BF = ${getBF(z.right)} ≤ 0. Triggering Single Left Rotation on ${z.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, z.right!.key],
        pivotKeys: [z.key],
        imbalanceKey: z.key,
        rotation: 'RR',
      });
      const promoted = rotateLeft(z);
      root = replaceSubtree(root, z.id, promoted);
      refreshAllHeights(root);
      steps.push({
        title: `Completed RR Single Left Rotation`,
        description: `Promoted ${promoted.key} above ${z.key}. Subtree height restored; all balance factors now within [-1, +1].`,
        tree: cloneToVisual(root, true),
        highlightKeys: [promoted.key],
        pivotKeys: [z.key],
        rotation: 'RR',
      });
    } else {
      rotKind = 'RL';
      const child = z.right!;
      steps.push({
        title: `RL Imbalance at Node ${z.key} (BF = ${bf})`,
        description: `Dog-leg kink: ${z.key} has BF = ${bf} while right child ${child.key} has BF = +${getBF(child)} > 0. Step 1: Right-Rotate ${child.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, child.key, child.left!.key],
        pivotKeys: [child.key],
        imbalanceKey: z.key,
        rotation: 'RL',
      });
      z.right = rotateRight(child);
      refreshAllHeights(root);
      steps.push({
        title: `RL Step 1 Done → Straightened to RR`,
        description: `Right-rotated ${child.key}. The kink is now a straight RR line under ${z.key}. Step 2: Left-Rotate ${z.key}.`,
        tree: cloneToVisual(root, true),
        highlightKeys: [z.key, z.right.key],
        pivotKeys: [z.key],
        imbalanceKey: z.key,
        rotation: 'RL',
      });
      const promoted = rotateLeft(z);
      root = replaceSubtree(root, z.id, promoted);
      refreshAllHeights(root);
      steps.push({
        title: `Completed RL Double Rotation`,
        description: `Left-rotated ${z.key}, promoting ${promoted.key} to the subtree root. Tree is fully balanced!`,
        tree: cloneToVisual(root, true),
        highlightKeys: [promoted.key],
        pivotKeys: [z.key],
        rotation: 'RL',
      });
    }
    if (rotKind) break; // AVL insert needs at most 1 single/double rotation!
  }

  if (!rotated) {
    steps.push({
      title: `Tree Already Balanced`,
      description: `Every ancestor along the insertion path maintains |BF| ≤ 1. Zero rotations needed!`,
      tree: cloneToVisual(root, true),
      highlightKeys: [key],
      pivotKeys: [],
      rotation: null,
    });
  }

  return steps;
}

export function generateAVLDeleteSteps(initial: VisualTreeNode | null, key: number): TreeStep[] {
  let root = fromVisual(initial);
  const steps: TreeStep[] = [];
  if (!root) {
    return [{ title: 'Empty AVL Tree', description: 'Nothing to delete.', tree: null, highlightKeys: [], pivotKeys: [] }];
  }

  const delRec = (node: InternalNode | null, k: number): InternalNode | null => {
    if (!node) return null;
    if (k < node.key) node.left = delRec(node.left, k);
    else if (k > node.key) node.right = delRec(node.right, k);
    else {
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      let succ = node.right;
      while (succ.left) succ = succ.left;
      node.key = succ.key;
      node.right = delRec(node.right, succ.key);
    }
    refreshHeight(node);
    const bf = getBF(node);
    if (bf > 1) {
      const kind: RotationKind = getBF(node.left) >= 0 ? 'LL' : 'LR';
      steps.push({
        title: `Post-Delete ${kind} Rebalance at ${node.key}`,
        description: `Deleting ${key} pushed node ${node.key} to BF = +${bf}. Applying ${kind} rotation.`,
        tree: cloneToVisual(cloneInternal(root), true),
        highlightKeys: [node.key],
        pivotKeys: [node.key],
        imbalanceKey: node.key,
        rotation: kind,
      });
      if (kind === 'LR') node.left = rotateLeft(node.left!);
      return rotateRight(node);
    }
    if (bf < -1) {
      const kind: RotationKind = getBF(node.right) <= 0 ? 'RR' : 'RL';
      steps.push({
        title: `Post-Delete ${kind} Rebalance at ${node.key}`,
        description: `Deleting ${key} pushed node ${node.key} to BF = ${bf}. Applying ${kind} rotation.`,
        tree: cloneToVisual(cloneInternal(root), true),
        highlightKeys: [node.key],
        pivotKeys: [node.key],
        imbalanceKey: node.key,
        rotation: kind,
      });
      if (kind === 'RL') node.right = rotateRight(node.right!);
      return rotateLeft(node);
    }
    return node;
  };

  root = delRec(root, key);
  refreshAllHeights(root);
  steps.push({
    title: `AVL Delete(${key}) Complete`,
    description: `Removed ${key} (if present) and restored |BF| ≤ 1 all the way up to the root.`,
    tree: cloneToVisual(root, true),
    highlightKeys: [],
    pivotKeys: [],
    rotation: null,
  });
  return steps;
}

// --- Binary Min-Heap & Heap Sort Engine ---

export function arrayToVisualTree(arr: number[], activeCount = arr.length): VisualTreeNode | null {
  if (activeCount <= 0 || arr.length === 0) return null;
  const build = (i: number): VisualTreeNode | null => {
    if (i >= activeCount) return null;
    return {
      id: `heap-${i}`,
      key: arr[i],
      left: build(2 * i + 1),
      right: build(2 * i + 2),
    };
  };
  return build(0);
}

export function generateMinHeapInsertSteps(initialArr: number[], val: number): TreeStep[] {
  const arr = [...initialArr];
  const steps: TreeStep[] = [];
  arr.push(val);
  let i = arr.length - 1;

  steps.push({
    title: `Append ${val} at Index [${i}]`,
    description: `Placed ${val} at the next complete-tree slot A[${i}]. Now running siftUp(${i}) to restore Min-Heap order.`,
    tree: arrayToVisualTree(arr),
    highlightKeys: [val],
    pivotKeys: [],
    arrayView: [...arr],
    heapBoundary: arr.length,
    compareIndices: [i],
    swapIndices: [],
  });

  while (i > 0) {
    const p = (i - 1) >> 1;
    steps.push({
      title: `Compare A[${i}]=${arr[i]} vs Parent A[${p}]=${arr[p]}`,
      description: `parent(${i}) = floor((${i} - 1) / 2) = ${p}. Checking if ${arr[i]} < ${arr[p]}.`,
      tree: arrayToVisualTree(arr),
      highlightKeys: [arr[i], arr[p]],
      pivotKeys: [arr[p]],
      arrayView: [...arr],
      heapBoundary: arr.length,
      compareIndices: [i, p],
      swapIndices: [],
    });
    if (arr[i] < arr[p]) {
      [arr[i], arr[p]] = [arr[p], arr[i]];
      steps.push({
        title: `Swap A[${i}] ↔ A[${p}]`,
        description: `${arr[p]} < ${arr[i]} violated Min-Heap order, so we swapped indices ${i} and ${p}.`,
        tree: arrayToVisualTree(arr),
        highlightKeys: [arr[p]],
        pivotKeys: [arr[i]],
        arrayView: [...arr],
        heapBoundary: arr.length,
        compareIndices: [],
        swapIndices: [i, p],
      });
      i = p;
    } else {
      steps.push({
        title: `Min-Heap Order Satisfied`,
        description: `${arr[i]} ≥ ${arr[p]} — siftUp stops immediately!`,
        tree: arrayToVisualTree(arr),
        highlightKeys: [arr[i]],
        pivotKeys: [],
        arrayView: [...arr],
        heapBoundary: arr.length,
        compareIndices: [i],
        swapIndices: [],
      });
      return steps;
    }
  }

  steps.push({
    title: `${arr[0]} Reached Root A[0]`,
    description: `${arr[0]} is now the new global minimum at index 0.`,
    tree: arrayToVisualTree(arr),
    highlightKeys: [arr[0]],
    pivotKeys: [],
    arrayView: [...arr],
    heapBoundary: arr.length,
    compareIndices: [0],
    swapIndices: [],
  });
  return steps;
}

export function generateMinHeapExtractSteps(initialArr: number[]): TreeStep[] {
  const arr = [...initialArr];
  const steps: TreeStep[] = [];
  if (arr.length === 0) {
    return [{ title: 'Empty Heap', description: 'Insert keys first before extracting min.', tree: null, highlightKeys: [], pivotKeys: [], arrayView: [], heapBoundary: 0 }];
  }

  const minVal = arr[0];
  if (arr.length === 1) {
    return [{
      title: `Extracted Minimum ${minVal}`,
      description: `Removed the last remaining element ${minVal}. Heap is now empty.`,
      tree: null,
      highlightKeys: [],
      pivotKeys: [],
      arrayView: [],
      heapBoundary: 0,
    }];
  }

  const last = arr.pop()!;
  arr[0] = last;
  steps.push({
    title: `Extract Min (${minVal}) & Move Last Element ${last} → A[0]`,
    description: `Saved root ${minVal}, moved last leaf ${last} into index 0 to keep the complete binary tree shape, and shrunk size to ${arr.length}.`,
    tree: arrayToVisualTree(arr),
    highlightKeys: [last],
    pivotKeys: [last],
    arrayView: [...arr],
    heapBoundary: arr.length,
    compareIndices: [0],
    swapIndices: [0],
  });

  let i = 0;
  const n = arr.length;
  while (true) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let smallest = i;
    if (l < n && arr[l] < arr[smallest]) smallest = l;
    if (r < n && arr[r] < arr[smallest]) smallest = r;

    const childIdx = [l, r].filter((c) => c < n);
    if (childIdx.length === 0) break;

    steps.push({
      title: `siftDown(${i}): Compare A[${i}]=${arr[i]} With Children`,
      description: `Comparing parent A[${i}]=${arr[i]} against children ${childIdx.map((c) => `A[${c}]=${arr[c]}`).join(', ')}.`,
      tree: arrayToVisualTree(arr),
      highlightKeys: [arr[i], ...childIdx.map((c) => arr[c])],
      pivotKeys: [arr[smallest]],
      arrayView: [...arr],
      heapBoundary: n,
      compareIndices: [i, ...childIdx],
      swapIndices: [],
    });

    if (smallest !== i) {
      [arr[i], arr[smallest]] = [arr[smallest], arr[i]];
      steps.push({
        title: `Swap A[${i}] ↔ Smaller Child A[${smallest}]`,
        description: `Swapped ${arr[smallest]} down with smaller child ${arr[i]} at index ${smallest}.`,
        tree: arrayToVisualTree(arr),
        highlightKeys: [arr[smallest]],
        pivotKeys: [arr[i]],
        arrayView: [...arr],
        heapBoundary: n,
        compareIndices: [],
        swapIndices: [i, smallest],
      });
      i = smallest;
    } else {
      break;
    }
  }

  steps.push({
    title: `ExtractMin(${minVal}) Complete`,
    description: `Min-Heap property restored! New minimum is A[0] = ${arr[0]}.`,
    tree: arrayToVisualTree(arr),
    highlightKeys: [arr[0]],
    pivotKeys: [],
    arrayView: [...arr],
    heapBoundary: arr.length,
    compareIndices: [0],
    swapIndices: [],
  });
  return steps;
}

export function generateHeapSortSteps(inputArr: number[]): TreeStep[] {
  const arr = [...inputArr];
  const n = arr.length;
  const steps: TreeStep[] = [];

  steps.push({
    title: 'Initial Unsorted Array',
    description: `Starting in-place Heap Sort on [${arr.join(', ')}]. Phase 1 builds a MAX-Heap bottom-up in O(n) time.`,
    tree: arrayToVisualTree(arr, n),
    highlightKeys: [],
    pivotKeys: [],
    arrayView: [...arr],
    heapBoundary: n,
    compareIndices: [],
    swapIndices: [],
  });

  const siftDownMax = (size: number, startIdx: number, phaseLabel: string) => {
    let i = startIdx;
    while (true) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let largest = i;
      if (l < size && arr[l] > arr[largest]) largest = l;
      if (r < size && arr[r] > arr[largest]) largest = r;
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        steps.push({
          title: `${phaseLabel}: Swap A[${i}] ↔ A[${largest}]`,
          description: `siftDownMax pushed ${arr[largest]} down and lifted larger child ${arr[i]} up (active heap size = ${size}).`,
          tree: arrayToVisualTree(arr, size),
          highlightKeys: [arr[i], arr[largest]],
          pivotKeys: [arr[i]],
          arrayView: [...arr],
          heapBoundary: size,
          compareIndices: [],
          swapIndices: [i, largest],
        });
        i = largest;
      } else {
        break;
      }
    }
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDownMax(n, i, `Floyd BuildMaxHeap(i=${i})`);
  }

  steps.push({
    title: 'Phase 1 Complete: Valid Max-Heap',
    description: `Max element ${arr[0]} is now at A[0]. Phase 2 repeatedly swaps A[0] to the end and shrinks the heap boundary.`,
    tree: arrayToVisualTree(arr, n),
    highlightKeys: [arr[0]],
    pivotKeys: [arr[0]],
    arrayView: [...arr],
    heapBoundary: n,
    compareIndices: [0],
    swapIndices: [],
  });

  for (let end = n - 1; end > 0; end--) {
    const lockedVal = arr[0];
    [arr[0], arr[end]] = [arr[end], arr[0]];
    steps.push({
      title: `Lock Max ${lockedVal} at A[${end}]`,
      description: `Swapped root A[0]=${lockedVal} with A[${end}]=${arr[0]}, shrinking heap boundary to ${end}. Suffix [${arr.slice(end).join(', ')}] is sorted!`,
      tree: arrayToVisualTree(arr, end),
      highlightKeys: [arr[0]],
      pivotKeys: [],
      arrayView: [...arr],
      heapBoundary: end,
      compareIndices: [],
      swapIndices: [0, end],
    });
    siftDownMax(end, 0, `Pass (size=${end})`);
  }

  steps.push({
    title: 'Heap Sort Finished (O(1) Extra Space)',
    description: `Fully sorted ascending array: [${arr.join(', ')}].`,
    tree: null,
    highlightKeys: [],
    pivotKeys: [],
    arrayView: [...arr],
    heapBoundary: 0,
    compareIndices: [],
    swapIndices: [],
  });

  return steps;
}
