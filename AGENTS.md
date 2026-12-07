# AGENTS.md — Curriculum & Engineering Guidelines

This repository implements **Introduction to Algorithms — Trees & Graphs**, a 16-session BS Computer Science university course paired with an interactive Course Reader and Algorithm Lab web application.

## 1. Repository Layout
```text
/
├── README.md                                  # Course overview, syllabus table, setup & usage
├── TASK-LIST.md                               # Master build & verification checklist
├── AGENTS.md                                  # Authoring & engineering contract (this file)
├── server.ts                                  # Express API + Vite dev middleware / prod static server
├── index.html                                 # SPA entry with Fraunces, Plus Jakarta Sans, IBM Plex Mono
├── src/
│   ├── main.tsx                               # React root
│   ├── index.css                              # Tailwind CSS v4 + prose & diagram styling
│   ├── App.tsx                                # Top bar, Reader/Lab view switcher, state management
│   ├── types/course.ts                        # Shared TypeScript interfaces for sessions & visualizers
│   ├── components/
│   │   ├── Sidebar.tsx                        # Grouped Parts I–V nav, search, localStorage progress
│   │   ├── MarkdownRenderer.tsx               # marked + highlight.js + mermaid auto-renderer + SVG styling
│   │   ├── CourseReader.tsx                   # Lesson / Practice reader with session pager
│   │   ├── TreeSandbox.tsx                    # Interactive BST, AVL (LL/RR/LR/RL), Min-Heap & Heap Sort
│   │   └── GraphStepper.tsx                   # Interactive BFS, DFS, Kruskal MST, Dijkstra stepper
│   └── algorithms/
│       ├── treeEngines.ts                     # Deterministic step generators for BST, AVL, Min-Heap, Heap Sort
│       └── graphEngines.ts                    # Deterministic step generators for BFS, DFS, Kruskal, Dijkstra
├── session-01-tree-fundamentals/
│   ├── README.md                              # Concept lesson following the Lesson Contract
│   └── workshop/PRACTICE.md                   # Guided hand-traces & coding exercises
└── ... (through session-16-bellman-ford-and-floyd-warshall/)
```

## 2. Pedagogical Voice & Tone
- Write as a clear, approachable university algorithms professor teaching second-year BS Computer Science students.
- Lead every topic with **plain-English intuition and mental models** before presenting formal invariants, pseudocode, or asymptotic formulas.
- Explain *why* a data structure exists (the problem it solves and the trade-off it makes) rather than just listing rules.

## 3. Strict Lesson Contract (Every `session-XX-.../README.md`)
Every session lesson MUST contain all six components in logical progression:
1. **Intuition & Learning Objectives**: Plain-English motivation and concrete outcomes.
2. **Visual-First Diagrams (Inline SVG + Mermaid)**:
   - Include custom inline `<svg>` diagrams (before-and-after rotations, splits, heap-array mappings, edge relaxations) with explicit `viewBox`, clean typography, generous padding, and zero overlapping labels.
   - **CRITICAL MARKDOWN RULE**: Never leave blank lines inside an `<svg>...</svg>` block; CommonMark terminates raw HTML blocks on blank lines.
   - Include at least one valid `mermaid` fenced code block (`graph TD`, `flowchart LR`, `sequenceDiagram`, etc.) using safe quoted node labels when special characters appear.
3. **Step-by-Step Algorithm Walkthrough & Dry-Run State Table**:
   - Numbered plain-English steps + clean language-agnostic pseudocode.
   - Concrete worked example on 5–8 nodes with a step-by-step state table showing the exact Queue, Stack, Priority Queue, Array indices, `dist[]`, `parent[]`, or DSU state at each step.
4. **Simple Big-O Analysis**:
   - Dedicated Markdown table covering Best, Average, and Worst Time Complexity plus Auxiliary Space for every core operation.
   - Plain-English explanation of *why* each bound holds.
5. **Common Pitfalls**:
   - 3 to 5 specific mistakes BS CS students make in exams and implementations, with explicit fixes.
6. **Questions & Answers**:
   - At least 5 questions mixing conceptual reasoning, hand-trace problems, and complexity analysis.
   - Wrap each complete step-by-step answer in `<details><summary>Show Answer</summary>...</details>`.

## 4. Workshop Practice Contract (`workshop/PRACTICE.md`)
Every session's `workshop/PRACTICE.md` MUST contain:
- 2–3 **Guided Trace Problems** with concrete inputs and expected step tables.
- 2 **Coding Exercises** (function signatures, constraints, edge cases, and starter pseudocode/TypeScript/Python-friendly specs).
- Detailed reference solutions inside `<details><summary>Show Solution</summary>...</details>`.

## 5. Web Application Architecture Contract
- **Backend (`server.ts`)**:
  - Serves `GET /api/sessions` (grouped metadata for all 16 sessions), `GET /api/sessions/:slug/:doc` (`lesson` or `practice` raw Markdown), and `GET /api/search?q=...` (full-text search snippets across all 16 lessons and practices).
  - Validates `:slug` against the known 16-session allowlist to prevent path traversal.
  - Runs on `PORT = 3000`, mounting Vite middleware in development and serving `dist/` in production.
- **Frontend (`src/`)**:
  - **Course Reader**: Sidebar grouped by Parts I–V, `localStorage` reading progress checkboxes, live keyword search, Lesson/Practice tabs, `marked` + `highlight.js` + `mermaid` rendering, and safe inline SVG support.
  - **Algorithm Lab**:
    - **Tree Sandbox**: BST, AVL (with explicit rotation case badges `LL`, `RR`, `LR`, `RL` and per-node balance factors), and Binary Min-Heap / Heap Sort (synchronized tree visualization + 0-indexed array strip).
    - **Graph Stepper**: Multiple preset graphs + edge add/remove/weight editor, stepping forward/backward/auto-play through BFS, DFS, Kruskal's MST, and Dijkstra's Algorithm with live auxiliary structure panel and `dist[]`/`parent[]` table.

## 6. Verification Checklist
Before marking work complete:
1. Confirm all 16 `session-XX-.../README.md` and `workshop/PRACTICE.md` files exist and pass automated structural checks (no blank lines inside `<svg>`, >= 1 SVG, >= 1 Mermaid block, >= 5 `<details>` Q&As per lesson).
2. Run TypeScript check (`npm run lint`) and production build (`npm run build`) with zero errors.
3. Verify the Express server starts cleanly on port 3000 and serves all API endpoints.
