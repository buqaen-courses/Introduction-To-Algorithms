import { useEffect, useMemo, useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { GraphAlgorithm, GraphEdgeDef, GraphNodeDef } from '../types/course';
import { GRAPH_PRESETS, generateGraphSteps } from '../algorithms/graphEngines';

interface GraphStepperProps {
  initialAlgorithm?: GraphAlgorithm;
}

export function GraphStepper({ initialAlgorithm = 'dijkstra' }: GraphStepperProps) {
  const [algorithm, setAlgorithm] = useState<GraphAlgorithm>(initialAlgorithm);
  const [presetId, setPresetId] = useState(GRAPH_PRESETS[0].id);
  const [nodes, setNodes] = useState<GraphNodeDef[]>(GRAPH_PRESETS[0].nodes);
  const [edges, setEdges] = useState<GraphEdgeDef[]>(GRAPH_PRESETS[0].edges);
  const [directed, setDirected] = useState<boolean>(GRAPH_PRESETS[0].directed);
  const [startNode, setStartNode] = useState<string>(GRAPH_PRESETS[0].defaultStart);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  // Edge editor inputs
  const [edgeU, setEdgeU] = useState(GRAPH_PRESETS[0].nodes[0].id);
  const [edgeV, setEdgeV] = useState(GRAPH_PRESETS[0].nodes[1].id);
  const [edgeWeight, setEdgeWeight] = useState('4');

  useEffect(() => {
    setAlgorithm(initialAlgorithm);
    setStepIdx(0);
    setIsPlaying(false);
  }, [initialAlgorithm]);

  const effectiveDirected = algorithm === 'kruskal' ? false : directed;

  const steps = useMemo(
    () => generateGraphSteps(algorithm, nodes, edges, effectiveDirected, startNode),
    [algorithm, nodes, edges, effectiveDirected, startNode]
  );

  const safeIdx = Math.min(stepIdx, Math.max(steps.length - 1, 0));
  const currentStep = steps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, 1050);
    return () => clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length]);

  const loadPreset = (id: string) => {
    const found = GRAPH_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setNodes(found.nodes);
    setEdges(found.edges);
    setDirected(found.directed);
    setStartNode(found.defaultStart);
    setEdgeU(found.nodes[0].id);
    setEdgeV(found.nodes[1].id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleAddOrUpdateEdge = () => {
    if (edgeU === edgeV) return;
    const parsedW = Math.max(1, Number.parseInt(edgeWeight, 10) || 1);
    setEdges((prev) => {
      const existingIdx = prev.findIndex(
        (e) =>
          (e.u === edgeU && e.v === edgeV) ||
          (!effectiveDirected && e.u === edgeV && e.v === edgeU)
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], weight: parsedW };
        return next;
      }
      return [
        ...prev,
        { id: `custom-${Date.now()}`, u: edgeU, v: edgeV, weight: parsedW },
      ];
    });
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleDeleteEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    setStepIdx(0);
    setIsPlaying(false);
  };

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const distColumnHeader =
    algorithm === 'dfs'
      ? 'disc / fin'
      : algorithm === 'kruskal'
        ? 'DSU Root'
        : 'dist[]';

  return (
    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Header & Algorithm Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 mb-1">
            Interactive Algorithm Lab · Traversals, MST &amp; Shortest Paths
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Graph &amp; Shortest-Path Stepper
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto overflow-x-auto max-w-full">
          {(
            [
              { id: 'bfs', label: 'BFS' },
              { id: 'dfs', label: 'DFS' },
              { id: 'kruskal', label: "Kruskal's MST" },
              { id: 'dijkstra', label: "Dijkstra's" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setAlgorithm(tab.id);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                algorithm === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Graph Canvas + Live Auxiliary Structure */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          {/* Preset & Start Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="text-xs font-semibold text-slate-600">
                Preset:
                <select
                  value={presetId}
                  onChange={(e) => loadPreset(e.target.value)}
                  className="ml-2 px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600"
                >
                  {GRAPH_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              {algorithm !== 'kruskal' && (
                <label className="text-xs font-semibold text-slate-600">
                  Start:
                  <select
                    value={startNode}
                    onChange={(e) => {
                      setStartNode(e.target.value);
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className="ml-2 px-2.5 py-1.5 text-xs font-mono font-semibold bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-sky-600"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.id}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowEditor((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                showEditor
                  ? 'bg-sky-50 border-sky-300 text-sky-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showEditor ? 'Hide Edge Editor' : 'Edit Edges'}
            </button>
          </div>

          {/* Interactive SVG Graph Stage */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden">
            <svg
              viewBox="0 0 670 330"
              className="w-full h-auto block"
              role="img"
              aria-label="Interactive graph algorithm visualization"
            >
              <defs>
                <marker
                  id="arrow-neutral"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
                </marker>
                <marker
                  id="arrow-active"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
                </marker>
                <marker
                  id="arrow-accepted"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                </marker>
              </defs>

              {/* Edges */}
              {edges.map((edge) => {
                const a = nodeMap.get(edge.u);
                const b = nodeMap.get(edge.v);
                if (!a || !b) return null;

                const isActive = currentStep?.activeEdgeId === edge.id;
                const isAccepted = currentStep?.acceptedEdgeIds.includes(edge.id);
                const isRejected = currentStep?.rejectedEdgeIds.includes(edge.id);

                let stroke = '#94A3B8';
                let strokeWidth = 2;
                let dashArray = '';
                let marker = effectiveDirected ? 'url(#arrow-neutral)' : undefined;

                if (isActive) {
                  stroke = '#D97706';
                  strokeWidth = 3.5;
                  marker = effectiveDirected ? 'url(#arrow-active)' : undefined;
                } else if (isAccepted) {
                  stroke = '#059669';
                  strokeWidth = 3.2;
                  marker = effectiveDirected ? 'url(#arrow-accepted)' : undefined;
                } else if (isRejected) {
                  stroke = '#DC2626';
                  strokeWidth = 2;
                  dashArray = '6 4';
                }

                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2;
                const showWeight = algorithm === 'dijkstra' || algorithm === 'kruskal';

                return (
                  <g key={edge.id}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      markerEnd={marker}
                    />
                    {showWeight && (
                      <g>
                        <rect
                          x={midX - 13}
                          y={midY - 11}
                          width={26}
                          height={20}
                          rx={5}
                          fill="#FFFFFF"
                          stroke={isActive ? '#D97706' : isAccepted ? '#059669' : '#CBD5E1'}
                          strokeWidth={1.2}
                        />
                        <text
                          x={midX}
                          y={midY + 3}
                          textAnchor="middle"
                          fontFamily="IBM Plex Mono, monospace"
                          fontSize="11"
                          fontWeight="700"
                          fill={isActive ? '#B45309' : isAccepted ? '#047857' : '#334155'}
                        >
                          {edge.weight}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {nodes.map((n) => {
                const isActive = currentStep?.activeNode === n.id;
                const isSettled = currentStep?.settledNodes.includes(n.id);
                const isFrontier = currentStep?.frontierNodes.includes(n.id);

                let fill = '#FFFFFF';
                let stroke = '#334155';
                let textFill = '#0F172A';

                if (isActive) {
                  fill = '#0284C7';
                  stroke = '#0369A1';
                  textFill = '#FFFFFF';
                } else if (isSettled) {
                  fill = '#ECFDF5';
                  stroke = '#059669';
                  textFill = '#065F46';
                } else if (isFrontier) {
                  fill = '#FEF3C7';
                  stroke = '#D97706';
                  textFill = '#92400E';
                }

                const badgeText = currentStep?.distMap[n.id];

                return (
                  <g key={n.id}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={22}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive ? 3 : 2}
                    />
                    <text
                      x={n.x}
                      y={n.y + 5}
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="14"
                      fontWeight="700"
                      fill={textFill}
                    >
                      {n.id}
                    </text>
                    {badgeText && (
                      <text
                        x={n.x}
                        y={n.y + 37}
                        textAnchor="middle"
                        fontFamily="IBM Plex Mono, monospace"
                        fontSize="11"
                        fontWeight="600"
                        fill="#475569"
                      >
                        {algorithm === 'kruskal' ? `set:${badgeText}` : badgeText}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Explicit Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              <span>● Active Node (Azure)</span>
              <span>▲ Frontier / Relaxing (Amber)</span>
              <span>■ Settled / Tree Edge (Emerald)</span>
              <span>✕ Cycle / Back Edge (Red Dashed)</span>
            </div>
            {currentStep?.totalWeight !== undefined && (
              <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                MST Total Weight: {currentStep.totalWeight}
              </span>
            )}
          </div>

          {/* Live Auxiliary Data Structure Strip (Queue / Stack / Min-PQ / DSU) */}
          {currentStep && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                {currentStep.auxLabel}
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[34px] items-center">
                {currentStep.auxItems.length === 0 ? (
                  <span className="text-xs font-mono text-slate-400">Empty []</span>
                ) : (
                  currentStep.auxItems.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className={`px-2.5 py-1 text-xs font-mono font-semibold border rounded-md tabular-nums ${
                        idx === 0 && (algorithm === 'bfs' || algorithm === 'dijkstra')
                          ? 'bg-sky-50 border-sky-300 text-sky-900'
                          : idx === currentStep.auxItems.length - 1 && algorithm === 'dfs'
                            ? 'bg-sky-50 border-sky-300 text-sky-900'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {item}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Collapsible Edge Editor */}
          {showEditor && (
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">
                  Interactive Edge Editor
                </span>
                {algorithm !== 'kruskal' && (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={directed}
                      onChange={(e) => {
                        setDirected(e.target.checked);
                        setStepIdx(0);
                      }}
                      className="rounded border-slate-300 text-sky-600"
                    />
                    Directed edges
                  </label>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={edgeU}
                  onChange={(e) => setEdgeU(e.target.value)}
                  aria-label="From vertex"
                  className="px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      From {n.id}
                    </option>
                  ))}
                </select>
                <select
                  value={edgeV}
                  onChange={(e) => setEdgeV(e.target.value)}
                  aria-label="To vertex"
                  className="px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      To {n.id}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={edgeWeight}
                  onChange={(e) => setEdgeWeight(e.target.value)}
                  aria-label="Edge weight"
                  className="w-20 px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleAddOrUpdateEdge}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add / Set Weight
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {edges.map((e) => (
                  <div
                    key={e.id}
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded-md"
                  >
                    <span>
                      {e.u}
                      {effectiveDirected ? '→' : '–'}
                      {e.v} ({e.weight})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteEdge(e.id)}
                      aria-label={`Remove edge ${e.u}-${e.v}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Playback, Narration & Live State Table */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Step Controls & Explanation */}
          {currentStep && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                <span className="font-semibold text-sky-700">Step Narration</span>
                <span>
                  Step {safeIdx + 1} / {steps.length}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                {currentStep.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{currentStep.description}</p>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  aria-label="Reset to step 1"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((i) => Math.max(0, i - 1));
                  }}
                  disabled={safeIdx === 0}
                  aria-label="Step backward"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (safeIdx >= steps.length - 1) setStepIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                  }}
                  disabled={safeIdx >= steps.length - 1}
                  aria-label="Step forward"
                  className="p-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Live State Table (dist[] / parent[] / Color) */}
          {currentStep && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Live Vertex State Table</h3>
                <span className="text-xs text-slate-500 font-mono">
                  V={nodes.length} · E={edges.length}
                </span>
              </div>
              <table className="w-full text-sm font-mono tabular-nums">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-2.5 px-4 text-left font-semibold">Vertex</th>
                    <th className="py-2.5 px-4 text-left font-semibold">{distColumnHeader}</th>
                    <th className="py-2.5 px-4 text-left font-semibold">parent[]</th>
                    {currentStep.extraLabel && (
                      <th className="py-2.5 px-4 text-left font-semibold">
                        {currentStep.extraLabel}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {nodes.map((n) => {
                    const isActive = currentStep.activeNode === n.id;
                    const isSettled = currentStep.settledNodes.includes(n.id);
                    return (
                      <tr
                        key={n.id}
                        className={
                          isActive
                            ? 'bg-sky-50/90 text-sky-950 font-semibold'
                            : isSettled
                              ? 'bg-emerald-50/40 text-slate-800'
                              : 'text-slate-700'
                        }
                      >
                        <td className="py-2 px-4 font-bold">{n.id}</td>
                        <td className="py-2 px-4">{currentStep.distMap[n.id] ?? '–'}</td>
                        <td className="py-2 px-4">{currentStep.parentMap[n.id] ?? '–'}</td>
                        {currentStep.extraMap && (
                          <td className="py-2 px-4 text-xs">{currentStep.extraMap[n.id]}</td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
