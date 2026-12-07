import { useEffect, useMemo, useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { TreeLabMode, TreeStep, VisualTreeNode } from '../types/course';
import {
  arrayToVisualTree,
  buildAVLFromKeys,
  buildBSTFromKeys,
  generateAVLDeleteSteps,
  generateAVLInsertSteps,
  generateBSTDeleteSteps,
  generateBSTInsertSteps,
  generateHeapSortSteps,
  generateMinHeapExtractSteps,
  generateMinHeapInsertSteps,
} from '../algorithms/treeEngines';

interface TreeSandboxProps {
  initialMode?: TreeLabMode;
}

interface PositionedNode {
  id: string;
  key: number;
  x: number;
  y: number;
  bf?: number;
  height?: number;
  parentX?: number;
  parentY?: number;
  heapIndex?: number;
}

function layoutTree(root: VisualTreeNode | null, isHeap: boolean): PositionedNode[] {
  if (!root) return [];
  const result: PositionedNode[] = [];

  const getDepth = (n: VisualTreeNode | null): number =>
    n ? 1 + Math.max(getDepth(n.left), getDepth(n.right)) : 0;

  const maxDepth = Math.max(getDepth(root), 1);
  const width = 760;
  const topPad = 48;
  const levelGap = Math.min(72, Math.max(52, 260 / Math.max(maxDepth, 1)));

  function place(
    node: VisualTreeNode | null,
    depth: number,
    minX: number,
    maxX: number,
    heapIdx: number,
    parentX?: number,
    parentY?: number
  ) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = topPad + depth * levelGap;
    result.push({
      id: node.id,
      key: node.key,
      x,
      y,
      bf: node.bf,
      height: node.height,
      parentX,
      parentY,
      heapIndex: isHeap ? heapIdx : undefined,
    });
    place(node.left, depth + 1, minX, x, 2 * heapIdx + 1, x, y);
    place(node.right, depth + 1, x, maxX, 2 * heapIdx + 2, x, y);
  }

  place(root, 0, 32, width - 32, 0);
  return result;
}

const DEFAULT_BST_KEYS = [50, 30, 70, 20, 40, 60, 80];
const DEFAULT_AVL_KEYS = [30, 20, 40, 10, 25];
const DEFAULT_HEAP_ARR = [5, 12, 9, 20, 18, 15, 25];
const DEFAULT_HEAPSORT_ARR = [12, 3, 19, 7, 15, 2, 11];

function makeInitialState(mode: TreeLabMode): {
  steps: TreeStep[];
  heapArr: number[];
} {
  if (mode === 'bst') {
    return {
      heapArr: [],
      steps: [
        {
          title: 'Balanced BST Ready',
          description:
            'Insert or delete any key to trace comparisons step-by-step, or try the Skewed Input preset to watch O(n) degradation.',
          tree: buildBSTFromKeys(DEFAULT_BST_KEYS),
          highlightKeys: [],
          pivotKeys: [],
        },
      ],
    };
  }
  if (mode === 'avl') {
    return {
      heapArr: [],
      steps: [
        {
          title: 'AVL Self-Balancing Tree Ready',
          description:
            'Every node displays its Balance Factor (BF = h(left) - h(right)). Insert a key like 5 (LL), 27 (LR), or 50/60 (RR) to animate exact rotations!',
          tree: buildAVLFromKeys(DEFAULT_AVL_KEYS),
          highlightKeys: [],
          pivotKeys: [],
          rotation: null,
        },
      ],
    };
  }
  if (mode === 'min-heap') {
    return {
      heapArr: [...DEFAULT_HEAP_ARR],
      steps: [
        {
          title: 'Binary Min-Heap Ready (Tree + Synced Array)',
          description:
            'Notice how the tree maps directly onto array indices 0..n-1 with left(i)=2i+1 and right(i)=2i+2. Insert a small key (e.g., 3) or Extract Min!',
          tree: arrayToVisualTree(DEFAULT_HEAP_ARR),
          highlightKeys: [DEFAULT_HEAP_ARR[0]],
          pivotKeys: [],
          arrayView: [...DEFAULT_HEAP_ARR],
          heapBoundary: DEFAULT_HEAP_ARR.length,
          compareIndices: [0],
          swapIndices: [],
        },
      ],
    };
  }
  const sortSteps = generateHeapSortSteps(DEFAULT_HEAPSORT_ARR);
  return {
    heapArr: [...DEFAULT_HEAPSORT_ARR],
    steps: sortSteps,
  };
}

export function TreeSandbox({ initialMode = 'avl' }: TreeSandboxProps) {
  const [mode, setMode] = useState<TreeLabMode>(initialMode);
  const init = useMemo(() => makeInitialState(initialMode), [initialMode]);
  const [steps, setSteps] = useState<TreeStep[]>(init.steps);
  const [stepIdx, setStepIdx] = useState(0);
  const [heapArr, setHeapArr] = useState<number[]>(init.heapArr);
  const [inputVal, setInputVal] = useState('15');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    const fresh = makeInitialState(initialMode);
    setSteps(fresh.steps);
    setHeapArr(fresh.heapArr);
    setStepIdx(0);
    setIsPlaying(false);
  }, [initialMode]);

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)] ?? steps[0];
  const latestTree = steps[steps.length - 1]?.tree ?? null;

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, 950);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length]);

  const switchMode = (nextMode: TreeLabMode) => {
    setMode(nextMode);
    const fresh = makeInitialState(nextMode);
    setSteps(fresh.steps);
    setHeapArr(fresh.heapArr);
    setStepIdx(0);
    setIsPlaying(false);
    if (nextMode === 'avl') setInputVal('5');
    else if (nextMode === 'min-heap') setInputVal('3');
    else setInputVal('55');
  };

  const handleInsert = () => {
    const num = Number.parseInt(inputVal.trim(), 10);
    if (Number.isNaN(num) || num < -99 || num > 999) return;
    setIsPlaying(false);

    if (mode === 'bst') {
      const nextSteps = generateBSTInsertSteps(latestTree, num);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
    } else if (mode === 'avl') {
      const nextSteps = generateAVLInsertSteps(latestTree, num);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
    } else if (mode === 'min-heap') {
      const nextSteps = generateMinHeapInsertSteps(heapArr, num);
      const finalArr = nextSteps[nextSteps.length - 1]?.arrayView ?? heapArr;
      setHeapArr(finalArr);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
    } else if (mode === 'heap-sort') {
      const nextArr = [...heapArr, num].slice(0, 11);
      setHeapArr(nextArr);
      const nextSteps = generateHeapSortSteps(nextArr);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(true);
    }
  };

  const handleDeleteOrExtract = () => {
    setIsPlaying(false);
    if (mode === 'min-heap') {
      const nextSteps = generateMinHeapExtractSteps(heapArr);
      const finalArr = nextSteps[nextSteps.length - 1]?.arrayView ?? [];
      setHeapArr(finalArr);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
      return;
    }

    const num = Number.parseInt(inputVal.trim(), 10);
    if (Number.isNaN(num)) return;

    if (mode === 'bst') {
      const nextSteps = generateBSTDeleteSteps(latestTree, num);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
    } else if (mode === 'avl') {
      const nextSteps = generateAVLDeleteSteps(latestTree, num);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(nextSteps.length > 1);
    }
  };

  const runPreset = (presetKey: string) => {
    setIsPlaying(false);
    if (presetKey === 'bst-skewed') {
      let curr: VisualTreeNode | null = null;
      const allSteps: TreeStep[] = [];
      for (const k of [10, 20, 30, 40, 50]) {
        const s = generateBSTInsertSteps(curr, k);
        allSteps.push(s[s.length - 1]);
        curr = s[s.length - 1].tree;
      }
      setSteps(allSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'bst-zigzag') {
      let curr: VisualTreeNode | null = null;
      const allSteps: TreeStep[] = [];
      for (const k of [10, 50, 20, 40, 30]) {
        const s = generateBSTInsertSteps(curr, k);
        allSteps.push(s[s.length - 1]);
        curr = s[s.length - 1].tree;
      }
      setSteps(allSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'bst-delete-root') {
      const balanced = buildBSTFromKeys(DEFAULT_BST_KEYS);
      const delSteps = generateBSTDeleteSteps(balanced, 50);
      setSteps(delSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (
      presetKey === 'avl-ll' ||
      presetKey === 'avl-rr' ||
      presetKey === 'avl-lr' ||
      presetKey === 'avl-rl' ||
      presetKey === 'avl-4-rotations'
    ) {
      const sequences: Record<string, number[]> = {
        'avl-ll': [30, 20, 10],
        'avl-rr': [10, 20, 30],
        'avl-lr': [30, 10, 20],
        'avl-rl': [10, 30, 20],
        'avl-4-rotations': [40, 20, 10, 25, 30, 22, 50],
      };
      let curr: VisualTreeNode | null = null;
      const allSteps: TreeStep[] = [];
      for (const k of sequences[presetKey]) {
        const s = generateAVLInsertSteps(curr, k);
        allSteps.push(...s);
        curr = s[s.length - 1].tree;
      }
      setSteps(allSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'heap-siftup') {
      const nextSteps = generateMinHeapInsertSteps(DEFAULT_HEAP_ARR, 2);
      const finalArr = nextSteps[nextSteps.length - 1]?.arrayView ?? DEFAULT_HEAP_ARR;
      setHeapArr(finalArr);
      setSteps(nextSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'heap-extract2') {
      const firstSteps = generateMinHeapExtractSteps(DEFAULT_HEAP_ARR);
      const afterFirst = firstSteps[firstSteps.length - 1]?.arrayView ?? [];
      const secondSteps = generateMinHeapExtractSteps(afterFirst);
      const finalArr = secondSteps[secondSteps.length - 1]?.arrayView ?? afterFirst;
      setHeapArr(finalArr);
      setSteps([...firstSteps, ...secondSteps]);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'heap-reverse') {
      let currArr: number[] = [];
      const allSteps: TreeStep[] = [];
      for (const k of [50, 40, 30, 20, 10]) {
        const s = generateMinHeapInsertSteps(currArr, k);
        allSteps.push(...s);
        currArr = s[s.length - 1]?.arrayView ?? currArr;
      }
      setHeapArr(currArr);
      setSteps(allSteps);
      setStepIdx(0);
      setIsPlaying(true);
    } else if (
      presetKey === 'heap-sort-demo' ||
      presetKey === 'heap-sort-reverse' ||
      presetKey === 'heap-sort-dupes'
    ) {
      const demos: Record<string, number[]> = {
        'heap-sort-demo': [18, 5, 24, 9, 14, 3, 21],
        'heap-sort-reverse': [35, 30, 25, 20, 15, 10, 5],
        'heap-sort-dupes': [12, 5, 12, 3, 19, 5, 8],
      };
      const arr = demos[presetKey];
      setHeapArr(arr);
      setSteps(generateHeapSortSteps(arr));
      setStepIdx(0);
      setIsPlaying(true);
    } else if (presetKey === 'clear') {
      if (mode === 'min-heap' || mode === 'heap-sort') {
        setHeapArr([]);
        setSteps([
          {
            title: 'Cleared Array',
            description: 'Insert numbers one by one to construct a fresh heap.',
            tree: null,
            highlightKeys: [],
            pivotKeys: [],
            arrayView: [],
            heapBoundary: 0,
          },
        ]);
      } else {
        setSteps([
          {
            title: 'Empty Tree',
            description: 'Insert keys to watch the tree grow step-by-step.',
            tree: null,
            highlightKeys: [],
            pivotKeys: [],
            rotation: null,
          },
        ]);
      }
      setStepIdx(0);
    }
  };

  const positioned = useMemo(
    () => layoutTree(currentStep.tree, mode === 'min-heap' || mode === 'heap-sort'),
    [currentStep.tree, mode]
  );

  const showArrayStrip = mode === 'min-heap' || mode === 'heap-sort';
  const arrayData = currentStep.arrayView ?? [];
  const boundary = currentStep.heapBoundary ?? arrayData.length;

  return (
    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            Interactive Algorithm Lab · Trees &amp; Heaps
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Tree &amp; Heap Sandbox
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto overflow-x-auto max-w-full">
          {(
            [
              { id: 'bst', label: 'BST' },
              { id: 'avl', label: 'AVL Rotations' },
              { id: 'min-heap', label: 'Binary Min-Heap' },
              { id: 'heap-sort', label: 'Heap Sort' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Zone Sandbox Layout (Left 65% Stage, Right 35% Control Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Stage */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 tabular-nums">
              Step {stepIdx + 1} of {steps.length}
              {currentStep.rotation && (
                <span className="ml-2 font-mono font-semibold text-amber-700">
                  · Triggered {currentStep.rotation} Rotation
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>● Active / Path (Azure)</span>
              <span>▲ Pivot / Swap (Amber)</span>
              {mode === 'avl' && <span>■ Imbalance |BF|=2 (Red)</span>}
              {mode === 'heap-sort' && <span>■ Sorted Suffix (Emerald)</span>}
            </div>
          </div>

          {/* Tree Canvas */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden">
            {positioned.length === 0 ? (
              <div className="h-[340px] flex flex-col items-center justify-center text-slate-500 text-sm px-6 text-center">
                {mode === 'heap-sort' && arrayData.length > 0
                  ? 'All elements moved from active Max-Heap into the sorted suffix below.'
                  : 'Tree is empty. Enter a number on the right and click Insert.'}
              </div>
            ) : (
              <svg
                viewBox="0 0 760 355"
                className="w-full h-auto block"
                role="img"
                aria-label="Interactive tree visualization"
              >
                {positioned.map((node) =>
                  node.parentX !== undefined && node.parentY !== undefined ? (
                    <line
                      key={`edge-${node.id}`}
                      x1={node.parentX}
                      y1={node.parentY}
                      x2={node.x}
                      y2={node.y}
                      stroke="#94A3B8"
                      strokeWidth="2.2"
                    />
                  ) : null
                )}
                {positioned.map((node) => {
                  const isImbalanced =
                    currentStep.imbalanceKey === node.key ||
                    (node.bf !== undefined && Math.abs(node.bf) > 1);
                  const isPivot = currentStep.pivotKeys.includes(node.key);
                  const isHighlight = currentStep.highlightKeys.includes(node.key);

                  let fill = '#FFFFFF';
                  let stroke = '#334155';
                  let textColor = '#0F172A';

                  if (isImbalanced) {
                    fill = '#FEE2E2';
                    stroke = '#DC2626';
                    textColor = '#991B1B';
                  } else if (isPivot) {
                    fill = '#FEF3C7';
                    stroke = '#D97706';
                    textColor = '#92400E';
                  } else if (isHighlight) {
                    fill = '#0284C7';
                    stroke = '#0369A1';
                    textColor = '#FFFFFF';
                  }

                  return (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={22}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isImbalanced || isPivot || isHighlight ? 2.6 : 1.8}
                      />
                      <text
                        x={node.x}
                        y={node.y + 5}
                        textAnchor="middle"
                        fontFamily="IBM Plex Mono, monospace"
                        fontSize="14"
                        fontWeight="700"
                        fill={textColor}
                      >
                        {node.key}
                      </text>
                      {mode === 'avl' && node.bf !== undefined && (
                        <text
                          x={node.x + 28}
                          y={node.y - 12}
                          fontFamily="IBM Plex Mono, monospace"
                          fontSize="11"
                          fontWeight="600"
                          fill={Math.abs(node.bf) > 1 ? '#DC2626' : '#059669'}
                        >
                          BF:{node.bf > 0 ? `+${node.bf}` : node.bf}
                        </text>
                      )}
                      {showArrayStrip && node.heapIndex !== undefined && (
                        <text
                          x={node.x + 26}
                          y={node.y - 12}
                          fontFamily="IBM Plex Mono, monospace"
                          fontSize="11"
                          fill="#64748B"
                        >
                          [{node.heapIndex}]
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          {/* Synchronized 0-Indexed Flat Array Strip for Heaps & Heap Sort */}
          {showArrayStrip && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-slate-700">
                  Synced Contiguous Array (0-Indexed)
                </span>
                <span className="font-mono tabular-nums">
                  left(i)=2i+1 · right(i)=2i+2 · active heap size={boundary}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {arrayData.length === 0 ? (
                  <span className="text-xs text-slate-400 font-mono">[]</span>
                ) : (
                  arrayData.map((val, idx) => {
                    const isSorted = mode === 'heap-sort' && idx >= boundary;
                    const isSwap = currentStep.swapIndices?.includes(idx);
                    const isCmp = currentStep.compareIndices?.includes(idx);

                    let cellStyle = 'bg-slate-50 border-slate-200 text-slate-900';
                    if (isSorted) cellStyle = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                    else if (isSwap) cellStyle = 'bg-amber-50 border-amber-500 text-amber-950';
                    else if (isCmp) cellStyle = 'bg-sky-50 border-sky-500 text-sky-900';

                    return (
                      <div
                        key={`arr-${idx}`}
                        className={`w-14 border rounded-lg py-2 text-center font-mono tabular-nums transition-colors ${cellStyle}`}
                      >
                        <div className="text-sm font-bold">{val}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">[{idx}]</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>

        {/* Right Control & Concept Deck */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Narration Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-xs font-semibold text-sky-700">Current Step Explanation</div>
            <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
              {currentStep.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{currentStep.description}</p>

            {/* Step Playback Controls */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                disabled={stepIdx === 0}
                aria-label="Previous step"
                className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (stepIdx >= steps.length - 1) setStepIdx(0);
                  setIsPlaying((p) => !p);
                }}
                disabled={steps.length <= 1}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play Steps'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }}
                disabled={stepIdx >= steps.length - 1}
                aria-label="Next step"
                className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Operations */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Operations</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={-99}
                max={999}
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleInsert();
                }}
                aria-label="Key value"
                className="w-24 px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-600 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleInsert}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                {mode === 'heap-sort' ? 'Add & Sort' : 'Insert'}
              </button>
              {mode !== 'heap-sort' && (
                <button
                  type="button"
                  onClick={handleDeleteOrExtract}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {mode === 'min-heap' ? 'Extract Min' : 'Delete'}
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-500">Guided Demonstrations</div>
              <div className="grid grid-cols-1 gap-2">
                {mode === 'bst' && (
                  <>
                    <button
                      type="button"
                      onClick={() => runPreset('bst-skewed')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Insert Sorted [10, 20, 30, 40, 50] (Show O(n) Right-Skew)
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('bst-zigzag')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Insert Zigzag [10, 50, 20, 40, 30] (Alternating Skew)
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('bst-delete-root')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Delete 2-Child Root 50 (Inorder Successor Replacement)
                    </button>
                  </>
                )}
                {mode === 'avl' && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => runPreset('avl-ll')}
                        className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                      >
                        LL Case [30, 20, 10]
                      </button>
                      <button
                        type="button"
                        onClick={() => runPreset('avl-rr')}
                        className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                      >
                        RR Case [10, 20, 30]
                      </button>
                      <button
                        type="button"
                        onClick={() => runPreset('avl-lr')}
                        className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                      >
                        LR Case [30, 10, 20]
                      </button>
                      <button
                        type="button"
                        onClick={() => runPreset('avl-rl')}
                        className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                      >
                        RL Case [10, 30, 20]
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => runPreset('avl-4-rotations')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Multi-Rotation Sequence [40, 20, 10, 25, 30, 22, 50]
                    </button>
                  </>
                )}
                {mode === 'min-heap' && (
                  <>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-siftup')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Insert Global Min 2 (Full siftUp to Root)
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-extract2')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Double extractMin() Cascade (Pop 5, Then 9)
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-reverse')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Insert Descending [50, 40, 30, 20, 10] (Max Bubble-Ups)
                    </button>
                  </>
                )}
                {mode === 'heap-sort' && (
                  <>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-sort-demo')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Unsorted Array [18, 5, 24, 9, 14, 3, 21]
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-sort-reverse')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Reverse-Sorted [35, 30, 25, 20, 15, 10, 5] (Already Max-Heap)
                    </button>
                    <button
                      type="button"
                      onClick={() => runPreset('heap-sort-dupes')}
                      className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      Duplicate Keys [12, 5, 12, 3, 19, 5, 8]
                    </button>
                  </>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => switchMode(mode)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Default
                  </button>
                  <button
                    type="button"
                    onClick={() => runPreset('clear')}
                    className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
